const express = require('express');
const {
  createAssignment,
  getCourseAssignments,
  getAssignment,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  gradeSubmission,
  getAssignmentSubmissions,
  getMySubmissions,
} = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('teacher', 'admin'), upload.single('file'), createAssignment);
router.get('/course/:courseId', getCourseAssignments);
router.get('/course/:courseId/my-submissions', authorize('student'), getMySubmissions);

router.route('/:id')
  .get(getAssignment)
  .put(authorize('teacher', 'admin'), upload.single('file'), updateAssignment)
  .delete(authorize('teacher', 'admin'), deleteAssignment);

router.post('/:id/submit', authorize('student'), upload.single('file'), submitAssignment);
router.get('/:id/submissions', authorize('teacher', 'admin'), getAssignmentSubmissions);
router.put('/submissions/:submissionId/grade', authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;
