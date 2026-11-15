// Migrated to server/db/data/md/semester-1/pre-uts/psi/
// Original backed up in server/db/data/backup/psiExplanations.js
const { loadAllExplanations } = require('../explanationsData');

module.exports = loadAllExplanations().filter(c => c.subject_slug === 'psi');
