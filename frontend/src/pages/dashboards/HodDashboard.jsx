import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Users, BookOpen, GraduationCap, FileText, CheckCircle } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const HodDashboard = () => {
  const [metrics, setMetrics] = useState({ totalStudents: 0, totalTeachers: 0, totalCourses: 0, totalEnrollments: 0 });
  const [categoryCounts, setCategoryCounts] = useState({});
  const [attendanceStats, setAttendanceStats] = useState([]);
  const [gradeRanges, setGradeRanges] = useState({});
  const [teacherPerformance, setTeacherPerformance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHodReport = async () => {
      try {
        setLoading(true);
        const res = await api.get('/reports/hod');
        setMetrics(res.data.metrics);
        setCategoryCounts(res.data.categoryCounts);
        setAttendanceStats(res.data.attendanceStats);
        setGradeRanges(res.data.gradeRanges);
        setTeacherPerformance(res.data.teacherPerformance);
      } catch (err) {
        console.error('Failed to load HOD dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHodReport();
  }, []);

  // 1. Category Chart (Doughnut)
  const categoryChartData = {
    labels: Object.keys(categoryCounts),
    datasets: [
      {
        data: Object.values(categoryCounts),
        backgroundColor: [
          'rgba(59, 102, 245, 0.75)', // brand 500
          'rgba(16, 185, 129, 0.75)', // emerald 500
          'rgba(139, 92, 246, 0.75)', // purple 500
          'rgba(245, 158, 11, 0.75)', // amber 500
        ],
        borderWidth: 1,
      },
    ],
  };

  // 2. Attendance Chart (Bar)
  const attendanceChartData = {
    labels: attendanceStats.map((c) => c.code),
    datasets: [
      {
        label: 'Attendance %',
        data: attendanceStats.map((c) => c.attendancePercentage),
        backgroundColor: 'rgba(16, 185, 129, 0.75)', // emerald 500
        borderRadius: 8,
      },
    ],
  };

  // 3. Grade Distribution Chart (Bar)
  const gradeChartData = {
    labels: Object.keys(gradeRanges),
    datasets: [
      {
        label: 'Number of Students',
        data: Object.values(gradeRanges),
        backgroundColor: 'rgba(139, 92, 246, 0.75)', // purple 500
        borderRadius: 8,
      },
    ],
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HOD Intro Banner */}
      <div className="glass-panel p-8 relative overflow-hidden bg-gradient-to-r from-brand-500/10 to-brand-700/5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">HOD Management Suite</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Audit department analytics, check teacher workloads, review attendance averages, and generate grading reports.</p>
        </div>
      </div>

      {/* Metrics widgets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-brand-100 dark:bg-brand-950/30 text-brand-500 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Dept Students</p>
            <p className="text-2xl font-bold">{metrics.totalStudents}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-500 rounded-xl">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Faculty Members</p>
            <p className="text-2xl font-bold">{metrics.totalTeachers}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-purple-100 dark:bg-purple-950/30 text-purple-500 rounded-xl">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Lectures Offered</p>
            <p className="text-2xl font-bold">{metrics.totalCourses}</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-5 hover-scale">
          <div className="p-3 bg-amber-100 dark:bg-amber-950/30 text-amber-500 rounded-xl">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Active Registrations</p>
            <p className="text-2xl font-bold">{metrics.totalEnrollments}</p>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Category distribution */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold">Curriculum Categories</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Split of SE, AI, Core CS courses.</p>
          </div>
          <div className="h-56 relative flex items-center justify-center">
            {Object.keys(categoryCounts).length > 0 ? (
              <Doughnut
                data={categoryChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10 } } } },
                }}
              />
            ) : (
              <div className="text-slate-400 text-sm">No course categorizations seeded</div>
            )}
          </div>
        </div>

        {/* Attendance overview */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold">Class Attendance Ratios</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Course-wise average present rates.</p>
          </div>
          <div className="h-56 relative">
            {attendanceStats.length > 0 ? (
              <Bar
                data={attendanceChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { min: 0, max: 100 } },
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">No attendance records found</div>
            )}
          </div>
        </div>

        {/* Grade spreads */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold">Student Grade Distributions</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Total score metrics from assignments.</p>
          </div>
          <div className="h-56 relative">
            {Object.keys(gradeRanges).length > 0 ? (
              <Bar
                data={gradeChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">No student grading reports recorded</div>
            )}
          </div>
        </div>

      </div>

      {/* Teacher performance evaluation table */}
      <div className="glass-panel p-6">
        <h2 className="text-lg font-bold mb-2">Faculty Performance Overview</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Course load allocation, assignment setups, and quiz markers.</p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase text-slate-400">
                <th className="py-3 px-4">Lecturer Details</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4 text-center">Lectures Assigned</th>
                <th className="py-3 px-4 text-center">Assignments Posted</th>
                <th className="py-3 px-4 text-center">Quizzes Issued</th>
              </tr>
            </thead>
            <tbody>
              {teacherPerformance.map((t, idx) => (
                <tr key={idx} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-dark-900/30 transition-colors">
                  <td className="py-4 px-4 font-semibold text-slate-800 dark:text-slate-100">{t.name}</td>
                  <td className="py-4 px-4 text-xs text-slate-500">{t.designation}</td>
                  <td className="py-4 px-4 text-center font-bold text-slate-700 dark:text-slate-200">{t.coursesCount}</td>
                  <td className="py-4 px-4 text-center font-bold text-slate-700 dark:text-slate-200">{t.assignmentsCount}</td>
                  <td className="py-4 px-4 text-center font-bold text-slate-700 dark:text-slate-200">{t.quizzesCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HodDashboard;
