const express = require('express');
const {
  createNotice,
  getNotices,
  updateNotice,
  deleteNotice,
} = require('../controllers/noticeController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getNotices)
  .post(authorize('teacher', 'admin', 'hod'), createNotice);

router.route('/:id')
  .put(authorize('teacher', 'admin', 'hod'), updateNotice)
  .delete(authorize('teacher', 'admin', 'hod'), deleteNotice);

module.exports = router;
