/**
 * Lightweight, zero-dependency Markdown & Frontmatter utilities
 */

function slugifyTitle(title) {
  if (!title) return 'untitled';
  return title
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .replace(/&/g, ' ') // replace & with space
    .replace(/[^a-z0-9]+/g, '-') // replace non-alphanumeric with hyphen
    .replace(/^-+|-+$/g, '') // trim hyphens
    .replace(/-{2,}/g, '-'); // collapse multiple hyphens
}

function parseFrontmatter(fileContent) {
  if (typeof fileContent !== 'string') {
    return { metadata: {}, content: '' };
  }

  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
  const match = fileContent.match(frontmatterRegex);

  if (!match) {
    return { metadata: {}, content: fileContent };
  }

  const rawYaml = match[1];
  const content = match[2];
  const metadata = {};

  const lines = rawYaml.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    let val = trimmed.slice(colonIdx + 1).trim();

    // Remove wrapping quotes if present and unescape inner quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1).replace(/\\"/g, '"');
    } else if (/^-?\d+$/.test(val)) {
      val = Number(val);
    } else if (val === 'true') {
      val = true;
    } else if (val === 'false') {
      val = false;
    }

    metadata[key] = val;
  }

  return { metadata, content };
}

function serializeMarkdownWithFrontmatter(metadata, content) {
  const meta = metadata || {};
  const lines = ['---'];

  for (const [key, val] of Object.entries(meta)) {
    if (typeof val === 'string') {
      // Quote strings if they contain colons, quotes, or special characters
      if (/[:#\n"']/.test(val) || val === '') {
        lines.push(`${key}: "${val.replace(/"/g, '\\"')}"`);
      } else {
        lines.push(`${key}: ${val}`);
      }
    } else {
      lines.push(`${key}: ${val}`);
    }
  }

  lines.push('---');
  lines.push('');
  lines.push(content ? content.trim() : '');
  lines.push('');

  return lines.join('\n');
}

module.exports = {
  slugifyTitle,
  parseFrontmatter,
  serializeMarkdownWithFrontmatter
};
