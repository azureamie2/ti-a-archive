// Migrated to server/db/data/md/semester-1/pre-uts/arsikom/
// Original backed up in server/db/data/backup/arsikomExplanations.js
const { loadAllExplanations } = require('../explanationsData');

module.exports = loadAllExplanations().filter(c => c.subject_slug === 'arsikom');
