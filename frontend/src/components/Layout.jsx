import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import {
  LayoutDashboard,
  BookOpen,
  FolderLock,
  FileSpreadsheet,
  FileCheck,
  Megaphone,
  GraduationCap,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Library,
  PieChart,
} from 'lucide-react';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check if dark theme was saved
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.body.classList.add('dark-theme');
    }
  }, []);

  const toggleTheme = () => {
    if (darkMode) {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    }
    setDarkMode(!darkMode);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const menuItems = {
    student: [
      { name: 'Dashboard', path: '/dashboard/student', icon: LayoutDashboard },
      { name: 'My Courses', path: '/courses', icon: BookOpen },
      { name: 'Resource Library', path: '/resources', icon: Library },
      { name: 'Notice Board', path: '/notices', icon: Megaphone },
      { name: 'Profile', path: '/profile', icon: Settings },
    ],
    teacher: [
      { name: 'Dashboard', path: '/dashboard/teacher', icon: LayoutDashboard },
      { name: 'My Courses', path: '/courses', icon: BookOpen },
      { name: 'Notice Board', path: '/notices', icon: Megaphone },
      { name: 'Resource Library', path: '/resources', icon: Library },
      { name: 'Profile', path: '/profile', icon: Settings },
    ],
    admin: [
      { name: 'Dashboard', path: '/dashboard/admin', icon: LayoutDashboard },
      { name: 'Manage Users', path: '/admin/users', icon: Users },
      { name: 'Manage Courses', path: '/admin/courses', icon: GraduationCap },
      { name: 'Notice Board', path: '/notices', icon: Megaphone },
      { name: 'Resource Library', path: '/resources', icon: Library },
      { name: 'Profile', path: '/profile', icon: Settings },
    ],
    hod: [
      { name: 'Dashboard', path: '/dashboard/hod', icon: LayoutDashboard },
      { name: 'Course Catalog', path: '/courses', icon: BookOpen },
      { name: 'Department Users', path: '/admin/users', icon: Users },
      { name: 'Notice Board', path: '/notices', icon: Megaphone },
      { name: 'Resource Library', path: '/resources', icon: Library },
      { name: 'Profile', path: '/profile', icon: Settings },
    ],
  };

  const currentMenu = menuItems[user?.role] || [];

  return (
    <div className={`min-h-screen flex transition-colors duration-200 ${darkMode ? 'dark-theme bg-dark-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Sidebar Panel */}
      <aside className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-dark-900/70 backdrop-blur-xl transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Sidebar Header Logo */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-brand-500 text-white p-2 rounded-xl">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-tight tracking-tight text-slate-800 dark:text-white">SE-LMS</h1>
              <span className="text-xs text-brand-500 font-semibold tracking-wider uppercase">AI Department</span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
          {currentMenu.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all duration-200 group ${isActive ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'}`}
              >
                <IconComponent className={`h-5 w-5 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-brand-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Details */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-4 px-4 py-3 text-red-600 dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all duration-200"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        
        {/* Navigation Topbar */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-dark-900/70 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white">
              <Menu className="h-6 w-6" />
            </button>
            <span className="font-semibold text-slate-700 dark:text-slate-200 hidden sm:inline-block">Academic Session 2026</span>
          </div>

          <div className="flex items-center gap-6">
            
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Profile Summary */}
            <div className="flex items-center gap-3">
              <div className="hidden text-right md:block">
                <p className="font-semibold text-sm text-slate-800 dark:text-white leading-tight">{user?.name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">{user?.role}</p>
              </div>
              <div className="h-9 w-9 rounded-full bg-brand-100 dark:bg-brand-950 border border-brand-200 dark:border-brand-800 flex items-center justify-center font-bold text-brand-600 dark:text-brand-400">
                {user?.name ? user.name.charAt(0) : 'U'}
              </div>
            </div>

          </div>
        </header>

        {/* Main Routed Page Container */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
