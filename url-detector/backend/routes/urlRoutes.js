const express = require('express');
const {
  scanUrl,
  getHistory,
  getScanById,
  deleteScan,
  exportCsv,
  getStats,
  listBlacklist,
  addBlacklistDomain,
} = require('../controllers/urlController');
const { scanValidationRules, handleValidation } = require('../middleware/validate');
const { scanLimiter } = require('../middleware/rateLimiter');
const { optionalAuth, protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Public / optionally-authenticated
router.post('/scan', scanLimiter, optionalAuth, scanValidationRules, handleValidation, scanUrl);
router.get('/history', optionalAuth, getHistory);
router.get('/stats', optionalAuth, getStats);
router.get('/export/csv', optionalAuth, exportCsv);
router.get('/:id', optionalAuth, getScanById);
router.delete('/:id', optionalAuth, deleteScan);

// Admin-only blacklist management
router.get('/blacklist/all', protect, adminOnly, listBlacklist);
router.post('/blacklist/all', protect, adminOnly, addBlacklistDomain);

module.exports = router;
