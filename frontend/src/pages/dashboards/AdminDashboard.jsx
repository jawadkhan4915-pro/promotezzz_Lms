import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Users, BookOpen, FileSpreadsheet, PlusCircle, Trash2, Edit, Search } from 'lucide-react';

const AdminDashboard = () => {
  const [counts, setCounts] = useState({ students: 0, teachers: 0, hods: 0, admins: 0, courses: 0, assignments: 0, resources: 0 });
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [totalUserPages, setTotalUserPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Forms
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'student', studentId: '', designation: '', semester: '1' });
  const [courseForm, setCourseForm] = useState({ name: '', code: '', description: '', creditHours: 3, semester: '1', teacher: '', category: 'Artificial Intelligence' });
  const [teachers, setTeachers] = useState([]);

  const [feedback, setFeedback] = useState({ user: '', course: '' });

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      // Get counts
      const reportRes = await api.get('/reports/admin');
      setCounts(reportRes.data.counts);

      // Get users (paginated + search)
      const usersRes = await api.get(`/users?role=${roleFilter}&search=${userSearch}&page=${userPage}&limit=6`);
      setUsers(usersRes.data.users);
      setTotalUserPages(usersRes.data.totalPages);

      // Get courses
      const coursesRes = await api.get('/courses');
      setCourses(coursesRes.data.courses);

      // Get teachers list for course form selection
      const teachersRes = await api.get('/users?role=teacher');
      setTeachers(teachersRes.data.users);
      const hodsRes = await api.get('/users?role=hod');
      setTeachers((prev) => [...prev, ...hodsRes.data.users]);

    } catch (err) {
      console.error('Failed to load admin dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [userSearch, roleFilter, userPage]);

  const handleUserCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', userForm);
      setFeedback({ ...feedback, user: 'User created successfully!' });
      setUserForm({ name: '', email: '', password: '', role: 'student', studentId: '', designation: '', semester: '1' });
      fetchAdminData();
      setTimeout(() => setFeedback({ ...feedback, user: '' }), 3000);
    } catch (err) {
      setFeedback({ ...feedback, user: err.response?.data?.message || 'Failed to create user' });
    }
  };

  const handleCourseCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/courses', courseForm);
      setFeedback({ ...feedback, course: 'Course created successfully!' });
      setCourseForm({ name: '', code: '', description: '', creditHours: 3, semester: '1', teacher: '', category: 'Artificial Intelligence' });
      fetchAdminData();
      setTimeout(() => setFeedback({ ...feedback, course: '' }), 3000);
    } catch (err) {
      setFeedback({ ...feedback, course: err.response?.data?.message || 'Failed to create course' });
    }
  };

  const handleUserDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCourseDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await api.delete(`/courses/${id}`);
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 relative overflow-hidden bg-gradient-to-r from-brand-500/10 to-brand-700/5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">System Administration</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage institutional departments, enroll students, audit profiles, and inspect logs.</p>
        </div>
      </div>

      {/* Admin Counts Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-brand-100 dark:bg-brand-950/30 text-brand-500 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Total Students</p>
            <p className="text-2xl font-bold">{counts.students}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-500 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Total Teachers</p>
            <p className="text-2xl font-bold">{counts.teachers}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-purple-100 dark:bg-purple-950/30 text-purple-500 rounded-xl">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Total Courses</p>
            <p className="text-2xl font-bold">{counts.courses}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-amber-100 dark:bg-amber-950/30 text-amber-500 rounded-xl">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Notices & Resources</p>
            <p className="text-2xl font-bold">{counts.resources + counts.notices}</p>
          </div>
        </div>
      </div>

      {/* Double forms row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* User register card */}
        <div className="glass-panel p-6">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-brand-500" /> Create Academic User
          </h2>
          <form onSubmit={handleUserCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                placeholder="e.g. John Doe"
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="e.g. john@selms.edu"
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Password</label>
              <input
                type="password"
                placeholder="Min 6 characters"
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Role Assignment</label>
              <select
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="hod">HOD</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            {userForm.role === 'student' && (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Student ID Code</label>
                  <input
                    type="text"
                    placeholder="e.g. SE-2023-089"
                    className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                    value={userForm.studentId}
                    onChange={(e) => setUserForm({ ...userForm, studentId: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Semester</label>
                  <select
                    className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                    value={userForm.semester}
                    onChange={(e) => setUserForm({ ...userForm, semester: e.target.value })}
                  >
                    {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {(userForm.role === 'teacher' || userForm.role === 'hod') && (
              <div className="col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Associate Professor (AI)"
                  className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  value={userForm.designation}
                  onChange={(e) => setUserForm({ ...userForm, designation: e.target.value })}
                  required
                />
              </div>
            )}

            {feedback.user && (
              <div className="col-span-2 text-xs font-semibold text-brand-500 bg-brand-50 dark:bg-brand-950/20 px-3 py-2 rounded-lg">
                {feedback.user}
              </div>
            )}

            <button type="submit" className="btn-primary col-span-2 py-2.5 mt-2">
              Register Account
            </button>
          </form>
        </div>

        {/* Course creation card */}
        <div className="glass-panel p-6">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-brand-500" /> Create Course Curriculum
          </h2>
          <form onSubmit={handleCourseCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Course Title</label>
              <input
                type="text"
                placeholder="e.g. Natural Language Processing"
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={courseForm.name}
                onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Course Code</label>
              <input
                type="text"
                placeholder="e.g. CS-403"
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={courseForm.code}
                onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Credit Hours</label>
              <input
                type="number"
                min={1}
                max={6}
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={courseForm.creditHours}
                onChange={(e) => setCourseForm({ ...courseForm, creditHours: Number(e.target.value) })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Course Category</label>
              <select
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={courseForm.category}
                onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
              >
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Core Computer Science">Core Computer Science</option>
                <option value="General Elective">General Elective</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Semester Schedule</label>
              <select
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={courseForm.semester}
                onChange={(e) => setCourseForm({ ...courseForm, semester: e.target.value })}
              >
                {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Assign Lecturer</label>
              <select
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                value={courseForm.teacher}
                onChange={(e) => setCourseForm({ ...courseForm, teacher: e.target.value })}
                required
              >
                <option value="">Select Lecturer</option>
                {teachers.map((t) => (
                  <option key={t._id} value={t._id}>{t.name} ({t.designation || 'Lecturer'})</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Description</label>
              <textarea
                placeholder="Outline course objectives..."
                rows={2}
                className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-500 resize-none"
                value={courseForm.description}
                onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                required
              />
            </div>

            {feedback.course && (
              <div className="col-span-2 text-xs font-semibold text-brand-500 bg-brand-50 dark:bg-brand-950/20 px-3 py-2 rounded-lg">
                {feedback.course}
              </div>
            )}

            <button type="submit" className="btn-primary col-span-2 py-2.5 mt-2">
              Register Course
            </button>
          </form>
        </div>

      </div>

      {/* User listing table */}
      <div className="glass-panel p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold">User Directory</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">Query and edit accounts on the SE-LMS portal.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search name/email/ID..."
                className="bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:border-brand-500 w-48"
                value={userSearch}
                onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
              />
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            </div>
            {/* Filter */}
            <select
              className="bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-500"
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setUserPage(1); }}
            >
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="hod">HODs</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase text-slate-400">
                <th className="py-3 px-4">User Details</th>
                <th className="py-3 px-4">System Role</th>
                <th className="py-3 px-4">Identifier / Title</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-dark-900/30 transition-colors">
                  <td className="py-4 px-4">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{u.name}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      u.role === 'admin' ? 'bg-red-50 text-red-600 dark:bg-red-950/20' :
                      u.role === 'hod' ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/20' :
                      u.role === 'teacher' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' :
                      'bg-brand-50 text-brand-600 dark:bg-brand-950/20'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-600 dark:text-slate-300">
                    {u.role === 'student' ? (u.studentId || `Semester ${u.semester}`) : (u.designation || 'Administrator')}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button onClick={() => handleUserDelete(u._id)} className="text-slate-400 hover:text-red-500 p-1.5 rounded transition-colors">
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination buttons */}
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => setUserPage((p) => Math.max(p - 1, 1))}
            disabled={userPage === 1}
            className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs text-slate-400 font-medium">Page {userPage} of {totalUserPages}</span>
          <button
            onClick={() => setUserPage((p) => Math.min(p + 1, totalUserPages))}
            disabled={userPage === totalUserPages}
            className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
