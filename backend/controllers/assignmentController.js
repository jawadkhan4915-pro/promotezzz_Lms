const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Create new assignment
// @route   POST /api/assignments
// @access  Private/Teacher
exports.createAssignment = async (req, res, next) => {
  try {
    const { courseId, title, description, dueDate } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Verify teacher owns course
    if (course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to post assignment for this course' });
    }

    let fileUrl = '';
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    const assignment = await Assignment.create({
      course: courseId,
      title,
      description,
      dueDate,
      fileUrl,
    });

    res.status(201).json({
      success: true,
      assignment,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get assignments for a specific course
// @route   GET /api/assignments/course/:courseId
// @access  Private
exports.getCourseAssignments = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    // Verify student is enrolled or teacher owns course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const assignments = await Assignment.find({ course: courseId }).sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      assignments,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single assignment details
// @route   GET /api/assignments/:id
// @access  Private
exports.getAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course', 'name code teacher');

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    res.status(200).json({
      success: true,
      assignment,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update assignment
// @route   PUT /api/assignments/:id
// @access  Private/Teacher
exports.updateAssignment = async (req, res, next) => {
  try {
    const { title, description, dueDate } = req.body;

    let assignment = await Assignment.findById(req.params.id).populate('course');
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    if (assignment.course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this assignment' });
    }

    let fileUrl = assignment.fileUrl;
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    assignment.title = title || assignment.title;
    assignment.description = description || assignment.description;
    assignment.dueDate = dueDate || assignment.dueDate;
    assignment.fileUrl = fileUrl;

    await assignment.save();

    res.status(200).json({
      success: true,
      assignment,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private/Teacher
exports.deleteAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course');
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    if (assignment.course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this assignment' });
    }

    // Delete related submissions
    await Submission.deleteMany({ assignment: req.params.id });

    // Delete assignment
    await Assignment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Assignment and associated student submissions deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit assignment (Student)
// @route   POST /api/assignments/:id/submit
// @access  Private/Student
exports.submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    // Validate student is enrolled in course
    const enrollment = await Enrollment.findOne({ student: req.user.id, course: assignment.course, status: 'active' });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'You are not actively enrolled in this course' });
    }

    // Check if file uploaded
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file submission' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    // Check if already submitted
    let submission = await Submission.findOne({ assignment: req.params.id, student: req.user.id });

    if (submission) {
      // Overwrite/update submission if not graded
      if (submission.status === 'graded') {
        return res.status(400).json({ success: false, message: 'Graded submissions cannot be re-uploaded' });
      }
      submission.fileUrl = fileUrl;
      submission.submittedAt = Date.now();
      await submission.save();
      return res.status(200).json({
        success: true,
        message: 'Submission updated successfully',
        submission,
      });
    }

    submission = await Submission.create({
      assignment: req.params.id,
      student: req.user.id,
      fileUrl,
      submittedAt: Date.now(),
    });

    res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      submission,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Grade submission & Add Feedback (Teacher)
// @route   PUT /api/assignments/submissions/:submissionId/grade
// @access  Private/Teacher
exports.gradeSubmission = async (req, res, next) => {
  try {
    const { grade, feedback } = req.body;

    let submission = await Submission.findById(req.params.submissionId).populate({
      path: 'assignment',
      populate: { path: 'course' },
    });

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    // Verify teacher owns the course of this assignment
    if (
      submission.assignment.course.teacher.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to grade this submission' });
    }

    submission.grade = grade;
    submission.feedback = feedback;
    submission.status = 'graded';

    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Submission graded successfully',
      submission,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all submissions for a specific assignment (Teacher)
// @route   GET /api/assignments/:id/submissions
// @access  Private/Teacher
exports.getAssignmentSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate('course');
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    if (assignment.course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view submissions' });
    }

    const submissions = await Submission.find({ assignment: req.params.id })
      .populate('student', 'name email studentId semester')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in student's submission status for a specific course
// @route   GET /api/assignments/course/:courseId/my-submissions
// @access  Private/Student
exports.getMySubmissions = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const assignments = await Assignment.find({ course: courseId });
    const assignmentIds = assignments.map((a) => a._id);

    const submissions = await Submission.find({
      assignment: { $in: assignmentIds },
      student: req.user.id,
    }).populate('assignment', 'title dueDate');

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (err) {
    next(err);
  }
};
