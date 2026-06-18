import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import { FileText, Calendar, FileUp, ArrowLeft, CheckCircle, AlertTriangle, Download, Clock } from 'lucide-react';

const AssignmentSubmit = () => {
  const { courseId, assignmentId } = useParams();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fetchDetails = async () => {
    try {
      setLoading(true);
      // Fetch assignment
      const assignRes = await api.get(`/assignments/${assignmentId}`);
      setAssignment(assignRes.data.assignment);

      // Fetch my submissions for this course and find matching submission
      const subRes = await api.get(`/assignments/course/${courseId}/my-submissions`);
      const mySub = subRes.data.submissions.find(
        (s) => (s.assignment._id || s.assignment) === assignmentId
      );
      setSubmission(mySub || null);
    } catch (err) {
      console.error(err);
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to load details' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [assignmentId, courseId]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        setFeedback({ type: 'error', message: 'File is too large! Maximum limit is 10MB.' });
        setFile(null);
      } else {
        setFile(selectedFile);
        setFeedback({ type: '', message: '' });
      }
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setFeedback({ type: 'error', message: 'Please select a file to upload.' });
      return;
    }

    setUploading(true);
    setFeedback({ type: '', message: '' });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post(`/assignments/${assignmentId}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFeedback({ type: 'success', message: res.data.message || 'Assignment submitted successfully!' });
      setFile(null);
      fetchDetails();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Upload failed.' });
    } finally {
      setUploading(false);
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
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold">Assignment Not Found</h2>
        <p className="text-slate-400 text-xs">The worksheet you are looking for may have been deleted or is unavailable.</p>
        <Link to={`/courses/${courseId}`} className="btn-primary inline-block py-2">Back to Course</Link>
      </div>
    );
  }

  const isOverdue = new Date(assignment.dueDate) < new Date() && !submission;
  const dueDateStr = new Date(assignment.dueDate).toLocaleString();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back navigation */}
      <button
        onClick={() => navigate(`/courses/${courseId}`)}
        className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-brand-500 dark:hover:text-brand-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to {assignment.course?.name || 'Course'}
      </button>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Assignment details (Col span 2) */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wider">
                {assignment.course?.code} | Homework Assessment
              </span>
              <h1 className="text-2xl font-extrabold mt-1">{assignment.title}</h1>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-dark-950 border border-slate-100 dark:border-slate-800 rounded-2xl">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                {assignment.description}
              </p>
            </div>

            {assignment.fileUrl && (
              <a
                href={`http://localhost:5000${assignment.fileUrl}`}
                download
                className="inline-flex items-center gap-2 p-3 bg-brand-50 dark:bg-brand-950/20 text-brand-500 rounded-xl hover:bg-brand-100/70 transition-all font-bold text-xs"
              >
                <Download className="h-4 w-4" /> Download Instruction Sheet
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-lg">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-slate-400">Due Date</p>
                <p className="font-black text-slate-800 dark:text-slate-100">{dueDateStr}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-lg ${submission ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500' : 'bg-amber-50 dark:bg-amber-950/20 text-amber-500'}`}>
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-slate-400">Submission Status</p>
                <p className="font-black capitalize text-slate-800 dark:text-slate-100">
                  {submission ? submission.status : 'No Submission'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Submission Upload panel */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div className="space-y-6">
            <h2 className="text-lg font-bold">Your Workspace</h2>

            {/* Submission feedback */}
            {feedback.message && (
              <div className={`text-xs p-3 rounded-xl font-bold flex items-start gap-2 ${
                feedback.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'bg-red-50 dark:bg-red-950/20 text-red-500'
              }`}>
                {feedback.type === 'success' ? <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />}
                <span>{feedback.message}</span>
              </div>
            )}

            {/* If graded, show grade details */}
            {submission && submission.status === 'graded' ? (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Awarded Grade</p>
                    <p className="text-3xl font-black text-emerald-500 mt-1">{submission.grade} <span className="text-sm font-semibold text-slate-400">/ 100</span></p>
                  </div>
                  <CheckCircle className="h-10 w-10 text-emerald-500" />
                </div>
                {submission.feedback && (
                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-dark-900/30">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Feedback</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic font-medium">"{submission.feedback}"</p>
                  </div>
                )}
                <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Submitted File:</span>
                  <a
                    href={`http://localhost:5000${submission.fileUrl}`}
                    download
                    className="text-brand-500 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <FileText className="h-3.5 w-3.5" /> View File
                  </a>
                </div>
              </div>
            ) : (
              // Otherwise show file uploader
              <form onSubmit={handleUploadSubmit} className="space-y-4">
                {submission && (
                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-emerald-50/20 dark:bg-emerald-950/10 text-xs">
                    <p className="font-bold text-emerald-600 dark:text-emerald-400">Uploaded Submission</p>
                    <p className="text-slate-400 mt-0.5">Submitted on: {new Date(submission.submittedAt).toLocaleDateString()}</p>
                    <a
                      href={`http://localhost:5000${submission.fileUrl}`}
                      download
                      className="text-brand-500 font-bold hover:underline inline-flex items-center gap-1.5 mt-2"
                    >
                      <Download className="h-3.5 w-3.5" /> Download Uploaded File
                    </a>
                  </div>
                )}

                {isOverdue ? (
                  <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 text-xs flex gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>This assignment is overdue. You cannot submit now.</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <label className="block text-xs font-bold uppercase text-slate-400">Upload Zip, PDF, Notebook, or Image</label>
                    <div className="border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center gap-3 bg-slate-50/50 dark:bg-dark-900/30 hover:bg-slate-100/50 dark:hover:bg-dark-900/50 transition-colors relative">
                      <FileUp className="h-8 w-8 text-slate-400" />
                      <div className="text-center">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          {file ? file.name : 'Choose file or drag here'}
                        </span>
                        <p className="text-[10px] text-slate-400 mt-1">Limit: 10MB file max size</p>
                      </div>
                      <input
                        type="file"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={handleFileChange}
                        disabled={uploading}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={uploading || !file}
                      className={`btn-primary w-full py-2.5 flex items-center justify-center gap-2 ${
                        (uploading || !file) ? 'opacity-50 pointer-events-none' : ''
                      }`}
                    >
                      {uploading ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                          <span>Uploading File...</span>
                        </>
                      ) : (
                        <span>{submission ? 'Re-Submit Worksheet' : 'Submit Workspace'}</span>
                      )}
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AssignmentSubmit;
