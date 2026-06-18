import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, clearError } from '../store/slices/authSlice';
import { GraduationCap, Mail, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    studentId: '',
    semester: '1',
    designation: '',
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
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

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(register(formData));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 relative overflow-hidden font-sans">
      
      {/* Decorative gradient backgrounds */}
      <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-brand-500/10 blur-[120px]"></div>
      <div className="absolute bottom-[-20%] right-[-10%] h-[600px] w-[600px] rounded-full bg-emerald-500/5 blur-[120px]"></div>

      <div className="w-full max-w-lg bg-dark-900/60 border border-slate-800/80 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl relative z-10 space-y-6">
        
        {/* Portal Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex bg-brand-500 text-white p-3 rounded-2xl shadow-lg shadow-brand-500/35">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">Create Academic Account</h1>
            <p className="text-slate-400 text-xs">Register your credentials for SE-LMS access</p>
          </div>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-2xl flex items-center gap-3 text-xs animate-shake">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
                <User className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  placeholder="e.g. john@selms.edu"
                  className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                <Mail className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Password</label>
              <div className="relative">
                <input
                  type="password"
                  name="password"
                  placeholder="Min 6 characters"
                  className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
                <Lock className="h-4 w-4 text-slate-500 absolute left-3.5 top-3" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Academic Role</label>
              <select
                name="role"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-brand-500 transition-colors h-[38px]"
                value={formData.role}
                onChange={handleInputChange}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="hod">HOD</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            {formData.role === 'student' && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Student ID</label>
                  <input
                    type="text"
                    name="studentId"
                    placeholder="e.g. SE-2023-089"
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Semester</label>
                  <select
                    name="semester"
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-brand-500 transition-colors h-[38px]"
                    value={formData.semester}
                    onChange={handleInputChange}
                  >
                    {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {(formData.role === 'teacher' || formData.role === 'hod') && (
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Faculty Designation</label>
                <input
                  type="text"
                  name="designation"
                  placeholder="e.g. Associate Professor"
                  className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-brand-500 transition-colors"
                  value={formData.designation}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2 group text-xs mt-2"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                Register Account <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-800/80 text-center">
          <p className="text-xs text-slate-400">
            Already have an account? <Link to="/login" className="font-bold text-brand-400 hover:underline">Sign In</Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Register;
