// Migrated to server/db/data/md/semester-1/pre-uts/matdas/
// Original backed up in server/db/data/backup/matdasExplanations.js
const { loadAllExplanations } = require('../explanationsData');

module.exports = loadAllExplanations().filter(c => c.subject_slug === 'matdas');
