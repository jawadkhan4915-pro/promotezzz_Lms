import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

const Unauthorized = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const goBack = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role === 'student') navigate('/dashboard/student');
    else if (user.role === 'teacher') navigate('/dashboard/teacher');
    else if (user.role === 'admin') navigate('/dashboard/admin');
    else if (user.role === 'hod') navigate('/dashboard/hod');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6 relative overflow-hidden font-sans">
      <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-red-500/10 blur-[120px]"></div>

      <div className="w-full max-w-md bg-dark-900/60 border border-slate-800/80 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl relative z-10 text-center space-y-6">
        
        <div className="inline-flex bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl">
          <ShieldAlert className="h-10 w-10 animate-pulse" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-white tracking-tight">Access Denied</h1>
          <p className="text-slate-400 text-sm">
            Your academic role (<span className="text-brand-400 font-bold uppercase">{user?.role || 'Guest'}</span>) is not authorized to inspect this curriculum section.
          </p>
        </div>

        <button
          onClick={goBack}
          className="btn-primary w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 text-xs"
        >
          <ArrowLeft className="h-4 w-4" /> Return to Dashboard
        </button>

      </div>
    </div>
  );
};

export default Unauthorized;
