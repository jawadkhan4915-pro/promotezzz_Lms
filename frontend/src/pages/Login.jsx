import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login, clearError } from '../store/slices/authSlice';
import { GraduationCap, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Clear previous auth error logs on mount
    dispatch(clearError());

    if (isAuthenticated && user) {
      redirectUser(user.role);
    }
  }, [isAuthenticated, user, dispatch]);

  const redirectUser = (role) => {
    if (role === 'student') navigate('/dashboard/student');
    else if (role === 'teacher') navigate('/dashboard/teacher');
    else if (role === 'admin') navigate('/dashboard/admin');
    else if (role === 'hod') navigate('/dashboard/hod');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    dispatch(login({ email, password }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 relative overflow-hidden font-sans">
      
      {/* Decorative gradient backgrounds */}
      <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-brand-500/10 blur-[120px]"></div>
      <div className="absolute bottom-[-20%] right-[-10%] h-[600px] w-[600px] rounded-full bg-emerald-500/5 blur-[120px]"></div>

      <div className="w-full max-w-md bg-dark-900/60 border border-slate-800/80 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl relative z-10 space-y-8">
        
        {/* Portal Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex bg-brand-500 text-white p-3.5 rounded-2xl shadow-lg shadow-brand-500/35">
            <GraduationCap className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">University SE-LMS</h1>
            <p className="text-slate-400 text-sm mt-1">Sign in to access your academic console</p>
          </div>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-center gap-3 text-sm animate-shake">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Login Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Institutional Email</label>
            <div className="relative">
              <input
                type="email"
                placeholder="e.g. student@selms.edu"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail className="h-5 w-5 text-slate-500 absolute left-4 top-4" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Password</label>
              <Link to="/forgotpassword" className="text-xs font-bold text-brand-400 hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <input
                type="password"
                placeholder="Enter password"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Lock className="h-5 w-5 text-slate-500 absolute left-4 top-4" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 group text-sm"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                Sign In <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Ticker Info */}
        <div className="pt-4 border-t border-slate-800/80 text-center">
          <p className="text-xs text-slate-400">
            Don't have an account? <Link to="/register" className="font-bold text-brand-400 hover:underline">Register here</Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
