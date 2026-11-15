const fs = require('fs');
const path = require('path');
const { parseFrontmatter } = require('../lib/markdownHelper');

const baseMdDir = path.join(__dirname, 'data', 'md');

function findMdFilesRecursively(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(findMdFilesRecursively(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

function loadAllExplanations() {
  const mdFiles = findMdFilesRecursively(baseMdDir);
  const chapters = [];

  for (const filePath of mdFiles) {
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      const { metadata, content } = parseFrontmatter(raw);

      // Derive directory fallback info: baseMdDir/semester-<N>/<section>/<subject_slug>/...
      const relative = path.relative(baseMdDir, filePath);
      const parts = relative.split(path.sep);

      let dirSemester = 1;
      let dirSection = 'pre-uts';
      let dirSubject = '';

      if (parts.length >= 3) {
        const semMatch = parts[0].match(/semester-(\d+)/i);
        if (semMatch) dirSemester = parseInt(semMatch[1], 10);
        dirSection = parts[1].toLowerCase();
        dirSubject = parts[2];
      }

      // Filename fallback for order and title
      const filename = path.basename(filePath, '.md');
      const orderMatch = filename.match(/^(\d+)-(.*)$/);
      const fallbackOrder = orderMatch ? parseInt(orderMatch[1], 10) : 1;
      const fallbackTitle = orderMatch ? orderMatch[2].replace(/-/g, ' ') : filename;

      const semester = Number(metadata.semester) || dirSemester;
      const section = metadata.section ? metadata.section.toLowerCase() : dirSection;
      const subject_slug = metadata.subject_slug || dirSubject;
      const chapter_order = Number(metadata.chapter_order) || fallbackOrder;
      const topic_title = metadata.topic_title || fallbackTitle;
      const id = metadata.id || `exp_${subject_slug}_s${semester}_${section}_ch${chapter_order}`;

      chapters.push({
        id,
        subject_slug,
        semester,
        section,
        chapter_order,
        topic_title,
        content_markdown: (content || '').trim()
      });
    } catch (err) {
      console.warn(`[explanationsData] Error parsing ${filePath}:`, err.message);
    }
  }

  // Sort by semester, section (pre-uts before post-uts), subject_slug, chapter_order
  chapters.sort((a, b) => {
    if (a.semester !== b.semester) return a.semester - b.semester;
    if (a.section !== b.section) return a.section === 'pre-uts' ? -1 : 1;
    if (a.subject_slug !== b.subject_slug) return a.subject_slug.localeCompare(b.subject_slug);
    return a.chapter_order - b.chapter_order;
  });

  return chapters;
}

const explanations = loadAllExplanations();

module.exports = explanations;
module.exports.loadAllExplanations = loadAllExplanations;
