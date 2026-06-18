const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Attendance = require('../models/Attendance');
const Resource = require('../models/Resource');

// @desc    Get dashboard metrics for HOD (department metrics and statistics)
// @route   GET /api/reports/hod
// @access  Private/HOD
exports.getHodReport = async (req, res, next) => {
  try {
    // 1. Basic Counts
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalCourses = await Course.countDocuments();
    const totalEnrollments = await Enrollment.countDocuments({ status: 'active' });

    // 2. Course Category Breakdown
    const courses = await Course.find();
    const categoryCounts = {
      'Artificial Intelligence': 0,
      'Software Engineering': 0,
      'Core Computer Science': 0,
      'General Elective': 0,
    };
    courses.forEach((c) => {
      if (categoryCounts[c.category] !== undefined) {
        categoryCounts[c.category]++;
      }
    });

    // 3. Average Attendance per Course
    const attendanceAgg = await Attendance.aggregate([
      {
        $group: {
          _id: { course: '$course', status: '$status' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Format course-wise attendance
    const courseStats = {};
    const courseDetails = await Course.find().select('name code');
    courseDetails.forEach((c) => {
      courseStats[c._id.toString()] = {
        name: c.name,
        code: c.code,
        present: 0,
        absent: 0,
        late: 0,
      };
    });

    attendanceAgg.forEach((agg) => {
      const courseId = agg._id.course.toString();
      const status = agg._id.status;
      if (courseStats[courseId]) {
        courseStats[courseId][status] = agg.count;
      }
    });

    const attendanceStats = Object.values(courseStats).map((stat) => {
      const total = stat.present + stat.absent + stat.late;
      const rate = total > 0 ? Math.round(((stat.present + stat.late) / total) * 100) : 100;
      return {
        name: stat.name,
        code: stat.code,
        attendancePercentage: rate,
      };
    });

    // 4. Grade distribution (GPA-like spread) from Submissions
    const gradedSubmissions = await Submission.find({ status: 'graded' });
    const gradeRanges = {
      '90-100 (A)': 0,
      '80-89 (B)': 0,
      '70-79 (C)': 0,
      '60-69 (D)': 0,
      'Below 60 (F)': 0,
    };

    gradedSubmissions.forEach((sub) => {
      const g = sub.grade;
      if (g >= 90) gradeRanges['90-100 (A)']++;
      else if (g >= 80) gradeRanges['80-89 (B)']++;
      else if (g >= 70) gradeRanges['70-79 (C)']++;
      else if (g >= 60) gradeRanges['60-69 (D)']++;
      else gradeRanges['Below 60 (F)']++;
    });

    // 5. Teacher Workload / Performance Metrics
    const teachers = await User.find({ role: 'teacher' }).select('name email designation');
    const teacherPerformance = await Promise.all(
      teachers.map(async (t) => {
        const assignedCourses = await Course.find({ teacher: t._id });
        const courseIds = assignedCourses.map((c) => c._id);
        const assignmentsCount = await Assignment.countDocuments({ course: { $in: courseIds } });
        const quizzesCount = await Quiz.countDocuments({ course: { $in: courseIds } });

        return {
          name: t.name,
          designation: t.designation || 'Lecturer',
          coursesCount: assignedCourses.length,
          assignmentsCount,
          quizzesCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      metrics: {
        totalStudents,
        totalTeachers,
        totalCourses,
        totalEnrollments,
      },
      categoryCounts,
      attendanceStats,
      gradeRanges,
      teacherPerformance,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dashboard metrics for Admin
// @route   GET /api/reports/admin
// @access  Private/Admin
exports.getAdminReport = async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalHods = await User.countDocuments({ role: 'hod' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalCourses = await Course.countDocuments();
    const totalAssignments = await Assignment.countDocuments();
    const totalResources = await Resource.countDocuments();
    const totalNotices = await Notice.countDocuments();

    res.status(200).json({
      success: true,
      counts: {
        students: totalStudents,
        teachers: totalTeachers,
        hods: totalHods,
        admins: totalAdmins,
        courses: totalCourses,
        assignments: totalAssignments,
        resources: totalResources,
        notices: totalNotices,
      },
    });
  } catch (err) {
    next(err);
  }
};
