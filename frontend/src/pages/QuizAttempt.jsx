import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Clock, HelpCircle, CheckCircle2, XCircle, ChevronLeft, ChevronRight, Award, AlertTriangle } from 'lucide-react';

const QuizAttempt = () => {
  const { courseId, quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [isAttempted, setIsAttempted] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [quizStarted, setQuizStarted] = useState(false);
  
  // Timer & Answers
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: selectedOptionIndex }
  const timerRef = useRef(null);

  // Result Evaluation (returned after POST submission)
  const [evaluation, setEvaluation] = useState(null);
  const [postSubmitResult, setPostSubmitResult] = useState(null);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/quizzes/${quizId}`);
      setQuiz(res.data.quiz);
      setQuestions(res.data.questions);
      setIsAttempted(res.data.isAttempted);
      setQuizResult(res.data.quizResult);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  // Timer Effect
  useEffect(() => {
    if (quizStarted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleQuizAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizStarted, timeLeft]);

  const handleStartQuiz = () => {
    if (questions.length === 0) {
      alert('This quiz does not have any questions yet.');
      return;
    }
    setAnswers({});
    setTimeLeft(quiz.durationMinutes * 60);
    setQuizStarted(true);
  };

  const handleSelectOption = (questionId, optionIdx) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleQuizAutoSubmit = () => {
    alert('Time has expired! Your answers are being submitted automatically.');
    submitAnswers(true);
  };

  const handleManualSubmit = () => {
    const answeredCount = Object.keys(answers).length;
    const unansweredCount = questions.length - answeredCount;
    
    let msg = 'Are you sure you want to submit your quiz?';
    if (unansweredCount > 0) {
      msg = `You have ${unansweredCount} unanswered questions. Are you sure you want to submit?`;
    }

    if (window.confirm(msg)) {
      submitAnswers(false);
    }
  };

  const submitAnswers = async (auto = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setLoading(true);

    const payload = {
      answers: questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex: answers[q._id] !== undefined ? answers[q._id] : -1,
      })),
    };

    try {
      const res = await api.post(`/quizzes/${quizId}/submit`, payload);
      setPostSubmitResult(res.data.quizResult);
      setEvaluation(res.data.evaluation);
      setIsAttempted(true);
      setQuizStarted(false);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to submit quiz.');
    } finally {
      setLoading(false);
    }
  };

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

  // ─── STATE 1: ALREADY ATTEMPTED RESULTS DISPLAY ─────────────────────────────
  if (isAttempted) {
    const finalResult = postSubmitResult || quizResult;
    const finalPassed = finalResult?.passed;
    const finalScore = finalResult?.score;
    const totalQuestions = finalResult?.totalQuestions || questions.length;

    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <button
          onClick={() => navigate(`/courses/${courseId}`)}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-brand-500 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Course details
        </button>

        {/* Results Banner */}
        <div className={`glass-panel p-8 text-center space-y-4 relative overflow-hidden bg-gradient-to-br ${
          finalPassed ? 'from-emerald-500/10 to-emerald-700/5' : 'from-red-500/10 to-red-700/5'
        }`}>
          <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center bg-white dark:bg-dark-900 shadow-md">
            <Award className={`h-8 w-8 ${finalPassed ? 'text-emerald-500' : 'text-red-500'}`} />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quiz Attempt Report</span>
            <h1 className="text-2xl font-black mt-1">{quiz.title}</h1>
            <p className="text-xs text-slate-400 mt-0.5">Attempt logged on SE-LMS Engine</p>
          </div>

          <div className="flex gap-10 justify-center items-center pt-4">
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-400">Score Achieved</span>
              <p className="text-3xl font-black mt-1">{finalScore} <span className="text-sm font-semibold text-slate-400">/ {totalQuestions}</span></p>
            </div>
            <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-400">Passing Grade</span>
              <p className="text-xl font-bold mt-1 text-slate-600 dark:text-slate-300">{quiz.passingMarks} Marks</p>
            </div>
            <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800"></div>
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-400">Status</span>
              <p className={`text-xl font-black mt-1 uppercase ${finalPassed ? 'text-emerald-500' : 'text-red-500'}`}>
                {finalPassed ? 'PASSED' : 'FAILED'}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Correction (revealed after quiz is completed) */}
        {evaluation && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Correction Sheets</h2>
            <div className="space-y-4">
              {evaluation.map((item, idx) => (
                <div
                  key={item.questionId}
                  className={`p-5 rounded-2xl border ${
                    item.isCorrect 
                      ? 'border-emerald-200/50 bg-emerald-500/5' 
                      : 'border-red-200/50 bg-red-500/5'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-extrabold text-sm text-slate-400 mt-0.5">Q{idx + 1}.</span>
                    <div className="space-y-3 flex-1">
                      <p className="font-bold text-sm text-slate-800 dark:text-slate-100">{item.text}</p>
                      
                      {/* Options listing */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {questions[idx]?.options.map((opt, optIdx) => {
                          const isSelected = item.selectedOptionIndex === optIdx;
                          const isCorrectOpt = item.correctAnswerIndex === optIdx;

                          let bgClass = 'bg-slate-50 dark:bg-dark-950 border-slate-100 dark:border-slate-850';
                          let icon = null;

                          if (isCorrectOpt) {
                            bgClass = 'bg-emerald-500/10 border-emerald-500/35 text-emerald-600 dark:text-emerald-400';
                            icon = <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />;
                          } else if (isSelected && !isCorrectOpt) {
                            bgClass = 'bg-red-500/10 border-red-500/35 text-red-600 dark:text-red-400';
                            icon = <XCircle className="h-4 w-4 text-red-500 shrink-0" />;
                          }

                          return (
                            <div
                              key={optIdx}
                              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 ${bgClass}`}
                            >
                              <span>{opt}</span>
                              {icon}
                            </div>
                          );
                        })}
                      </div>

                      {/* Not answered fallback info */}
                      {item.selectedOptionIndex === -1 && (
                        <p className="text-[10px] font-bold text-red-500 bg-red-50 dark:bg-red-950/20 px-2.5 py-1.5 rounded-lg w-fit">
                          Question not attempted (Timeout or skipped)
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── STATE 2: ATTEMPTING ACTIVE INTERACTIVE TEST ──────────────────────────
  if (quizStarted) {
    const currentQuestion = questions[currentIdx];
    const isAnswered = answers[currentQuestion._id] !== undefined;

    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Timing HUD header */}
        <div className="glass-panel p-4 flex justify-between items-center sticky top-20 z-20">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Attempting Quiz</span>
            <h1 className="text-base font-bold leading-none mt-1">{quiz.title}</h1>
          </div>
          
          <div className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-950/25 border border-red-200/50 rounded-xl text-red-600 dark:text-red-400 font-black text-sm">
            <Clock className="h-4 w-4 animate-pulse" />
            <span>{formatTime(timeLeft)}</span>
          </div>
        </div>

        {/* Content splits */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Question board panel */}
          <div className="glass-panel p-6 lg:col-span-3 space-y-6 flex flex-col justify-between min-h-[400px]">
            <div className="space-y-6">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                <span>Question {currentIdx + 1} of {questions.length}</span>
                <span>1 Mark</span>
              </div>

              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-snug">
                {currentQuestion.text}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((opt, optIdx) => {
                  const isSelected = answers[currentQuestion._id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectOption(currentQuestion._id, optIdx)}
                      className={`w-full text-left p-4 rounded-xl border text-xs font-semibold flex items-center gap-4 transition-all duration-150 ${
                        isSelected 
                          ? 'border-brand-500 bg-brand-500/5 text-brand-600 dark:text-brand-400' 
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-dark-900/10 hover:bg-slate-50 dark:hover:bg-dark-900/50'
                      }`}
                    >
                      <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-350 dark:border-slate-700'
                      }`}>
                        {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                      </div>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-between items-center pt-6 border-t border-slate-150 dark:border-slate-800 mt-6">
              <button
                onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
                disabled={currentIdx === 0}
                className="btn-secondary text-xs px-4 py-2 flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>

              {currentIdx === questions.length - 1 ? (
                <button
                  onClick={handleManualSubmit}
                  className="btn-primary text-xs px-6 py-2"
                >
                  Finish Attempt
                </button>
              ) : (
                <button
                  onClick={() => setCurrentIdx((p) => Math.min(questions.length - 1, p + 1))}
                  className="btn-secondary text-xs px-4 py-2 flex items-center gap-1"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Question indexes sidebar */}
          <div className="glass-panel p-6 h-fit space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">Sheet Navigator</h3>
            <div className="grid grid-cols-4 gap-2">
              {questions.map((q, idx) => {
                const isSelected = currentIdx === idx;
                const isAnsweredQ = answers[q._id] !== undefined;

                let btnClass = 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800';
                if (isAnsweredQ) btnClass = 'bg-brand-500 text-white border-brand-500 hover:bg-brand-600';
                if (isSelected) btnClass = 'ring-2 ring-brand-500 border-transparent text-brand-500 font-bold';

                return (
                  <button
                    key={q._id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 w-9 rounded-xl text-xs font-bold border transition-all flex items-center justify-center ${btnClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-150 dark:border-slate-800 text-[10px] space-y-2 text-slate-400 font-medium">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-md bg-brand-500"></div>
                <span>Attempted</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-md border border-slate-200 dark:border-slate-800"></div>
                <span>Unanswered</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // ─── STATE 3: PRE-QUIZ INFORMATION / DESCRIPTION COVER SCREEN ─────────────
  return (
    <div className="space-y-6 max-w-xl mx-auto mt-10">
      <button
        onClick={() => navigate(`/courses/${courseId}`)}
        className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-brand-500 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Course details
      </button>

      <div className="glass-panel p-8 space-y-6 text-center">
        <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center bg-brand-50 dark:bg-brand-950/20 text-brand-500">
          <HelpCircle className="h-8 w-8 animate-bounce" />
        </div>

        <div>
          <span className="text-[10px] font-bold text-brand-500 uppercase tracking-wider">Exam Entry Room</span>
          <h1 className="text-2xl font-black mt-1 leading-snug">{quiz.title}</h1>
          <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto">
            Please make sure you have a stable network connection. Once started, the timer cannot be paused.
          </p>
        </div>

        {/* Quiz stats details */}
        <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <p className="font-bold text-slate-400">Duration</p>
            <p className="text-base font-black mt-0.5 text-slate-700 dark:text-slate-200">{quiz.durationMinutes} Mins</p>
          </div>
          <div>
            <p className="font-bold text-slate-400">Questions</p>
            <p className="text-base font-black mt-0.5 text-slate-700 dark:text-slate-200">{questions.length} MCQs</p>
          </div>
          <div>
            <p className="font-bold text-slate-400">Passing Limit</p>
            <p className="text-base font-black mt-0.5 text-slate-700 dark:text-slate-200">{quiz.passingMarks} Points</p>
          </div>
        </div>

        <button
          onClick={handleStartQuiz}
          className="btn-primary w-full py-3 font-bold"
        >
          Initialize Quiz Attempt
        </button>
      </div>
    </div>
  );
};

export default QuizAttempt;
