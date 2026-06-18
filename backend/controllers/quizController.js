const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizResult = require('../models/QuizResult');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Create a new MCQ quiz
// @route   POST /api/quizzes
// @access  Private/Teacher
exports.createQuiz = async (req, res, next) => {
  try {
    const { courseId, title, durationMinutes, passingMarks, dueDate } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to create quiz for this course' });
    }

    const quiz = await Quiz.create({
      course: courseId,
      title,
      durationMinutes,
      passingMarks,
      dueDate,
    });

    res.status(201).json({
      success: true,
      quiz,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add questions to a quiz
// @route   POST /api/quizzes/:id/questions
// @access  Private/Teacher
exports.addQuestions = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('course');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (quiz.course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to add questions to this quiz' });
    }

    // Expecting questions array in req.body
    // [{ text: 'Question?', options: ['A','B','C','D'], correctAnswerIndex: 0 }]
    const { questions } = req.body;

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an array of questions' });
    }

    const questionDocs = questions.map((q) => ({
      quiz: req.params.id,
      text: q.text,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
    }));

    const savedQuestions = await Question.insertMany(questionDocs);

    res.status(201).json({
      success: true,
      count: savedQuestions.length,
      questions: savedQuestions,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all quizzes for a specific course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
exports.getCourseQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ course: req.params.courseId }).sort({ dueDate: 1 });

    // For students, check if they have already attempted this quiz
    const results = await QuizResult.find({ student: req.user.id });
    const attemptedQuizIds = results.map((r) => r.quiz.toString());

    const formattedQuizzes = quizzes.map((quiz) => {
      const qObj = quiz.toObject();
      qObj.isAttempted = attemptedQuizIds.includes(quiz._id.toString());
      if (qObj.isAttempted) {
        const matchingResult = results.find((r) => r.quiz.toString() === quiz._id.toString());
        qObj.score = matchingResult.score;
        qObj.passed = matchingResult.passed;
      }
      return qObj;
    });

    res.status(200).json({
      success: true,
      count: formattedQuizzes.length,
      quizzes: formattedQuizzes,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single quiz and its questions
// @route   GET /api/quizzes/:id
// @access  Private
exports.getQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('course');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    let questions = await Question.find({ quiz: req.params.id });

    // Security Filter: If role is student, delete the correctAnswerIndex before responding
    if (req.user.role === 'student') {
      questions = questions.map((q) => {
        const qObj = q.toObject();
        delete qObj.correctAnswerIndex;
        return qObj;
      });
    }

    // Check if student already attempted
    let isAttempted = false;
    let quizResult = null;
    if (req.user.role === 'student') {
      quizResult = await QuizResult.findOne({ quiz: req.params.id, student: req.user.id });
      isAttempted = !!quizResult;
    }

    res.status(200).json({
      success: true,
      quiz,
      questions,
      isAttempted,
      quizResult,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit quiz attempt & score on the server
// @route   POST /api/quizzes/:id/submit
// @access  Private/Student
exports.submitQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // Check enrollment
    const enrollment = await Enrollment.findOne({ student: req.user.id, course: quiz.course, status: 'active' });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'Not enrolled in this course' });
    }

    // Check if already attempted
    const alreadyAttempted = await QuizResult.findOne({ quiz: req.params.id, student: req.user.id });
    if (alreadyAttempted) {
      return res.status(400).json({ success: false, message: 'You have already attempted this quiz' });
    }

    // Expecting body to contain answers array:
    // { answers: [{ questionId: '...', selectedOptionIndex: 0 }] }
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Please provide your answers' });
    }

    const questions = await Question.find({ quiz: req.params.id });
    let score = 0;

    // Evaluate answers
    const evaluation = questions.map((question) => {
      const submittedAnswer = answers.find(
        (ans) => ans.questionId === question._id.toString()
      );

      const selectedOptionIndex = submittedAnswer ? Number(submittedAnswer.selectedOptionIndex) : -1;
      const isCorrect = selectedOptionIndex === question.correctAnswerIndex;

      if (isCorrect) {
        score++;
      }

      return {
        questionId: question._id,
        text: question.text,
        selectedOptionIndex,
        correctAnswerIndex: question.correctAnswerIndex, // Reveal key now since quiz is over
        isCorrect,
      };
    });

    const passed = score >= quiz.passingMarks;

    const quizResult = await QuizResult.create({
      quiz: req.params.id,
      student: req.user.id,
      score,
      passed,
    });

    res.status(201).json({
      success: true,
      message: passed ? 'Congratulations! You passed the quiz' : 'You did not pass the quiz',
      quizResult: {
        score,
        totalQuestions: questions.length,
        passed,
        attemptedAt: quizResult.attemptedAt,
      },
      evaluation,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Private/Teacher
exports.deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('course');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (quiz.course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this quiz' });
    }

    // Delete questions
    await Question.deleteMany({ quiz: req.params.id });
    
    // Delete results
    await QuizResult.deleteMany({ quiz: req.params.id });

    // Delete quiz
    await Quiz.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Quiz, questions, and student results deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get quiz analytics / results for teacher
// @route   GET /api/quizzes/:id/results
// @access  Private/Teacher
exports.getQuizResults = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('course');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (quiz.course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const results = await QuizResult.find({ quiz: req.params.id })
      .populate('student', 'name email studentId semester')
      .sort({ score: -1 });

    res.status(200).json({
      success: true,
      count: results.length,
      results,
    });
  } catch (err) {
    next(err);
  }
};
