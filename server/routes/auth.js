const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('../db/database');
const { JWT_SECRET } = require('../lib/userAuth');
const { getUserTotalPoints } = require('../lib/pointsService');

// Fallback hash for constant-time comparisons when user does not exist
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 10);

// Global server-wide cap: max 5 newly registered accounts per hour to block distributed bots
const GLOBAL_REGISTRATIONS_PER_HOUR = Number(process.env.AUTH_MAX_REGISTRATIONS_PER_HOUR) || 5;
const PER_IP_REGISTRATIONS_PER_HOUR = Number(process.env.AUTH_MAX_IP_REGISTRATIONS_PER_HOUR) || 3;
const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const usedChallengeNonces = new Map();

// In-memory brute force tracker per account (5 attempts -> 15 min lock)
const failedLoginAttempts = new Map();

function getMinFillMs() {
  if (process.env.AUTH_MIN_FILL_MS !== undefined) {
    return Number(process.env.AUTH_MIN_FILL_MS);
  }
  return 1500;
}

function hashIp(ip) {
  return crypto
    .createHash('sha256')
    .update(`${JWT_SECRET}:${String(ip || 'unknown')}`)
    .digest('hex')
    .slice(0, 24);
}

function signChallengePayload(payload) {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyChallengeToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, error: 'Tantangan keamanan tidak valid. Muat ulang formulir pendaftaran.' };
  }
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig || '', 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, error: 'Tanda tangan verifikasi keamanan tidak cocok.' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, error: 'Payload verifikasi rusak.' };
  }

  const now = Date.now();
  // Prune expired used nonces
  for (const [id, exp] of usedChallengeNonces.entries()) {
    if (now > exp) usedChallengeNonces.delete(id);
  }

  if (!payload.id || !payload.issuedAt || payload.answer === undefined) {
    return { valid: false, error: 'Tantangan keamanan tidak lengkap.' };
  }
  if (now - payload.issuedAt > CHALLENGE_TTL_MS) {
    return { valid: false, error: 'Verifikasi keamanan sudah kedaluwarsa. Klik muat ulang angka verifikasi.' };
  }
  if (usedChallengeNonces.has(payload.id)) {
    return { valid: false, error: 'Kode verifikasi sudah pernah digunakan. Muat ulang angka verifikasi baru.' };
  }
  const minFillMs = getMinFillMs();
  if (now - payload.issuedAt < minFillMs) {
    return { valid: false, error: 'Pengiriman terlalu cepat (terdeteksi aktivitas otomatis). Tunggu 2 detik lalu kirim lagi.' };
  }

  return { valid: true, payload };
}

function isAccountLocked(identifier) {
  const record = failedLoginAttempts.get(identifier);
  if (!record) return false;
  if (record.lockedUntil && Date.now() < record.lockedUntil) {
    return true;
  }
  if (record.lockedUntil && Date.now() >= record.lockedUntil) {
    failedLoginAttempts.delete(identifier);
    return false;
  }
  return false;
}

function recordFailedLogin(identifier) {
  const record = failedLoginAttempts.get(identifier) || { count: 0, lockedUntil: null };
  record.count += 1;
  if (record.count >= 5) {
    record.lockedUntil = Date.now() + 15 * 60 * 1000;
  }
  failedLoginAttempts.set(identifier, record);
}

function clearFailedLogin(identifier) {
  failedLoginAttempts.delete(identifier);
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan masuk dari IP ini (maksimal 10 kali per 15 menit). Coba lagi nanti.' }
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan pendaftaran dari IP ini. Silakan coba lagi setelah 1 jam.' }
});

const challengeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak permintaan tantangan keamanan.' }
});

router.get('/challenge', challengeLimiter, (req, res) => {
  const a = Math.floor(Math.random() * 9) + 2; // 2..10
  const b = Math.floor(Math.random() * 8) + 2; // 2..9
  const useSubtract = Math.random() > 0.65 && a > b;
  const question = useSubtract ? `${a} - ${b}` : `${a} + ${b}`;
  const answer = useSubtract ? a - b : a + b;

  const payload = {
    id: crypto.randomBytes(10).toString('hex'),
    issuedAt: Date.now(),
    answer
  };

  const recentCount = db
    .prepare("SELECT COUNT(*) AS c FROM auth_registration_log WHERE created_at >= datetime('now', '-1 hour')")
    .get().c;

  res.json({
    challengeId: payload.id,
    question,
    token: signChallengePayload(payload),
    slotsRemainingThisHour: Math.max(0, GLOBAL_REGISTRATIONS_PER_HOUR - recentCount),
    maxPerHour: GLOBAL_REGISTRATIONS_PER_HOUR
  });
});

router.post('/register', registerLimiter, (req, res) => {
  const { nim_or_email, name, password, website, challengeToken, challengeAnswer } = req.body || {};

  // 1. Honeypot trap: real humans never fill hidden website field
  if (website && String(website).trim().length > 0) {
    return res.status(400).json({ error: 'Pendaftaran ditolak oleh filter anti-bot.' });
  }

  // 2. Verify signed anti-bot math + timing + replay-proof challenge
  const challengeCheck = verifyChallengeToken(challengeToken);
  if (!challengeCheck.valid) {
    return res.status(400).json({ error: challengeCheck.error });
  }
  const numericAnswer = Number(String(challengeAnswer ?? '').trim());
  if (String(challengeAnswer ?? '').trim() === '' || Number.isNaN(numericAnswer) || numericAnswer !== challengeCheck.payload.answer) {
    return res.status(400).json({ error: 'Jawaban verifikasi angka salah. Hitung ulang dengan teliti.' });
  }

  // 3. Persistent SQLite caps: max 3 accounts/IP/hour AND max 5 accounts globally/hour
  const callerIpHash = hashIp(req.ip);
  const recentIpCount = db
    .prepare("SELECT COUNT(*) AS c FROM auth_registration_log WHERE ip_hash = ? AND created_at >= datetime('now', '-1 hour')")
    .get(callerIpHash).c;
  if (recentIpCount >= PER_IP_REGISTRATIONS_PER_HOUR) {
    return res.status(429).json({
      error: `Batas pendaftaran dari jaringan ini (maksimal ${PER_IP_REGISTRATIONS_PER_HOUR} akun per jam) sudah tercapai. Coba lagi nanti.`
    });
  }

  const recentGlobalCount = db
    .prepare("SELECT COUNT(*) AS c FROM auth_registration_log WHERE created_at >= datetime('now', '-1 hour')")
    .get().c;
  if (recentGlobalCount >= GLOBAL_REGISTRATIONS_PER_HOUR) {
    return res.status(429).json({
      error: `Kuota pendaftaran maksimal ${GLOBAL_REGISTRATIONS_PER_HOUR} akun baru per jam sedang penuh untuk mencegah spam bot. Silakan coba lagi dalam beberapa menit.`
    });
  }

  // 4. Validate user fields
  if (!nim_or_email || !name || !password) {
    return res.status(400).json({ error: 'NIM/Email, Nama, dan Password wajib diisi.' });
  }

  const cleanNimOrEmail = String(nim_or_email).trim().toLowerCase();
  const cleanName = String(name).trim();
  const cleanPassword = String(password);

  if (cleanNimOrEmail.length < 3 || cleanNimOrEmail.length > 100 || !/^[a-z0-9._@+-]+$/i.test(cleanNimOrEmail)) {
    return res.status(400).json({ error: 'Format NIM atau Email tidak valid (3-100 karakter tanpa spasi).' });
  }
  if (cleanName.length < 2 || cleanName.length > 80) {
    return res.status(400).json({ error: 'Nama harus memiliki panjang antara 2 hingga 80 karakter.' });
  }
  if (cleanPassword.length < 6 || cleanPassword.length > 72) {
    return res.status(400).json({ error: 'Kata sandi harus memiliki panjang antara 6 hingga 72 karakter.' });
  }
  if (!/[a-zA-Z]/.test(cleanPassword) || !/[0-9]/.test(cleanPassword)) {
    return res.status(400).json({ error: 'Kata sandi baru wajib mengandung kombinasi huruf dan angka agar aman.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE LOWER(nim_or_email) = ?').get(cleanNimOrEmail);
  if (existing) {
    return res.status(409).json({ error: 'NIM atau Email tersebut sudah terdaftar.' });
  }

  // Mark challenge nonce as consumed so it cannot be replayed
  usedChallengeNonces.set(challengeCheck.payload.id, Date.now() + CHALLENGE_TTL_MS);

  const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const passwordHash = bcrypt.hashSync(cleanPassword, 10);

  db.prepare(`
    INSERT INTO users (id, nim_or_email, name, password_hash, role)
    VALUES (?, ?, ?, ?, 'student')
  `).run(userId, cleanNimOrEmail, cleanName, passwordHash);

  db.prepare('INSERT INTO auth_registration_log (ip_hash) VALUES (?)').run(hashIp(req.ip));

  const token = jwt.sign(
    { id: userId, nim_or_email: cleanNimOrEmail, name: cleanName, role: 'student' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.status(201).json({
    message: 'Pendaftaran berhasil. Progres belajar dan sandbox SQL kini tersimpan di akunmu.',
    token,
    user: { id: userId, nim_or_email: cleanNimOrEmail, name: cleanName, role: 'student', totalPoints: 0 }
  });
});

router.post('/login', loginLimiter, (req, res) => {
  const { nim_or_email, password, website } = req.body || {};

  if (website && String(website).trim().length > 0) {
    return res.status(400).json({ error: 'Permintaan masuk ditolak oleh filter keamanan.' });
  }

  if (!nim_or_email || !password) {
    return res.status(400).json({ error: 'NIM/Email dan Password wajib diisi.' });
  }

  const cleanNimOrEmail = String(nim_or_email).trim().toLowerCase();
  const cleanPassword = String(password);

  if (cleanPassword.length > 72) {
    return res.status(401).json({ error: 'NIM/Email atau kata sandi tidak cocok.' });
  }

  if (isAccountLocked(cleanNimOrEmail)) {
    return res.status(429).json({
      error: 'Akun terkunci sementara karena terlalu banyak percobaan masuk yang salah. Silakan coba lagi dalam 15 menit.'
    });
  }

  const user = db.prepare('SELECT * FROM users WHERE LOWER(nim_or_email) = ?').get(cleanNimOrEmail);
  const targetHash = user ? user.password_hash : DUMMY_HASH;
  const isMatch = bcrypt.compareSync(cleanPassword, targetHash);

  if (!user || !isMatch) {
    recordFailedLogin(cleanNimOrEmail);
    return res.status(401).json({ error: 'NIM/Email atau kata sandi tidak cocok.' });
  }

  clearFailedLogin(cleanNimOrEmail);

  const token = jwt.sign(
    { id: user.id, nim_or_email: user.nim_or_email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const totalPoints = getUserTotalPoints(user.id);

  res.json({
    message: 'Login berhasil.',
    token,
    user: { id: user.id, nim_or_email: user.nim_or_email, name: user.name, role: user.role, totalPoints }
  });
});

router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token otentikasi tidak ditemukan.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT id, nim_or_email, name, role, created_at FROM users WHERE id = ?').get(decoded.id);
    if (!user) {
      return res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' });
    }
    res.json({
      user: {
        ...user,
        totalPoints: getUserTotalPoints(user.id)
      }
    });
  } catch (err) {
    res.status(401).json({ error: 'Sesi kedaluwarsa atau token tidak valid.' });
  }
});

module.exports = router;
