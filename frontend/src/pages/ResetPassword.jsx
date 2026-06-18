import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { GraduationCap, Lock, AlertCircle, CheckCircle } from 'lucide-react';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', msg: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setFeedback({ type: 'error', msg: 'Passwords do not match!' });
      return;
    }

    setLoading(true);
    setFeedback({ type: '', msg: '' });

    try {
      await api.put(`/auth/resetpassword/${token}`, { password });
      setFeedback({ type: 'success', msg: 'Password updated successfully! Redirecting...' });
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setFeedback({ type: 'error', msg: err.response?.data?.message || 'Failed to reset password.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 relative overflow-hidden font-sans">
      <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-brand-500/10 blur-[120px]"></div>

      <div className="w-full max-w-md bg-dark-900/60 border border-slate-800/80 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl relative z-10 space-y-6">
        
        <div className="text-center space-y-2">
          <div className="inline-flex bg-brand-500 text-white p-3 rounded-2xl">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">Set New Password</h1>
            <p className="text-slate-400 text-xs mt-1">Enter your new security credentials</p>
          </div>
        </div>

        {feedback.msg && (
          <div className={`p-4 rounded-2xl flex items-center gap-3 text-xs border ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            {feedback.type === 'success' ? <CheckCircle className="h-4.5 w-4.5 shrink-0" /> : <AlertCircle className="h-4.5 w-4.5 shrink-0" />}
            <p className="font-medium">{feedback.msg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">New Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="Min 6 characters"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Lock className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Confirm Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="Confirm new password"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <Lock className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2 text-xs"
          >
            {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div> : 'Update Password'}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-800/80 text-center">
          <Link to="/login" className="text-xs font-bold text-brand-400 hover:underline">Back to Login</Link>
        </div>

      </div>
    </div>
  );
};

export default ResetPassword;
