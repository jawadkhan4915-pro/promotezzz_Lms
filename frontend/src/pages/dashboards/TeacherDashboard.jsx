import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { BookOpen, Users, ClipboardList, Send, AlertCircle, PlusCircle, Check } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const TeacherDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({ totalStudents: 0, pendingGrading: 0 });
  const [assignments, setAssignments] = useState([]);
  const [announcement, setAnnouncement] = useState({ title: '', content: '', targetRole: 'student' });
  const [announceSuccess, setAnnounceSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        setLoading(true);
        // Get courses taught by this teacher
        const coursesRes = await api.get('/courses/teacher-courses');
        const teacherCourses = coursesRes.data.courses;
        setCourses(teacherCourses);

        let studentCount = 0;
        let gradingCount = 0;
        const allAssignments = [];

        // Fetch roster and assignments for each course
        for (const course of teacherCourses) {
          const rosterRes = await api.get(`/courses/${course._id}/roster`);
          studentCount += rosterRes.data.count;

          const assignRes = await api.get(`/assignments/course/${course._id}`);
          allAssignments.push(...assignRes.data.assignments);

          // For each assignment, check pending submissions
          for (const assign of assignRes.data.assignments) {
            const subRes = await api.get(`/assignments/${assign._id}/submissions`);
            const ungraded = subRes.data.submissions.filter((s) => s.status === 'submitted');
            gradingCount += ungraded.length;
          }
        }

        setStats({ totalStudents: studentCount, pendingGrading: gradingCount });
        setAssignments(allAssignments.slice(0, 5));
      } catch (err) {
        console.error('Failed to load teacher dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTeacherData();
  }, []);

  const handleAnnounceSubmit = async (e) => {
    e.preventDefault();
    if (!announcement.title || !announcement.content) return;

    try {
      await api.post('/notices', announcement);
      setAnnounceSuccess(true);
      setAnnouncement({ title: '', content: '', targetRole: 'student' });
      setTimeout(() => setAnnounceSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to post announcement', err);
    }
  };

  // Performance line chart (mock class grade progression across assessments)
  const chartData = {
    labels: ['Assignment 1', 'Quiz 1', 'Assignment 2', 'Midterm Project', 'Assignment 3'],
    datasets: [
      {
        label: 'Average Class Grade %',
        data: [78, 82, 74, 85, 80],
        borderColor: 'rgba(59, 102, 245, 1)',
        backgroundColor: 'rgba(59, 102, 245, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: 'rgba(59, 102, 245, 1)',
        pointRadius: 5,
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

  return (
    <div className="space-y-8">
      {/* Welcome & Banner */}
      <div className="glass-panel p-8 relative overflow-hidden bg-gradient-to-r from-brand-500/10 to-brand-700/5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Academic Portal, {user?.name}!</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage lectures, construct quizzes, evaluate assignments, and track attendance.</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-brand-100 dark:bg-brand-950/30 text-brand-500 rounded-xl">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Assigned Courses</p>
            <p className="text-2xl font-bold">{courses.length}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-500 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Active Students Managed</p>
            <p className="text-2xl font-bold">{stats.totalStudents}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-amber-100 dark:bg-amber-950/30 text-amber-500 rounded-xl">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Ungraded Submissions</p>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.pendingGrading}</p>
          </div>
        </div>
      </div>

      {/* Analytics & Announcements poster */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Class Progress line graph */}
        <div className="glass-panel p-6 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold">Class Average Progression</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Aggregated grade spread tracking across tasks.</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-500 dark:bg-brand-950/30">Target: Class Avg &gt; 75%</span>
          </div>
          <div className="h-64 relative">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Announcement Dispatcher */}
        <div className="glass-panel p-6">
          <h2 className="text-lg font-bold mb-6">Broadcast Announcement</h2>
          <form onSubmit={handleAnnounceSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Notice Title</label>
              <input
                type="text"
                placeholder="e.g. Midterm Project Guidelines"
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500 transition-colors"
                value={announcement.title}
                onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Target Audience</label>
              <select
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500 transition-colors"
                value={announcement.targetRole}
                onChange={(e) => setAnnouncement({ ...announcement, targetRole: e.target.value })}
              >
                <option value="student">Students Only</option>
                <option value="all">Everyone</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Announcement Message</label>
              <textarea
                placeholder="Write message details here..."
                rows={3}
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500 transition-colors resize-none"
                value={announcement.content}
                onChange={(e) => setAnnouncement({ ...announcement, content: e.target.value })}
                required
              />
            </div>

            {announceSuccess && (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2 rounded-lg">
                <Check className="h-4 w-4" /> Posted bulletin successfully!
              </div>
            )}

            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
              <Send className="h-4 w-4" /> Publish Announcement
            </button>
          </form>
        </div>
      </div>

      {/* Teacher Courses List & Pending Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Courses Taught */}
        <div className="glass-panel p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold">Assigned Lectures</h2>
            <Link to="/courses" className="text-xs text-brand-500 hover:underline font-bold">View Curriculum</Link>
          </div>
          <div className="space-y-4">
            {courses.length > 0 ? (
              courses.map((course) => (
                <div key={course._id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-bold text-brand-500 tracking-wider uppercase">{course.code}</span>
                    <h3 className="font-bold text-sm leading-tight text-slate-800 dark:text-slate-100 mt-1">{course.name}</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">CH: {course.creditHours} | {course.category}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link to={`/courses/${course._id}`} className="btn-secondary text-xs px-3 py-2">Manage</Link>
                    <Link to={`/courses/${course._id}/roster`} className="btn-primary text-xs px-3 py-2">Roster</Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-400 py-8">No courses assigned yet. Contact HOD.</div>
            )}
          </div>
        </div>

        {/* Pending Activity */}
        <div className="glass-panel p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold">Recent Assignments</h2>
            <Link to="/courses" className="text-xs text-brand-500 hover:underline font-bold flex items-center gap-1">
              <PlusCircle className="h-3.5 w-3.5" /> Create Task
            </Link>
          </div>
          <div className="space-y-4">
            {assignments.length > 0 ? (
              assignments.map((assign) => (
                <div key={assign._id} className="flex justify-between items-center p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="font-bold text-sm">{assign.title}</h3>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mt-1">Due: {new Date(assign.dueDate).toLocaleDateString()}</span>
                  </div>
                  <Link to={`/assignments/${assign._id}/submissions`} className="btn-secondary text-xs px-3 py-2 flex items-center gap-1.5">
                    <ClipboardList className="h-3.5 w-3.5" /> Grade Papers
                  </Link>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-400 py-8">No assignments created yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
