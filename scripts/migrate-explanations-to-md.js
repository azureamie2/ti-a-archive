const fs = require('fs');
const path = require('path');
const { slugifyTitle, serializeMarkdownWithFrontmatter } = require('../server/lib/markdownHelper');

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
  const baseMdDir = path.join(__dirname, '../server/db/data/md');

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
    const backupFile = path.join(__dirname, `../server/db/data/backup/${slug}Explanations.js`);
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
      const order = Number(ch.chapter_order) || 1;
      const title = ch.topic_title || `Bab ${order}`;
      const id = ch.id || `exp_${slug}_s${targetSemester}_${targetSection}_ch${order}`;
      const body = (ch.content_markdown || '').trim();

      const metadata = {
        id,
        subject_slug: ch.subject_slug || slug,
        semester: targetSemester,
        section: targetSection,
        chapter_order: order,
        topic_title: title
      };

      const markdownWithFrontmatter = serializeMarkdownWithFrontmatter(metadata, body);
      const filename = `${String(order).padStart(2, '0')}-${slugifyTitle(title)}.md`;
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
