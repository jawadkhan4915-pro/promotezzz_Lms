const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// @desc    Get all courses (with populate and filter by category, semester, or teacher)
// @route   GET /api/courses
// @access  Private
exports.getCourses = async (req, res, next) => {
  try {
    const { category, semester, teacher } = req.query;
    const query = {};

    if (category) query.category = category;
    if (semester) query.semester = semester;
    if (teacher) query.teacher = teacher;

    const courses = await Course.find(query).populate('teacher', 'name email designation');

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single course details
// @route   GET /api/courses/:id
// @access  Private
exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('teacher', 'name email designation');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    res.status(200).json({
      success: true,
      course,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Private/Admin
exports.createCourse = async (req, res, next) => {
  try {
    const { name, code, description, creditHours, semester, teacher, category } = req.body;

    // Check if course code is taken
    const codeExists = await Course.findOne({ code: code.toUpperCase() });
    if (codeExists) {
      return res.status(400).json({ success: false, message: 'Course code already exists' });
    }

    // Verify teacher exists and has teacher/hod role
    const teacherUser = await User.findById(teacher);
    if (!teacherUser || (teacherUser.role !== 'teacher' && teacherUser.role !== 'hod')) {
      return res.status(400).json({ success: false, message: 'Invalid teacher ID specified' });
    }

    const course = await Course.create({
      name,
      code: code.toUpperCase(),
      description,
      creditHours,
      semester,
      teacher,
      category,
    });

    res.status(201).json({
      success: true,
      course,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Admin
exports.updateCourse = async (req, res, next) => {
  try {
    const { name, code, description, creditHours, semester, teacher, category } = req.body;

    let course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (code && code.toUpperCase() !== course.code) {
      const codeExists = await Course.findOne({ code: code.toUpperCase() });
      if (codeExists) {
        return res.status(400).json({ success: false, message: 'Course code already exists' });
      }
      course.code = code.toUpperCase();
    }

    if (teacher) {
      const teacherUser = await User.findById(teacher);
      if (!teacherUser || (teacherUser.role !== 'teacher' && teacherUser.role !== 'hod')) {
        return res.status(400).json({ success: false, message: 'Invalid teacher ID specified' });
      }
      course.teacher = teacher;
    }

    course.name = name || course.name;
    course.description = description || course.description;
    course.creditHours = creditHours || course.creditHours;
    course.semester = semester || course.semester;
    course.category = category || course.category;

    await course.save();

    res.status(200).json({
      success: true,
      course,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Remove all course enrollments
    await Enrollment.deleteMany({ course: req.params.id });

    // Delete course
    await Course.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully, and associated enrollments cleared',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Enroll student in a course
// @route   POST /api/courses/:id/enroll
// @access  Private (Student self-enroll or Admin enrolls student)
exports.enrollStudent = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Determine target student: either self (if student role) or specified in body (if admin/teacher role)
    let studentId;
    if (req.user.role === 'student') {
      studentId = req.user.id;
    } else {
      studentId = req.body.studentId;
      if (!studentId) {
        return res.status(400).json({ success: false, message: 'Please specify studentId' });
      }
    }

    // Check if student exists and has student role
    const studentUser = await User.findById(studentId);
    if (!studentUser || studentUser.role !== 'student') {
      return res.status(400).json({ success: false, message: 'Target user is not a valid student' });
    }

    // Check if already enrolled
    const activeEnrollment = await Enrollment.findOne({ student: studentId, course: req.params.id });
    if (activeEnrollment) {
      if (activeEnrollment.status === 'active') {
        return res.status(400).json({ success: false, message: 'Student is already actively enrolled' });
      } else {
        // Reactivate dropped enrollment
        activeEnrollment.status = 'active';
        await activeEnrollment.save();
        return res.status(200).json({ success: true, message: 'Enrollment reactivated', enrollment: activeEnrollment });
      }
    }

    const enrollment = await Enrollment.create({
      student: studentId,
      course: req.params.id,
      status: 'active',
    });

    res.status(201).json({
      success: true,
      message: 'Student enrolled successfully',
      enrollment,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Drop course (deregister)
// @route   POST /api/courses/:id/drop
// @access  Private (Student drops self or Admin drops student)
exports.dropStudent = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    let studentId = req.user.role === 'student' ? req.user.id : req.body.studentId;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Please specify studentId' });
    }

    const enrollment = await Enrollment.findOne({ student: studentId, course: req.params.id });
    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'No active enrollment found for this course' });
    }

    enrollment.status = 'dropped';
    await enrollment.save();

    res.status(200).json({
      success: true,
      message: 'Course dropped successfully',
      enrollment,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in student enrolled courses
// @route   GET /api/courses/my-courses
// @access  Private (Student only)
exports.getMyEnrolledCourses = async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(400).json({ success: false, message: 'Only students can access this route' });
    }

    const enrollments = await Enrollment.find({ student: req.user.id, status: 'active' })
      .populate({
        path: 'course',
        populate: {
          path: 'teacher',
          select: 'name email designation',
        },
      });

    const courses = enrollments.map((enroll) => enroll.course).filter(c => c !== null);

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get courses taught by teacher
// @route   GET /api/courses/teacher-courses
// @access  Private (Teacher/HOD only)
exports.getTeacherCourses = async (req, res, next) => {
  try {
    if (req.user.role !== 'teacher' && req.user.role !== 'hod') {
      return res.status(400).json({ success: false, message: 'Only teachers and HODs can access this route' });
    }

    const courses = await Course.find({ teacher: req.user.id }).populate('teacher', 'name email designation');

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get course student roster list
// @route   GET /api/courses/:id/roster
// @access  Private (Teacher/Admin/HOD)
exports.getCourseRoster = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const enrollments = await Enrollment.find({ course: req.params.id, status: 'active' })
      .populate('student', 'name email studentId semester');

    const students = enrollments.map((e) => e.student).filter(s => s !== null);

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (err) {
    next(err);
  }
};
