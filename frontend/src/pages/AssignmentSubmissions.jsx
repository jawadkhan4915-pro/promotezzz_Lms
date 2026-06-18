import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Search, Filter, ClipboardList, CheckCircle, Clock, Download, Edit3, X, AlertCircle } from 'lucide-react';

const AssignmentSubmissions = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'graded', 'submitted'

  // Modal Grading states
  const [gradingSub, setGradingSub] = useState(null); // The submission object currently being graded
  const [gradeInput, setGradeInput] = useState('');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [modalFeedback, setModalFeedback] = useState({ type: '', message: '' });
  const [submittingGrade, setSubmittingGrade] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const assignRes = await api.get(`/assignments/${assignmentId}`);
      setAssignment(assignRes.data.assignment);

      const subRes = await api.get(`/assignments/${assignmentId}/submissions`);
      setSubmissions(subRes.data.submissions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [assignmentId]);

  const handleOpenGradeModal = (sub) => {
    setGradingSub(sub);
    setGradeInput(sub.grade !== null && sub.grade !== undefined ? sub.grade.toString() : '');
    setFeedbackInput(sub.feedback || '');
    setModalFeedback({ type: '', message: '' });
  };

  const handleCloseGradeModal = () => {
    setGradingSub(null);
    setGradeInput('');
    setFeedbackInput('');
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!gradeInput || isNaN(gradeInput)) {
      setModalFeedback({ type: 'error', message: 'Please enter a valid numeric grade.' });
      return;
    }

    const gradeVal = Number(gradeInput);
    if (gradeVal < 0 || gradeVal > 100) {
      setModalFeedback({ type: 'error', message: 'Grade must be between 0 and 100.' });
      return;
    }

    setSubmittingGrade(true);
    setModalFeedback({ type: '', message: '' });

    try {
      await api.put(`/assignments/submissions/${gradingSub._id}/grade`, {
        grade: gradeVal,
        feedback: feedbackInput,
      });
      setModalFeedback({ type: 'success', message: 'Grade saved successfully!' });
      // Reload data
      const subRes = await api.get(`/assignments/${assignmentId}/submissions`);
      setSubmissions(subRes.data.submissions);
      
      setTimeout(() => {
        handleCloseGradeModal();
      }, 1000);
    } catch (err) {
      setModalFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to save grade.' });
    } finally {
      setSubmittingGrade(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="glass-panel p-8 text-center space-y-4 max-w-md mx-auto mt-10">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold">Assignment Not Found</h2>
        <button onClick={() => navigate(-1)} className="btn-primary inline-block py-2">Go Back</button>
      </div>
    );
  }

  // Filter Submissions
  const filteredSubmissions = submissions.filter((sub) => {
    const nameMatch = sub.student?.name?.toLowerCase().includes(search.toLowerCase()) || 
                      sub.student?.studentId?.toLowerCase().includes(search.toLowerCase());
    
    if (filterStatus === 'all') return nameMatch;
    return nameMatch && sub.status === filterStatus;
  });

  const gradedCount = submissions.filter((s) => s.status === 'graded').length;
  const pendingCount = submissions.filter((s) => s.status === 'submitted').length;

  return (
    <div className="space-y-6">
      {/* Back Header */}
      <button
        onClick={() => navigate(`/courses/${assignment.course?._id || assignment.course}`)}
        className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-brand-500 dark:hover:text-brand-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Course details
      </button>

      {/* Assignment Header Panel */}
      <div className="glass-panel p-6 bg-gradient-to-r from-brand-500/5 to-brand-600/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wider">
            {assignment.course?.code} | Homework Submissions
          </span>
          <h1 className="text-2xl font-black mt-0.5">{assignment.title}</h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">{assignment.description}</p>
        </div>
        
        {/* Metric breakdown */}
        <div className="flex gap-6 items-center shrink-0">
          <div className="text-center">
            <span className="block text-[10px] font-bold uppercase text-slate-400">Total Enrolled</span>
            <span className="text-lg font-black">{submissions.length}</span>
          </div>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
          <div className="text-center">
            <span className="block text-[10px] font-bold uppercase text-emerald-500">Graded</span>
            <span className="text-lg font-black text-emerald-500">{gradedCount}</span>
          </div>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
          <div className="text-center">
            <span className="block text-[10px] font-bold uppercase text-amber-500">Pending</span>
            <span className="text-lg font-black text-amber-500">{pendingCount}</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-panel p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search student by name or ID..."
            className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs outline-none focus:border-brand-500 transition-colors text-slate-700 dark:text-slate-100"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-xs text-slate-400 font-bold uppercase">Status:</span>
          <select
            className="bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs font-bold outline-none focus:border-brand-500 text-slate-600 dark:text-slate-300"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Submissions</option>
            <option value="submitted">Pending Grading</option>
            <option value="graded">Graded Only</option>
          </select>
        </div>
      </div>

      {/* Submissions List */}
      <div className="glass-panel overflow-hidden">
        {filteredSubmissions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-dark-900/30 border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase text-slate-400">
                  <th className="py-4 px-6">Student Info</th>
                  <th className="py-4 px-4">Submission Date</th>
                  <th className="py-4 px-4">Attached Document</th>
                  <th className="py-4 px-4 text-center">Score Grade</th>
                  <th className="py-4 px-6 text-right">Evaluation Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.map((sub) => (
                  <tr key={sub._id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/20 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-bold text-slate-800 dark:text-slate-100 leading-snug">{sub.student?.name}</p>
                      <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wider">{sub.student?.studentId || 'N/A'}</span>
                    </td>
                    
                    <td className="py-4 px-4 text-xs text-slate-500">
                      {new Date(sub.submittedAt).toLocaleString()}
                    </td>

                    <td className="py-4 px-4">
                      <a
                        href={`http://localhost:5000${sub.fileUrl}`}
                        download
                        className="inline-flex items-center gap-1.5 text-xs text-brand-500 font-bold hover:underline"
                      >
                        <Download className="h-4 w-4" /> Download File
                      </a>
                    </td>

                    <td className="py-4 px-4 text-center">
                      {sub.status === 'graded' ? (
                        <span className="inline-block px-3 py-1 text-xs font-black rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                          {sub.grade} / 100
                        </span>
                      ) : (
                        <span className="inline-block px-3 py-1 text-[10px] font-bold uppercase rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400">
                          Pending
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleOpenGradeModal(sub)}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                          sub.status === 'graded' 
                            ? 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300' 
                            : 'border-brand-500/25 bg-brand-500/5 hover:bg-brand-500 text-brand-500 hover:text-white dark:hover:text-white'
                        }`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {sub.status === 'graded' ? 'Edit Grade' : 'Grade paper'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 flex flex-col items-center justify-center gap-2">
            <ClipboardList className="h-10 w-10 text-slate-300" />
            <p className="text-sm">No submissions match the search parameters</p>
          </div>
        )}
      </div>

      {/* Grading Modal */}
      {gradingSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-md p-6 space-y-6 relative border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-dark-900 shadow-2xl">
            <button
              onClick={handleCloseGradeModal}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Evaluation Portal</span>
              <h2 className="text-xl font-black mt-1">Grade Student Paper</h2>
              <p className="text-xs text-slate-400 mt-1">Student: <span className="font-bold text-slate-700 dark:text-slate-200">{gradingSub.student?.name}</span></p>
            </div>

            {modalFeedback.message && (
              <div className={`text-xs p-3 rounded-xl font-bold flex items-start gap-2 ${
                modalFeedback.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'bg-red-50 dark:bg-red-950/20 text-red-500'
              }`}>
                {modalFeedback.type === 'success' ? <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />}
                <span>{modalFeedback.message}</span>
              </div>
            )}

            <form onSubmit={handleSaveGrade} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Score (0 - 100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  placeholder="e.g. 95"
                  className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-brand-500 text-slate-700 dark:text-slate-100"
                  value={gradeInput}
                  onChange={(e) => setGradeInput(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Teacher Feedback</label>
                <textarea
                  rows="3"
                  placeholder="Write corrections, praise, or learning advice here..."
                  className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-brand-500 text-slate-700 dark:text-slate-100 resize-none"
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleCloseGradeModal}
                  className="btn-secondary w-full py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingGrade}
                  className={`btn-primary w-full py-2 text-xs flex items-center justify-center gap-2 ${
                    submittingGrade ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  {submittingGrade ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Evaluation</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentSubmissions;
