// Migrated to server/db/data/md/semester-1/pre-uts/basdat/
// Original backed up in server/db/data/backup/basdatExplanations.js
const { loadAllExplanations } = require('../explanationsData');

module.exports = loadAllExplanations().filter(c => c.subject_slug === 'basdat');
