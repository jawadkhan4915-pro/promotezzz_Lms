import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import store from './store/index';
import api from './services/api';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Unauthorized from './pages/Unauthorized';

// Dashboard Pages
import StudentDashboard from './pages/dashboards/StudentDashboard';
import TeacherDashboard from './pages/dashboards/TeacherDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import HodDashboard from './pages/dashboards/HodDashboard';

// Feature Pages
import Profile from './pages/Profile';
import CourseDetail from './pages/CourseDetail';
import AssignmentSubmit from './pages/AssignmentSubmit';
import AssignmentSubmissions from './pages/AssignmentSubmissions';
import QuizAttempt from './pages/QuizAttempt';
import QuizResults from './pages/QuizResults';

// Layout & Guards
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
          <Route path="/resetpassword/:resettoken" element={<ResetPassword />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Redirect root to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Student Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route
              path="/dashboard/student"
              element={<Layout><StudentDashboard /></Layout>}
            />
            <Route
              path="/courses/:courseId/assignments/:assignmentId"
              element={<Layout><AssignmentSubmit /></Layout>}
            />
            <Route
              path="/courses/:courseId/quizzes/:quizId"
              element={<Layout><QuizAttempt /></Layout>}
            />
          </Route>

          {/* Teacher Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
            <Route
              path="/dashboard/teacher"
              element={<Layout><TeacherDashboard /></Layout>}
            />
          </Route>

          {/* Teacher/Admin/HOD Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['teacher', 'admin', 'hod']} />}>
            <Route
              path="/assignments/:assignmentId/submissions"
              element={<Layout><AssignmentSubmissions /></Layout>}
            />
            <Route
              path="/quizzes/:quizId/results"
              element={<Layout><QuizResults /></Layout>}
            />
          </Route>

          {/* Admin Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route
              path="/dashboard/admin"
              element={<Layout><AdminDashboard /></Layout>}
            />
          </Route>

          {/* HOD Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['hod']} />}>
            <Route
              path="/dashboard/hod"
              element={<Layout><HodDashboard /></Layout>}
            />
          </Route>

          {/* Shared Protected Routes (all roles) */}
          <Route element={<ProtectedRoute allowedRoles={['student', 'teacher', 'admin', 'hod']} />}>
            <Route
              path="/courses/:id/:tab?"
              element={<Layout><CourseDetail /></Layout>}
            />
            <Route
              path="/profile"
              element={<Layout><Profile /></Layout>}
            />
            {/* Courses list for teacher/student - redirect to dashboard for now */}
            <Route
              path="/courses"
              element={<Layout><CoursesListPlaceholder /></Layout>}
            />
            <Route
              path="/notices"
              element={<Layout><NoticesPlaceholder /></Layout>}
            />
            <Route
              path="/resources"
              element={<Layout><ResourcesPlaceholder /></Layout>}
            />
            <Route
              path="/admin/users"
              element={<Layout><AdminDashboard /></Layout>}
            />
            <Route
              path="/admin/courses"
              element={<Layout><AdminDashboard /></Layout>}
            />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </Provider>
  );
}

// ─── Inline placeholder pages (will be replaced with full pages) ──────────────

function CoursesListPlaceholder() {
  const { user } = useSelector((s) => s.auth);
  const [courses, setCourses] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetch = async () => {
      try {
        const endpoint =
          user?.role === 'student'
            ? '/courses/my-courses'
            : user?.role === 'teacher'
            ? '/courses/teacher-courses'
            : '/courses';
        const res = await api.get(endpoint);
        setCourses(res.data.courses);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading)
    return (
      <div className="flex h-60 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">
        {user?.role === 'student' ? 'My Enrolled Courses' : user?.role === 'teacher' ? 'My Assigned Courses' : 'All Courses'}
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((c) => (
          <Link
            key={c._id}
            to={`/courses/${c._id}`}
            className="glass-panel p-6 hover-scale flex flex-col gap-3"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-500">{c.code}</span>
            <h2 className="text-lg font-bold leading-snug">{c.name}</h2>
            <p className="text-xs text-slate-400 line-clamp-2">{c.description}</p>
            <div className="flex justify-between text-xs text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 mt-auto">
              <span>{c.creditHours} Credit Hours</span>
              <span>Sem {c.semester}</span>
            </div>
          </Link>
        ))}
        {courses.length === 0 && (
          <div className="col-span-3 text-center py-16 text-slate-400">No courses found.</div>
        )}
      </div>
    </div>
  );
}

function NoticesPlaceholder() {
  const [notices, setNotices] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api.get('/notices').then((r) => { setNotices(r.data.notices); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex h-60 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Notice Board</h1>
      <div className="space-y-4">
        {notices.map((n) => (
          <div key={n._id} className="glass-panel p-6 space-y-2">
            <div className="flex justify-between items-start">
              <h2 className="font-bold text-lg">{n.title}</h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950/20 text-brand-500 font-bold uppercase">{n.targetRole}</span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{n.content}</p>
            <p className="text-xs text-slate-400">{n.author?.name} — {new Date(n.createdAt).toLocaleDateString()}</p>
          </div>
        ))}
        {notices.length === 0 && <div className="text-center py-16 text-slate-400">No notices posted yet.</div>}
      </div>
    </div>
  );
}

function ResourcesPlaceholder() {
  const [courses, setCourses] = React.useState([]);

  React.useEffect(() => {
    api.get('/courses').then((r) => setCourses(r.data.courses)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Resource Library</h1>
      <p className="text-slate-500 dark:text-slate-400">Browse course-specific materials. Select a course to view its resources.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((c) => (
          <Link key={c._id} to={`/courses/${c._id}`} className="glass-panel p-6 hover-scale flex flex-col gap-2">
            <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wider">{c.code}</span>
            <h2 className="font-bold">{c.name}</h2>
            <p className="text-xs text-slate-400 mt-auto pt-3 border-t border-slate-100 dark:border-slate-800">Click to view materials →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default App;
