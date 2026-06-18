import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Search, Filter, HelpCircle, CheckCircle, XCircle, Award, AlertTriangle, TrendingUp } from 'lucide-react';

const QuizResults = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'passed', 'failed'

  const fetchData = async () => {
    try {
      setLoading(true);
      const quizRes = await api.get(`/quizzes/${quizId}`);
      setQuiz(quizRes.data.quiz);

      const resultsRes = await api.get(`/quizzes/${quizId}/results`);
      setResults(resultsRes.data.results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [quizId]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="glass-panel p-8 text-center space-y-4 max-w-md mx-auto mt-10">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold">Quiz Not Found</h2>
        <button onClick={() => navigate(-1)} className="btn-primary inline-block py-2">Go Back</button>
      </div>
    );
  }

  // Calculate stats
  const totalAttempts = results.length;
  const passedCount = results.filter((r) => r.passed).length;
  const passRate = totalAttempts > 0 ? ((passedCount / totalAttempts) * 100).toFixed(0) : 0;
  
  const averageScore = totalAttempts > 0 
    ? (results.reduce((acc, val) => acc + val.score, 0) / totalAttempts).toFixed(1)
    : 'N/A';

  // Filtered results
  const filteredResults = results.filter((res) => {
    const nameMatch = res.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
                      res.student?.studentId?.toLowerCase().includes(search.toLowerCase());
    
    if (filterStatus === 'all') return nameMatch;
    if (filterStatus === 'passed') return nameMatch && res.passed;
    if (filterStatus === 'failed') return nameMatch && !res.passed;
    return nameMatch;
  });

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate(`/courses/${quiz.course?._id || quiz.course}`)}
        className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-brand-500 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Course details
      </button>

      {/* Header and Summary stats */}
      <div className="glass-panel p-6 bg-gradient-to-r from-brand-500/5 to-brand-600/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wider">
            {quiz.course?.code} | MCQ Quiz Results
          </span>
          <h1 className="text-2xl font-black mt-0.5">{quiz.title}</h1>
          <p className="text-xs text-slate-400 mt-1">
            Passing Marks: <span className="font-bold text-slate-600 dark:text-slate-200">{quiz.passingMarks}</span> | Time limit: <span className="font-bold text-slate-600 dark:text-slate-200">{quiz.durationMinutes} Minutes</span>
          </p>
        </div>

        {/* Aggregate metrics */}
        <div className="flex gap-6 items-center shrink-0">
          <div className="text-center">
            <span className="block text-[10px] font-bold uppercase text-slate-400">Total Attempts</span>
            <span className="text-lg font-black">{totalAttempts}</span>
          </div>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
          <div className="text-center">
            <span className="block text-[10px] font-bold uppercase text-brand-500">Average Score</span>
            <span className="text-lg font-black text-brand-500">{averageScore}</span>
          </div>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
          <div className="text-center">
            <span className="block text-[10px] font-bold uppercase text-emerald-500">Pass Rate</span>
            <span className="text-lg font-black text-emerald-500">{passRate}%</span>
          </div>
        </div>
      </div>

      {/* Search & Filter tools */}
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
            <option value="all">All Results</option>
            <option value="passed">Passed Students</option>
            <option value="failed">Failed Students</option>
          </select>
        </div>
      </div>

      {/* Results analytical table */}
      <div className="glass-panel overflow-hidden">
        {filteredResults.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-dark-900/30 border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase text-slate-400">
                  <th className="py-4 px-6">Student details</th>
                  <th className="py-4 px-4">Attempt Timestamp</th>
                  <th className="py-4 px-4 text-center">Score</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((res) => (
                  <tr key={res._id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/20 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-bold text-slate-800 dark:text-slate-100 leading-snug">{res.student?.name}</p>
                      <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wider">{res.student?.studentId || 'N/A'}</span>
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-500">
                      {new Date(res.attemptedAt).toLocaleString()}
                    </td>

                    <td className="py-4 px-4 text-center text-xs font-black">
                      {res.score} Marks
                    </td>

                    <td className="py-4 px-6 text-right">
                      {res.passed ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                          <CheckCircle className="h-3.5 w-3.5" /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400">
                          <XCircle className="h-3.5 w-3.5" /> Failed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 flex flex-col items-center justify-center gap-2">
            <TrendingUp className="h-10 w-10 text-slate-300" />
            <p className="text-sm">No results match search criteria</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default QuizResults;
