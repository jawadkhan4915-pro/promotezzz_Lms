const express = require('express');
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  dropStudent,
  getMyEnrolledCourses,
  getTeacherCourses,
  getCourseRoster,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-courses', getMyEnrolledCourses);
router.get('/teacher-courses', getTeacherCourses);

router.route('/')
  .get(getCourses)
  .post(authorize('admin'), createCourse);

router.route('/:id')
  .get(getCourse)
  .put(authorize('admin'), updateCourse)
  .delete(authorize('admin'), deleteCourse);

router.post('/:id/enroll', enrollStudent);
router.post('/:id/drop', dropStudent);
router.get('/:id/roster', authorize('teacher', 'admin', 'hod'), getCourseRoster);

module.exports = router;
