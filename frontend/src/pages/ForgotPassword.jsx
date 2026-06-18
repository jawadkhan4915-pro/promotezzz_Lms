import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { GraduationCap, Mail, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', msg: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback({ type: '', msg: '' });

    try {
      const res = await api.post('/auth/forgotpassword', { email });
      setFeedback({ type: 'success', msg: 'Password reset link sent! Check your email.' });
    } catch (err) {
      setFeedback({ type: 'error', msg: err.response?.data?.message || 'Failed to send recovery email.' });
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
            <h1 className="text-xl font-black text-white tracking-tight">Recover Password</h1>
            <p className="text-slate-400 text-xs mt-1">We will email you a recovery link</p>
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
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Institutional Email</label>
            <div className="relative">
              <input
                type="email"
                placeholder="e.g. yourname@selms.edu"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2 text-xs"
          >
            {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div> : 'Send Reset Link'}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-800/80 text-center">
          <Link to="/login" className="inline-flex items-center gap-2 text-xs font-bold text-brand-400 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;
