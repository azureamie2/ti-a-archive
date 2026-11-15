// Migrated to server/db/data/md/semester-1/pre-uts/ketkom/
// Original backed up in server/db/data/backup/ketkomExplanations.js
const { loadAllExplanations } = require('../explanationsData');

module.exports = loadAllExplanations().filter(c => c.subject_slug === 'ketkom');
