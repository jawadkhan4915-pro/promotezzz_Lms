const express = require('express');
const {
  createQuiz,
  addQuestions,
  getCourseQuizzes,
  getQuiz,
  submitQuiz,
  deleteQuiz,
  getQuizResults,
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('teacher', 'admin'), createQuiz);
router.post('/:id/questions', authorize('teacher', 'admin'), addQuestions);
router.get('/course/:courseId', getCourseQuizzes);

router.route('/:id')
  .get(getQuiz)
  .delete(authorize('teacher', 'admin'), deleteQuiz);

router.post('/:id/submit', authorize('student'), submitQuiz);
router.get('/:id/results', authorize('teacher', 'admin'), getQuizResults);

module.exports = router;
