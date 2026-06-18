import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateUserProfile } from '../store/slices/authSlice';
import api from '../services/api';
import { User, Mail, CreditCard, Award, CheckCircle, AlertCircle } from 'lucide-react';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [studentId, setStudentId] = useState(user?.studentId || '');
  const [semester, setSemester] = useState(user?.semester || '1');
  const [designation, setDesignation] = useState(user?.designation || '');
  
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', msg: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback({ type: '', msg: '' });

    try {
      const payload = { name, email };
      if (user.role === 'student') {
        payload.studentId = studentId;
        payload.semester = semester;
      } else if (user.role === 'teacher' || user.role === 'hod') {
        payload.designation = designation;
      }

      const res = await api.put('/auth/updatedetails', payload);
      dispatch(updateUserProfile(res.data.user));
      setFeedback({ type: 'success', msg: 'Profile updated successfully!' });
      setTimeout(() => setFeedback({ type: '', msg: '' }), 3000);
    } catch (err) {
      setFeedback({ type: 'error', msg: err.response?.data?.message || 'Failed to update details.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Profile Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Review and manage your institutional profile details.</p>
      </div>

      <div className="glass-panel p-8">
        
        {feedback.msg && (
          <div className={`p-4 rounded-xl flex items-center gap-3 text-xs border mb-6 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
              : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
          }`}>
            {feedback.type === 'success' ? <CheckCircle className="h-4.5 w-4.5" /> : <AlertCircle className="h-4.5 w-4.5" />}
            <p className="font-semibold">{feedback.msg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-slate-400">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-brand-500"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <User className="h-5 w-5 text-slate-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-slate-400">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-brand-500"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail className="h-5 w-5 text-slate-400 absolute left-3 top-3.5" />
              </div>
            </div>

            {user?.role === 'student' && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-400">Student ID</label>
                  <div className="relative">
                    <input
                      type="text"
                      className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-brand-500"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      required
                    />
                    <CreditCard className="h-5 w-5 text-slate-400 absolute left-3 top-3.5" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-slate-400">Semester</label>
                  <select
                    className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-500 h-[46px]"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                  >
                    {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {(user?.role === 'teacher' || user?.role === 'hod') && (
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold uppercase text-slate-400">Faculty Designation</label>
                <div className="relative">
                  <input
                    type="text"
                    className="w-full bg-slate-50 dark:bg-dark-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-brand-500"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    required
                  />
                  <Award className="h-5 w-5 text-slate-400 absolute left-3 top-3.5" />
                </div>
              </div>
            )}

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 rounded-xl font-bold flex items-center justify-center"
          >
            {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div> : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
