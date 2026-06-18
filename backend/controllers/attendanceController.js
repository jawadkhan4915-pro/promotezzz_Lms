const Attendance = require('../models/Attendance');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// @desc    Mark attendance for a class (Bulk upsert)
// @route   POST /api/attendance
// @access  Private/Teacher
exports.markAttendance = async (req, res, next) => {
  try {
    const { courseId, date, records } = req.body; // records: [{ studentId, status: 'present'|'absent'|'late' }]

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to mark attendance for this course' });
    }

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide attendance records' });
    }

    // Normalize date to midnight to make unique index check solid
    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

    const bulkOperations = records.map((rec) => ({
      updateOne: {
        filter: {
          student: rec.studentId,
          course: courseId,
          date: attendanceDate,
        },
        update: {
          status: rec.status,
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(bulkOperations);

    res.status(200).json({
      success: true,
      message: 'Attendance saved successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get attendance records for a specific course and date
// @route   GET /api/attendance/course/:courseId
// @access  Private (Teacher/Admin/HOD)
exports.getCourseAttendance = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { date } = req.query;

    const query = { course: courseId };

    if (date) {
      const attendanceDate = new Date(date);
      attendanceDate.setUTCHours(0, 0, 0, 0);
      query.date = attendanceDate;
    }

    const records = await Attendance.find(query)
      .populate('student', 'name email studentId semester')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get student's own attendance percentages (for all courses or a single course)
// @route   GET /api/attendance/my-attendance
// @access  Private/Student
exports.getMyAttendance = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id, status: 'active' }).populate('course', 'name code');
    const courseIds = enrollments.map((e) => e.course._id);

    const attendanceRecords = await Attendance.find({
      student: req.user.id,
      course: { $in: courseIds },
    });

    // Compute percentages per course
    const report = enrollments.map((enroll) => {
      const courseAttendance = attendanceRecords.filter(
        (rec) => rec.course.toString() === enroll.course._id.toString()
      );

      const totalClasses = courseAttendance.length;
      const present = courseAttendance.filter((r) => r.status === 'present').length;
      const late = courseAttendance.filter((r) => r.status === 'late').length;
      const absent = courseAttendance.filter((r) => r.status === 'absent').length;

      // 3 lates equal 1 absence usually, or simple percentage = (present + late) / total.
      // Let's count Late as half-present or full present for simplified grading. Let's make Late count as present for percentage calculations or calculate strictly: (present + 0.5 * late)
      const attendancePercentage = totalClasses > 0
        ? Math.round(((present + late) / totalClasses) * 100)
        : 100; // default to 100 if no classes held yet

      return {
        courseId: enroll.course._id,
        courseName: enroll.course.name,
        courseCode: enroll.course.code,
        totalClasses,
        present,
        late,
        absent,
        percentage: attendancePercentage,
      };
    });

    // Overall attendance percentage
    const totalHeld = attendanceRecords.length;
    const totalPresentOrLate = attendanceRecords.filter(r => r.status === 'present' || r.status === 'late').length;
    const overallPercentage = totalHeld > 0 ? Math.round((totalPresentOrLate / totalHeld) * 100) : 100;

    res.status(200).json({
      success: true,
      overallPercentage,
      courses: report,
    });
  } catch (err) {
    next(err);
  }
};
