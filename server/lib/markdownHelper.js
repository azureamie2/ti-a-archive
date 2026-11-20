/**
 * Lightweight, zero-dependency Markdown & Frontmatter utilities
 */

const VALID_SECTIONS = ['pre-uts', 'post-uts'];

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

function normalizeSection(rawSection, fallback = 'pre-uts') {
  if (typeof rawSection !== 'string') return fallback;
  const normalized = rawSection.trim().toLowerCase().replace(/_/g, '-');
  return VALID_SECTIONS.includes(normalized) ? normalized : fallback;
}

function extractFirstHeading(markdownContent) {
  if (typeof markdownContent !== 'string') return '';
  const h1Match = markdownContent.match(/^#\s+(.+)$/m);
  if (h1Match) return h1Match[1].trim();
  const anyHeadingMatch = markdownContent.match(/^#{1,6}\s+(.+)$/m);
  return anyHeadingMatch ? anyHeadingMatch[1].trim() : '';
}

function buildDeterministicChapterId({ subject_slug, semester = 1, section = 'pre-uts', chapter_order = 1 }) {
  return `exp_${subject_slug}_s${semester}_${section}_ch${chapter_order}`;
}

function buildChapterFilename(chapter_order, topic_title) {
  const orderPrefix = `${String(chapter_order).padStart(2, '0')}-`;
  return `${orderPrefix}${slugifyTitle(topic_title)}.md`;
}

function buildChapterRecord({
  id,
  subject_slug,
  semester = 1,
  section = 'pre-uts',
  chapter_order = 1,
  topic_title,
  content_markdown = ''
}) {
  const normalizedSemester = Number(semester) || 1;
  const normalizedSection = normalizeSection(section);
  const normalizedOrder = Number(chapter_order) || 1;
  const trimmedBody = (content_markdown || '').trim();
  const resolvedTitle = (topic_title || '').trim() || extractFirstHeading(trimmedBody) || `Bab ${normalizedOrder}`;
  const resolvedId = id || buildDeterministicChapterId({
    subject_slug,
    semester: normalizedSemester,
    section: normalizedSection,
    chapter_order: normalizedOrder
  });

  const metadata = {
    id: resolvedId,
    subject_slug,
    semester: normalizedSemester,
    section: normalizedSection,
    chapter_order: normalizedOrder,
    topic_title: resolvedTitle
  };

  return {
    metadata,
    chapter: {
      ...metadata,
      content_markdown: trimmedBody
    }
  };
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
  VALID_SECTIONS,
  slugifyTitle,
  normalizeSection,
  extractFirstHeading,
  buildDeterministicChapterId,
  buildChapterFilename,
  buildChapterRecord,
  parseFrontmatter,
  serializeMarkdownWithFrontmatter
};
