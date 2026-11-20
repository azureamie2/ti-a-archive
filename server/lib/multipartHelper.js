/**
 * Lightweight, zero-dependency multipart/form-data parser middleware
 * for text fields and UTF-8 Markdown file uploads.
 */

const MAX_MULTIPART_BYTES = 10 * 1024 * 1024; // 10MB

function parseMultipartBuffer(buffer, boundary) {
  const fields = {};
  let uploadedFile = null;

  const raw = buffer.toString('utf8');
  const delimiter = `--${boundary}`;
  const parts = raw.split(delimiter);

  for (const part of parts) {
    if (!part || part === '--' || part === '--\r\n' || part === '--\n') continue;

    // Strip leading CRLF or LF after boundary
    const trimmedPart = part.replace(/^\r?\n/, '');
    if (trimmedPart.startsWith('--')) continue;

    const headerEndCrlf = trimmedPart.indexOf('\r\n\r\n');
    const headerEndLf = trimmedPart.indexOf('\n\n');
    let headerEnd = -1;
    let sepLen = 0;

    if (headerEndCrlf !== -1 && (headerEndLf === -1 || headerEndCrlf < headerEndLf)) {
      headerEnd = headerEndCrlf;
      sepLen = 4;
    } else if (headerEndLf !== -1) {
      headerEnd = headerEndLf;
      sepLen = 2;
    }

    if (headerEnd === -1) continue;

    const headerBlock = trimmedPart.slice(0, headerEnd);
    // Strip trailing CRLF/LF that precedes the next boundary
    const bodyValue = trimmedPart.slice(headerEnd + sepLen).replace(/\r?\n$/, '');

    const nameMatch = headerBlock.match(/name="([^"]+)"/i);
    if (!nameMatch) continue;
    const fieldName = nameMatch[1];

    const filenameMatch = headerBlock.match(/filename="([^"]*)"/i);
    if (filenameMatch) {
      uploadedFile = {
        fieldName,
        filename: filenameMatch[1],
        content: bodyValue
      };
      if (fieldName === 'content' || fieldName === 'file') {
        fields.content = bodyValue;
      }
    } else {
      fields[fieldName] = bodyValue;
    }
  }

  return { fields, uploadedFile };
}

function parseMultipartFormData(req, res, next) {
  const contentType = req.headers['content-type'] || '';
  if (!contentType.toLowerCase().startsWith('multipart/form-data')) {
    return next();
  }

  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!boundaryMatch) {
    return res.status(400).json({ error: 'Header multipart/form-data tidak memiliki boundary yang valid.' });
  }
  const boundary = boundaryMatch[1] || boundaryMatch[2];

  const chunks = [];
  let totalBytes = 0;
  let aborted = false;

  req.on('data', (chunk) => {
    if (aborted) return;
    totalBytes += chunk.length;
    if (totalBytes > MAX_MULTIPART_BYTES) {
      aborted = true;
      return res.status(413).json({ error: 'Ukuran unggahan melebihi batas maksimal 10MB.' });
    }
    chunks.push(chunk);
  });

  req.on('end', () => {
    if (aborted) return;
    try {
      const buffer = Buffer.concat(chunks);
      const { fields, uploadedFile } = parseMultipartBuffer(buffer, boundary);
      req.body = { ...(req.body || {}), ...fields };
      if (uploadedFile) {
        req.uploadedFile = uploadedFile;
      }
      next();
    } catch (err) {
      res.status(400).json({ error: `Gagal memproses multipart/form-data: ${err.message}` });
    }
  });

  req.on('error', (err) => {
    if (!aborted) {
      aborted = true;
      res.status(400).json({ error: `Gagal membaca unggahan: ${err.message}` });
    }
  });
}

module.exports = {
  parseMultipartFormData,
  parseMultipartBuffer
};
