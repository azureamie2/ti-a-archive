// Migrated to server/db/data/md/semester-1/pre-uts/pancasila/
// Original backed up in server/db/data/backup/pancasilaExplanations.js
const { loadAllExplanations } = require('../explanationsData');

module.exports = loadAllExplanations().filter(c => c.subject_slug === 'pancasila');
