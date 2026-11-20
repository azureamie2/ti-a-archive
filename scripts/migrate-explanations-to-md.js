const fs = require('fs');
const path = require('path');
const {
  buildChapterRecord,
  buildChapterFilename,
  serializeMarkdownWithFrontmatter
} = require('../server/lib/markdownHelper');

const subjects = [
  'alpro',
  'arsikom',
  'basdat',
  'bindo',
  'ketkom',
  'matdas',
  'pancasila',
  'psi'
];

function migrate() {
  const dataDir = path.join(__dirname, '../server/db/data');
  const backupDir = path.join(dataDir, 'backup');
  const baseMdDir = path.join(dataDir, 'md');

  fs.mkdirSync(backupDir, { recursive: true });

  // Create skeleton for all 4 semesters and pre-uts / post-uts
  for (let s = 1; s <= 4; s++) {
    for (const sec of ['pre-uts', 'post-uts']) {
      const dir = path.join(baseMdDir, `semester-${s}`, sec);
      fs.mkdirSync(dir, { recursive: true });
      const gitkeep = path.join(dir, '.gitkeep');
      if (!fs.existsSync(gitkeep)) {
        fs.writeFileSync(gitkeep, '');
      }
    }
  }

  const targetSemester = 1;
  const targetSection = 'pre-uts';
  let totalExtracted = 0;

  for (const slug of subjects) {
    const sourceFile = path.join(dataDir, `${slug}Explanations.js`);
    const backupFile = path.join(backupDir, `${slug}Explanations.js`);

    // Back up original JS explanation file into backup/ before extraction if not already backed up
    if (!fs.existsSync(backupFile) && fs.existsSync(sourceFile)) {
      fs.copyFileSync(sourceFile, backupFile);
      console.log(`Backed up ${sourceFile} -> ${backupFile}`);
    }

    if (!fs.existsSync(backupFile)) {
      console.warn(`Backup file not found: ${backupFile}`);
      continue;
    }

    const mod = require(backupFile);
    const chapters = Array.isArray(mod) ? mod : (mod[`${slug}Explanations`] || mod.explanations || Object.values(mod)[0]);

    if (!Array.isArray(chapters)) {
      console.error(`Could not extract chapters array from ${backupFile}`);
      continue;
    }

    const subjectDir = path.join(baseMdDir, `semester-${targetSemester}`, targetSection, slug);
    fs.mkdirSync(subjectDir, { recursive: true });

    for (const ch of chapters) {
      const { metadata, chapter } = buildChapterRecord({
        id: ch.id,
        subject_slug: ch.subject_slug || slug,
        semester: targetSemester,
        section: targetSection,
        chapter_order: Number(ch.chapter_order) || 1,
        topic_title: ch.topic_title,
        content_markdown: ch.content_markdown
      });

      const markdownWithFrontmatter = serializeMarkdownWithFrontmatter(metadata, chapter.content_markdown);
      const filename = buildChapterFilename(chapter.chapter_order, chapter.topic_title);
      const filePath = path.join(subjectDir, filename);

      fs.writeFileSync(filePath, markdownWithFrontmatter, 'utf8');
      totalExtracted++;
    }
    console.log(`Extracted ${chapters.length} chapters for ${slug} -> ${subjectDir}`);
  }

  console.log(`Migration complete: ${totalExtracted} chapters written across 8 subjects.`);
}

if (require.main === module) {
  migrate();
}

module.exports = migrate;
