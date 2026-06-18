import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import {
  BookOpen,
  FileText,
  HelpCircle,
  Users,
  CheckSquare,
  PlusCircle,
  FileUp,
  ExternalLink,
  Trash2,
  Calendar,
  Award,
  Link2,
} from 'lucide-react';

const CourseDetail = () => {
  const { id, tab } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [course, setCourse] = useState(null);
  const [activeTab, setActiveTab] = useState(tab || 'materials');

  useEffect(() => {
    if (tab) {
      setActiveTab(tab);
    }
  }, [tab]);
  const [loading, setLoading] = useState(true);

  // Data
  const [resources, setResources] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [roster, setRoster] = useState([]);
  const [studentAttendance, setStudentAttendance] = useState({ overallPercentage: 100, courses: [] });

  // Creation States
  const [resourceForm, setResourceForm] = useState({ title: '', description: '', type: 'notes', externalLink: '', file: null });
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '', dueDate: '', file: null });
  const [quizForm, setQuizForm] = useState({ title: '', durationMinutes: 10, passingMarks: 2, dueDate: '' });
  const [attendanceRecords, setAttendanceRecords] = useState([]); // Array of { studentId, status }
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

  // Loading sub-indicators
  const [feedback, setFeedback] = useState({ resource: '', assignment: '', quiz: '', attendance: '' });

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const courseRes = await api.get(`/courses/${id}`);
      setCourse(courseRes.data.course);

      // Tab specific fetches
      const resRes = await api.get(`/resources/course/${id}`);
      setResources(resRes.data.resources);

      const assignRes = await api.get(`/assignments/course/${id}`);
      setAssignments(assignRes.data.assignments);

      const quizRes = await api.get(`/quizzes/course/${id}`);
      setQuizzes(quizRes.data.quizzes);

      if (user.role !== 'student') {
        const rosterRes = await api.get(`/courses/${id}/roster`);
        setRoster(rosterRes.data.students);

        // Prepopulate attendance records with Present for all students
        setAttendanceRecords(
          rosterRes.data.students.map((stud) => ({
            studentId: stud._id,
            status: 'present',
          }))
        );
      } else {
        const attendRes = await api.get('/attendance/my-attendance');
        setStudentAttendance(attendRes.data);
      }

    } catch (err) {
      console.error('Failed to fetch course details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const handleResourceUpload = async (e) => {
    e.preventDefault();
    setFeedback({ ...feedback, resource: '' });
    
    const formData = new FormData();
    formData.append('title', resourceForm.title);
    formData.append('description', resourceForm.description);
    formData.append('type', resourceForm.type);
    formData.append('courseId', id);
    if (resourceForm.externalLink) formData.append('externalLink', resourceForm.externalLink);
    if (resourceForm.file) formData.append('file', resourceForm.file);

    try {
      await api.post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFeedback({ ...feedback, resource: 'Resource added successfully!' });
      setResourceForm({ title: '', description: '', type: 'notes', externalLink: '', file: null });
      fetchCourseData();
    } catch (err) {
      setFeedback({ ...feedback, resource: err.response?.data?.message || 'Failed to upload resource' });
    }
  };

  const handleAssignmentCreate = async (e) => {
    e.preventDefault();
    setFeedback({ ...feedback, assignment: '' });

    const formData = new FormData();
    formData.append('title', assignmentForm.title);
    formData.append('description', assignmentForm.description);
    formData.append('dueDate', assignmentForm.dueDate);
    formData.append('courseId', id);
    if (assignmentForm.file) formData.append('file', assignmentForm.file);

    try {
      await api.post('/assignments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFeedback({ ...feedback, assignment: 'Assignment created successfully!' });
      setAssignmentForm({ title: '', description: '', dueDate: '', file: null });
      fetchCourseData();
    } catch (err) {
      setFeedback({ ...feedback, assignment: err.response?.data?.message || 'Failed to create assignment' });
    }
  };

  const handleQuizCreate = async (e) => {
    e.preventDefault();
    setFeedback({ ...feedback, quiz: '' });
    try {
      await api.post('/quizzes', { ...quizForm, courseId: id });
      setFeedback({ ...feedback, quiz: 'Quiz created successfully!' });
      setQuizForm({ title: '', durationMinutes: 10, passingMarks: 2, dueDate: '' });
      fetchCourseData();
    } catch (err) {
      setFeedback({ ...feedback, quiz: err.response?.data?.message || 'Failed to create quiz' });
    }
  };

  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ ...feedback, attendance: '' });
    try {
      await api.post('/attendance', {
        courseId: id,
        date: attendanceDate,
        records: attendanceRecords,
      });
      setFeedback({ ...feedback, attendance: 'Attendance registered successfully!' });
      setTimeout(() => setFeedback({ ...feedback, attendance: '' }), 3000);
    } catch (err) {
      setFeedback({ ...feedback, attendance: err.response?.data?.message || 'Failed to register attendance' });
    }
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceRecords((prev) =>
      prev.map((rec) => (rec.studentId === studentId ? { ...rec, status } : rec))
    );
  };

  const handleResourceDelete = async (resId) => {
    if (!window.confirm('Delete this resource?')) return;
    try {
      await api.delete(`/resources/${resId}`);
      fetchCourseData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignmentDelete = async (assignId) => {
    if (!window.confirm('Delete this assignment?')) return;
    try {
      await api.delete(`/assignments/${assignId}`);
      fetchCourseData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  const attendanceObj = studentAttendance.courses?.find((c) => c.courseId === id) || { percentage: 100, present: 0, totalClasses: 0 };

  return (
    <div className="space-y-8">
      {/* Course Banner */}
      <div className="glass-panel p-8 relative overflow-hidden bg-gradient-to-r from-brand-500/10 to-brand-700/5">
        <div>
          <span className="text-xs font-bold text-brand-500 tracking-wider uppercase">{course.code} | {course.category}</span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1">{course.name}</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">{course.description}</p>
          <div className="flex flex-wrap gap-6 mt-4 text-xs font-medium text-slate-400 dark:text-slate-500">
            <span>Credit Hours: {course.creditHours} CH</span>
            <span>Semester: {course.semester}</span>
            <span className="italic">Instructor: {course.teacher?.name} ({course.teacher?.designation})</span>
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2">
        {[
          { id: 'materials', name: 'Course Materials', icon: BookOpen },
          { id: 'assignments', name: 'Assignments', icon: FileText },
          { id: 'quizzes', name: 'Quizzes', icon: HelpCircle },
          user.role !== 'student' && { id: 'roster', name: 'Student Roster', icon: Users },
          { id: 'attendance', name: 'Attendance Register', icon: CheckSquare },
        ]
          .filter(Boolean)
          .map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 border-b-2 font-bold text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-brand-500 text-brand-500'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.name}
              </button>
            );
          })}
      </div>

      {/* Dynamic Tab Panes */}
      <div className="space-y-6">
        
        {/* Pane 1: Course Materials */}
        {activeTab === 'materials' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Resources list */}
            <div className="glass-panel p-6 lg:col-span-2 space-y-4">
              <h2 className="text-lg font-bold mb-4">Lecture Notes & AI Datasets</h2>
              {resources.length > 0 ? (
                resources.map((res) => (
                  <div key={res._id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-dark-900/50">
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">{res.title}</h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{res.description}</p>
                      <span className="inline-block mt-2 px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-brand-50 text-brand-500 dark:bg-brand-950/20">{res.type}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {res.externalLink && (
                        <a href={res.externalLink} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brand-500 p-1.5 transition-colors">
                          <ExternalLink className="h-4.5 w-4.5" />
                        </a>
                      )}
                      {res.fileUrl && (
                        <a href={`http://localhost:5000${res.fileUrl}`} download className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1">
                          Download File
                        </a>
                      )}
                      {user.role !== 'student' && (
                        <button onClick={() => handleResourceDelete(res._id)} className="text-slate-400 hover:text-red-500 p-1.5">
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400">No resources uploaded yet</div>
              )}
            </div>

            {/* Add Resource (Teacher/Admin only) */}
            {user.role !== 'student' && (
              <div className="glass-panel p-6 h-fit">
                <h2 className="text-lg font-bold mb-6">Upload Course Asset</h2>
                <form onSubmit={handleResourceUpload} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Title</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500"
                      value={resourceForm.title}
                      onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Description</label>
                    <textarea
                      rows={2}
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500 resize-none"
                      value={resourceForm.description}
                      onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Type</label>
                    <select
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-500"
                      value={resourceForm.type}
                      onChange={(e) => setResourceForm({ ...resourceForm, type: e.target.value })}
                    >
                      <option value="notes">Lecture Notes</option>
                      <option value="research_paper">Research Paper</option>
                      <option value="dataset">AI Dataset</option>
                      <option value="youtube">YouTube Tutorial</option>
                      <option value="github">GitHub Repository</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">External Link (optional)</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500"
                      value={resourceForm.externalLink}
                      onChange={(e) => setResourceForm({ ...resourceForm, externalLink: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Attachment File</label>
                    <div className="border border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center gap-2 bg-slate-50/50 dark:bg-dark-900/30">
                      <FileUp className="h-6 w-6 text-slate-400" />
                      <input
                        type="file"
                        className="text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-600 dark:file:bg-brand-950 dark:file:text-brand-400 hover:file:bg-brand-100"
                        onChange={(e) => setResourceForm({ ...resourceForm, file: e.target.files[0] })}
                      />
                    </div>
                  </div>

                  {feedback.resource && (
                    <div className="text-xs font-semibold text-brand-500 bg-brand-50 dark:bg-brand-950/20 px-3 py-2 rounded-lg">
                      {feedback.resource}
                    </div>
                  )}

                  <button type="submit" className="btn-primary w-full py-2">Upload Asset</button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Pane 2: Assignments */}
        {activeTab === 'assignments' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* List */}
            <div className="glass-panel p-6 lg:col-span-2 space-y-4">
              <h2 className="text-lg font-bold mb-4">Course Assessment Worksheets</h2>
              {assignments.length > 0 ? (
                assignments.map((assign) => (
                  <div key={assign._id} className="p-5 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-dark-900/50">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">{assign.title}</h3>
                        <p className="text-xs text-slate-500 mt-1">{assign.description}</p>
                      </div>
                      {user.role !== 'student' && (
                        <button onClick={() => handleAssignmentDelete(assign._id)} className="text-slate-400 hover:text-red-500 p-1">
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap justify-between items-center mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-400 dark:text-slate-500">
                      <span className="flex items-center gap-1 text-red-500">
                        <Calendar className="h-4 w-4" /> Due: {new Date(assign.dueDate).toLocaleDateString()}
                      </span>
                      
                      <div className="flex items-center gap-3">
                        {assign.fileUrl && (
                          <a href={`http://localhost:5000${assign.fileUrl}`} download className="flex items-center gap-1.5 text-brand-500 font-bold hover:underline">
                            <FileText className="h-4 w-4" /> Instruction Sheet
                          </a>
                        )}

                        {user.role === 'student' ? (
                          <Link to={`/courses/${id}/assignments/${assign._id}`} className="btn-primary text-xs px-3 py-1.5">
                            Submit Workspace
                          </Link>
                        ) : (
                          <Link to={`/assignments/${assign._id}/submissions`} className="btn-secondary text-xs px-3 py-1.5">
                            Submissions & Grades
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400">No assignments posted for this course</div>
              )}
            </div>

            {/* Create Assignment (Teacher/Admin only) */}
            {user.role !== 'student' && (
              <div className="glass-panel p-6 h-fit">
                <h2 className="text-lg font-bold mb-6">Create Assignment</h2>
                <form onSubmit={handleAssignmentCreate} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Title</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500"
                      value={assignmentForm.title}
                      onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Description</label>
                    <textarea
                      rows={3}
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500 resize-none"
                      value={assignmentForm.description}
                      onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Due Date</label>
                    <input
                      type="datetime-local"
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500 text-slate-600 dark:text-slate-300"
                      value={assignmentForm.dueDate}
                      onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Attach Resources File</label>
                    <div className="border border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center gap-2 bg-slate-50/50 dark:bg-dark-900/30">
                      <FileUp className="h-6 w-6 text-slate-400" />
                      <input
                        type="file"
                        className="text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-600 dark:file:bg-brand-950 dark:file:text-brand-400 hover:file:bg-brand-100"
                        onChange={(e) => setAssignmentForm({ ...assignmentForm, file: e.target.files[0] })}
                      />
                    </div>
                  </div>

                  {feedback.assignment && (
                    <div className="text-xs font-semibold text-brand-500 bg-brand-50 dark:bg-brand-950/20 px-3 py-2 rounded-lg">
                      {feedback.assignment}
                    </div>
                  )}

                  <button type="submit" className="btn-primary w-full py-2">Create Assignment</button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Pane 3: Quizzes */}
        {activeTab === 'quizzes' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* List */}
            <div className="glass-panel p-6 lg:col-span-2 space-y-4">
              <h2 className="text-lg font-bold mb-4">MCQ Quizzes</h2>
              {quizzes.length > 0 ? (
                quizzes.map((quiz) => (
                  <div key={quiz._id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-dark-900/50">
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">{quiz.title}</h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Duration: {quiz.durationMinutes} mins | Pass Mark: {quiz.passingMarks}</p>
                      {quiz.isAttempted && (
                        <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          quiz.passed ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                        }`}>
                          Attempted: Score {quiz.score} ({quiz.passed ? 'Passed' : 'Failed'})
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {user.role === 'student' ? (
                        <Link
                          to={`/courses/${id}/quizzes/${quiz._id}`}
                          className={`btn-primary text-xs px-3 py-1.5 ${quiz.isAttempted ? 'opacity-50 pointer-events-none' : ''}`}
                        >
                          {quiz.isAttempted ? 'Completed' : 'Attempt Quiz'}
                        </Link>
                      ) : (
                        <Link to={`/quizzes/${quiz._id}/results`} className="btn-secondary text-xs px-3 py-1.5">
                          View Scores
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400">No quizzes scheduled</div>
              )}
            </div>

            {/* Create Quiz (Teacher/Admin only) */}
            {user.role !== 'student' && (
              <div className="glass-panel p-6 h-fit">
                <h2 className="text-lg font-bold mb-6">Create MCQ Quiz</h2>
                <form onSubmit={handleQuizCreate} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Title</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500"
                      value={quizForm.title}
                      onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Duration (minutes)</label>
                    <input
                      type="number"
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500"
                      value={quizForm.durationMinutes}
                      onChange={(e) => setQuizForm({ ...quizForm, durationMinutes: Number(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Passing Marks</label>
                    <input
                      type="number"
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500"
                      value={quizForm.passingMarks}
                      onChange={(e) => setQuizForm({ ...quizForm, passingMarks: Number(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Due Date</label>
                    <input
                      type="datetime-local"
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-brand-500 text-slate-600 dark:text-slate-300"
                      value={quizForm.dueDate}
                      onChange={(e) => setQuizForm({ ...quizForm, dueDate: e.target.value })}
                      required
                    />
                  </div>

                  {feedback.quiz && (
                    <div className="text-xs font-semibold text-brand-500 bg-brand-50 dark:bg-brand-950/20 px-3 py-2 rounded-lg">
                      {feedback.quiz}
                    </div>
                  )}

                  <button type="submit" className="btn-primary w-full py-2">Schedule Quiz</button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Pane 4: Student Roster (Teacher/Admin/HOD only) */}
        {activeTab === 'roster' && user.role !== 'student' && (
          <div className="glass-panel p-6">
            <h2 className="text-lg font-bold mb-6">Class Enrolled Roster</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase text-slate-400">
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">University ID</th>
                    <th className="py-3 px-4">Semester</th>
                    <th className="py-3 px-4">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {roster.map((s) => (
                    <tr key={s._id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-dark-900/30 transition-colors">
                      <td className="py-4 px-4 font-semibold text-slate-800 dark:text-slate-100">{s.name}</td>
                      <td className="py-4 px-4 text-xs font-bold text-brand-500 uppercase">{s.studentId || 'N/A'}</td>
                      <td className="py-4 px-4 text-xs">Semester {s.semester}</td>
                      <td className="py-4 px-4 text-xs text-slate-500">{s.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pane 5: Attendance Register */}
        {activeTab === 'attendance' && (
          <div className="glass-panel p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold">Attendance Log Registry</h2>
                <p className="text-xs text-slate-400 dark:text-slate-500">Track and mark present ratios.</p>
              </div>
              
              {user.role === 'student' ? (
                <div className="flex gap-6 items-center">
                  <div className="text-center">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Classes Attended</span>
                    <span className="text-lg font-black text-slate-800 dark:text-white">{attendanceObj.present} / {attendanceObj.totalClasses}</span>
                  </div>
                  <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
                  <div className="text-center">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Present Ratio</span>
                    <span className="text-lg font-black text-brand-500">{attendanceObj.percentage}%</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 font-bold">Register Date:</span>
                  <input
                    type="date"
                    className="bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none focus:border-brand-500 text-slate-600 dark:text-slate-300"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Attendance Register Marking (Teacher only) */}
            {user.role !== 'student' ? (
              <form onSubmit={handleAttendanceSubmit} className="space-y-6">
                <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-dark-900/30 border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase text-slate-400">
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4 text-center">Present</th>
                        <th className="py-3 px-4 text-center">Absent</th>
                        <th className="py-3 px-4 text-center">Late</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roster.map((s) => {
                        const currentRecord = attendanceRecords.find((r) => r.studentId === s._id) || { status: 'present' };
                        return (
                          <tr key={s._id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/20">
                            <td className="py-4 px-4 font-medium">{s.name} <span className="text-xs text-slate-400">({s.studentId})</span></td>
                            <td className="py-4 text-center">
                              <input
                                type="radio"
                                name={`attendance-${s._id}`}
                                className="h-4 w-4 accent-brand-500 cursor-pointer"
                                checked={currentRecord.status === 'present'}
                                onChange={() => handleAttendanceChange(s._id, 'present')}
                              />
                            </td>
                            <td className="py-4 text-center">
                              <input
                                type="radio"
                                name={`attendance-${s._id}`}
                                className="h-4 w-4 accent-red-500 cursor-pointer"
                                checked={currentRecord.status === 'absent'}
                                onChange={() => handleAttendanceChange(s._id, 'absent')}
                              />
                            </td>
                            <td className="py-4 text-center">
                              <input
                                type="radio"
                                name={`attendance-${s._id}`}
                                className="h-4 w-4 accent-amber-500 cursor-pointer"
                                checked={currentRecord.status === 'late'}
                                onChange={() => handleAttendanceChange(s._id, 'late')}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {feedback.attendance && (
                  <div className="text-xs font-semibold text-brand-500 bg-brand-50 dark:bg-brand-950/20 px-3 py-2 rounded-lg w-fit">
                    {feedback.attendance}
                  </div>
                )}

                <button type="submit" className="btn-primary px-6 py-2.5">
                  Save Attendance Register
                </button>
              </form>
            ) : (
              <div className="text-center py-8 text-slate-400">Scroll up to check overall values, or view dashboard graphs.</div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default CourseDetail;
