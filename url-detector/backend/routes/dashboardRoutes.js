const express = require('express');
const { getAdminOverview, listUsers } = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect, adminOnly);
router.get('/overview', getAdminOverview);
router.get('/users', listUsers);

module.exports = router;
