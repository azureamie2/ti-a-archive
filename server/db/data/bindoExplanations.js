// Migrated to server/db/data/md/semester-1/pre-uts/bindo/
// Original backed up in server/db/data/backup/bindoExplanations.js
const { loadAllExplanations } = require('../explanationsData');

module.exports = loadAllExplanations().filter(c => c.subject_slug === 'bindo');
