/**
 * Lightweight, zero-dependency binary-safe multipart/form-data parser middleware
 * for text fields, UTF-8 Markdown files, and binary learning materials (PDF, PPT, etc.).
 */

const DEFAULT_MAX_BYTES = 10 * 1024 * 1024; // 10MB

function parseMultipartBuffer(buffer, boundary) {
  const fields = {};
  let uploadedFile = null;

  const delimiterBuf = Buffer.from(`--${boundary}`);
  const headerSepCrlf = Buffer.from('\r\n\r\n');
  const headerSepLf = Buffer.from('\n\n');

  let pos = buffer.indexOf(delimiterBuf);
  if (pos === -1) {
    return { fields, uploadedFile };
  }

  while (pos !== -1) {
    pos += delimiterBuf.length;

    // Check closing boundary "--"
    if (buffer[pos] === 0x2d && buffer[pos + 1] === 0x2d) {
      break;
    }

    // Skip leading CRLF or LF after boundary
    if (buffer[pos] === 0x0d && buffer[pos + 1] === 0x0a) {
      pos += 2;
    } else if (buffer[pos] === 0x0a) {
      pos += 1;
    }

    const nextPos = buffer.indexOf(delimiterBuf, pos);
    if (nextPos === -1) break;

    let partEnd = nextPos;
    // Trim trailing CRLF or LF right before the next boundary
    if (partEnd >= pos + 2 && buffer[partEnd - 2] === 0x0d && buffer[partEnd - 1] === 0x0a) {
      partEnd -= 2;
    } else if (partEnd >= pos + 1 && buffer[partEnd - 1] === 0x0a) {
      partEnd -= 1;
    }

    const partBuf = buffer.subarray(pos, partEnd);

    const idxCrlf = partBuf.indexOf(headerSepCrlf);
    const idxLf = partBuf.indexOf(headerSepLf);
    let headerEnd = -1;
    let sepLen = 0;

    if (idxCrlf !== -1 && (idxLf === -1 || idxCrlf < idxLf)) {
      headerEnd = idxCrlf;
      sepLen = 4;
    } else if (idxLf !== -1) {
      headerEnd = idxLf;
      sepLen = 2;
    }

    if (headerEnd !== -1) {
      const headerBlock = partBuf.subarray(0, headerEnd).toString('utf8');
      const bodyBuf = partBuf.subarray(headerEnd + sepLen);

      const nameMatch = headerBlock.match(/name="([^"]+)"/i);
      if (nameMatch) {
        const fieldName = nameMatch[1];
        const filenameMatch = headerBlock.match(/filename="([^"]*)"/i);
        const contentTypeMatch = headerBlock.match(/content-type:\s*([^\r\n;]+)/i);

        if (filenameMatch) {
          const fileBuffer = Buffer.from(bodyBuf);
          const contentStr = fileBuffer.toString('utf8');
          uploadedFile = {
            fieldName,
            filename: filenameMatch[1],
            contentType: contentTypeMatch ? contentTypeMatch[1].trim() : 'application/octet-stream',
            size: fileBuffer.length,
            buffer: fileBuffer,
            content: contentStr
          };
          if (fieldName === 'content' || fieldName === 'file') {
            fields.content = contentStr;
          }
        } else {
          fields[fieldName] = bodyBuf.toString('utf8');
        }
      }
    }

    pos = nextPos;
  }

  return { fields, uploadedFile };
}

function createMultipartParser({ maxBytes = DEFAULT_MAX_BYTES } = {}) {
  return function parseMultipartFormData(req, res, next) {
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
      if (totalBytes > maxBytes) {
        aborted = true;
        const maxMb = Math.round(maxBytes / (1024 * 1024));
        return res.status(413).json({ error: `Ukuran unggahan melebihi batas maksimal ${maxMb}MB.` });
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
  };
}

const parseMultipartFormData = createMultipartParser({ maxBytes: DEFAULT_MAX_BYTES });

module.exports = {
  createMultipartParser,
  parseMultipartFormData,
  parseMultipartBuffer
};
