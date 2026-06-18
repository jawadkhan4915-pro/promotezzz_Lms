const express = require('express');
const {
  markAttendance,
  getCourseAttendance,
  getMyAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('teacher', 'admin'), markAttendance);
router.get('/course/:courseId', authorize('teacher', 'admin', 'hod'), getCourseAttendance);
router.get('/my-attendance', authorize('student'), getMyAttendance);

module.exports = router;
