import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { BookOpen, Calendar, Clock, Award, Bell, CheckCircle, Percent } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const StudentDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState({ overallPercentage: 100, courses: [] });
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch student courses
        const coursesRes = await api.get('/courses/my-courses');
        setCourses(coursesRes.data.courses);

        // Fetch attendance stats
        const attendanceRes = await api.get('/attendance/my-attendance');
        setAttendance(attendanceRes.data);

        // Fetch notices
        const noticesRes = await api.get('/notices');
        setNotices(noticesRes.data.notices.slice(0, 4));

        // Fetch submissions for GPA mapping and upcoming tasks
        if (coursesRes.data.courses.length > 0) {
          const allAssignments = [];
          const allSubmissions = [];

          for (const course of coursesRes.data.courses) {
            const assignRes = await api.get(`/assignments/course/${course._id}`);
            allAssignments.push(...assignRes.data.assignments);

            const subRes = await api.get(`/assignments/course/${course._id}/my-submissions`);
            allSubmissions.push(...subRes.data.submissions);
          }

          setAssignments(allAssignments);
          setSubmissions(allSubmissions);
        }
      } catch (err) {
        console.error('Failed to load student dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Calculate GPA based on Graded Submissions
  const calculateGPA = () => {
    const graded = submissions.filter((s) => s.status === 'graded' && s.grade !== null);
    if (graded.length === 0) return 'N/A';

    const gpaPoints = graded.map((sub) => {
      const g = sub.grade;
      if (g >= 90) return 4.0;
      if (g >= 80) return 3.0;
      if (g >= 70) return 2.0;
      if (g >= 60) return 1.0;
      return 0.0;
    });

    const sum = gpaPoints.reduce((acc, val) => acc + val, 0);
    return (sum / gpaPoints.length).toFixed(2);
  };

  // Filter out upcoming assignments (due date is in future, and not submitted yet)
  const getUpcomingAssignments = () => {
    const submittedIds = submissions.map((s) => s.assignment._id || s.assignment);
    return assignments
      .filter((a) => !submittedIds.includes(a._id) && new Date(a.dueDate) > new Date())
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 4);
  };

  // Chart data setup for Attendance per course
  const chartData = {
    labels: attendance.courses.map((c) => c.courseCode),
    datasets: [
      {
        label: 'Attendance %',
        data: attendance.courses.map((c) => c.percentage),
        backgroundColor: 'rgba(59, 102, 245, 0.75)', // brand 500
        borderColor: 'rgba(59, 102, 245, 1)',
        borderWidth: 1,
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: {
          color: 'rgba(156, 163, 175, 0.1)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  const upcomingTasks = getUpcomingAssignments();
  const studentGPA = calculateGPA();

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden bg-gradient-to-r from-brand-500/10 to-brand-700/5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Welcome back, {user?.name}!</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Here is a quick look at your academic standing in Semester {user?.semester}.</p>
        </div>
        <div className="bg-brand-500 text-white px-6 py-4 rounded-2xl flex items-center gap-4 shadow-lg shadow-brand-500/25">
          <div className="p-3 bg-white/20 rounded-xl">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-brand-100 font-semibold tracking-wider uppercase">Active Cumulative GPA</p>
            <p className="text-2xl font-black">{studentGPA}</p>
          </div>
        </div>
      </div>

      {/* Numerical Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-brand-100 dark:bg-brand-950/30 text-brand-500 rounded-xl">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Enrolled Courses</p>
            <p className="text-2xl font-bold">{courses.length}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-500 rounded-xl">
            <Percent className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Overall Attendance</p>
            <p className="text-2xl font-bold">{attendance.overallPercentage}%</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-amber-100 dark:bg-amber-950/30 text-amber-500 rounded-xl">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Upcoming Tasks</p>
            <p className="text-2xl font-bold">{upcomingTasks.length}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-purple-100 dark:bg-purple-950/30 text-purple-500 rounded-xl">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Graded Activities</p>
            <p className="text-2xl font-bold">{submissions.filter((s) => s.status === 'graded').length}</p>
          </div>
        </div>
      </div>

      {/* Main Charts & Updates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Attendance graph (occupies 2 columns) */}
        <div className="glass-panel p-6 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold">Course-wise Attendance Overview</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Track your attendance standing across all active classes.</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-500 dark:bg-brand-950/30">Target: 75%</span>
          </div>
          <div className="h-64 relative">
            {attendance.courses.length > 0 ? (
              <Bar data={chartData} options={chartOptions} />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">No attendance data logged yet</div>
            )}
          </div>
        </div>

        {/* Notices Board */}
        <div className="glass-panel p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <Bell className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-bold">Announcements</h2>
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto max-h-[16.5rem] pr-1">
            {notices.length > 0 ? (
              notices.map((notice) => (
                <div key={notice._id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-dark-900/30 space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-brand-500">{notice.author?.role} Announcement</span>
                  <h3 className="font-bold text-sm leading-snug">{notice.title}</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{new Date(notice.createdAt).toLocaleDateString()}</p>
                </div>
              ))
            ) : (
              <div className="flex h-40 items-center justify-center text-slate-400">No active notices</div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Course Listing & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Enrolled Courses */}
        <div className="glass-panel p-6">
          <h2 className="text-lg font-bold mb-6">Active Curriculum Enrolled</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {courses.map((course) => (
              <Link
                key={course._id}
                to={`/courses/${course._id}`}
                className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-brand-500/30 hover:bg-brand-50/5 dark:hover:bg-brand-950/5 transition-all duration-200 group flex flex-col justify-between h-36"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-brand-500">{course.code}</span>
                  <h3 className="font-bold text-sm mt-1 leading-snug text-slate-800 dark:text-slate-100">{course.name}</h3>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-400 dark:text-slate-500">
                  <span>CH: {course.creditHours}</span>
                  <span className="italic">{course.teacher?.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold mb-6">Upcoming Tasks & Assignments</h2>
            <div className="space-y-4">
              {upcomingTasks.length > 0 ? (
                upcomingTasks.map((task) => (
                  <div key={task._id} className="flex justify-between items-center p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-dark-900/50 transition-colors">
                    <div>
                      <h3 className="font-bold text-sm leading-none">{task.title}</h3>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider inline-block mt-2">CS-401 Machine Learning</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-red-500 dark:text-red-400 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                      <Link to={`/courses/${task.course}/assignments/${task._id}`} className="text-[10px] text-brand-500 font-bold hover:underline inline-block mt-1">Submit Task</Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex h-36 items-center justify-center text-slate-400">All caught up! No upcoming deadlines</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
