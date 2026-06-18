const express = require('express');
const { getHodReport, getAdminReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/hod', authorize('hod'), getHodReport);
router.get('/admin', authorize('admin'), getAdminReport);

module.exports = router;
