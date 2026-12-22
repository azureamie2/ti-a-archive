# Panduan Setup GitHub Actions CI/CD (Tailscale -> Arul-SRV)

Pipeline `.github/workflows/ci-cd.yml` otomatis menjalankan:
1. **CI (`ci`):** `npm ci`, `npm --prefix client ci`, TypeScript typecheck, Oxlint, seluruh automated test (`npm test`), dan build produksi (`npm run build`).
2. **CD (`deploy` pada push ke `main`):** Terhubung sementara ke Tailscale tailnet, menyinkronkan `package.json`, `package-lock.json`, `server/`, `scripts/`, dan `client/dist/` ke `root@100.121.100.102:/var/www/web-study/` sambil melindungi database SQLite (`/server/data/**`), bab Markdown yang diunggah (`/server/db/data/md/**`), dan berkas materi (`/server/storage/materials/**`), menjalankan `npm ci --omit=dev` serta `node server/db/seeders.js`, merestart `web-study.service`, dan menguji `https://arul.cc.cd/api/health`.

## Langkah Sekali Saja untuk Mengaktifkan Auto-Deploy

### 1. Pastikan `tag:ci` Aktif di Tailscale Access Controls
Buka [login.tailscale.com/admin/acls](https://login.tailscale.com/admin/acls) dan pastikan blok `tagOwners` memiliki `tag:ci`:

```json
"tagOwners": {
  "tag:ci": ["autogroup:admin"]
}
```

### 2. Gunakan atau Buat Tailscale OAuth Client
Buka [login.tailscale.com/admin/settings/oauth](https://login.tailscale.com/admin/settings/oauth):
- Anda dapat memakai ulang OAuth client `tag:ci` yang sama dengan `network-learning-web`, atau membuat yang baru.
- Centang scope **Auth Keys** (Write) dengan tag **`tag:ci`**.
- Salin **Client ID** dan **Client Secret**.

### 3. Tambahkan Secrets di GitHub Repository
Buka `https://github.com/zuraruldev/web-study/settings/secrets/actions` -> **New repository secret** (atau jalankan `gh secret set`):
1. `TS_OAUTH_CLIENT_ID`: Client ID dari langkah 2.
2. `TS_OAUTH_SECRET`: Client Secret dari langkah 2.
3. `VPS_SSH_KEY`: Kunci privat ED25519 deploy (kunci publiknya terpasang di `/root/.ssh/authorized_keys` pada `Arul-SRV`).
4. `VPS_HOST` *(opsional)*: IP Tailscale VPS, default `100.121.100.102`.

## File Template Server
- Template unit systemd: `deploy/web-study.service` (jangan timpa unit produksi yang menyimpan variabel rahasia di server).
- Template Nginx reverse proxy: `deploy/arul.cc.cd.nginx`.

Setelah secret ditambahkan, setiap push ke `main` akan otomatis diuji, dibangun, dan dideploy ke `https://arul.cc.cd`.
