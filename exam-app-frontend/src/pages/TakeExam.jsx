import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { attemptApi } from '../api/attemptApi';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Send,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  EyeOff,
} from 'lucide-react';
import { toast } from 'sonner';

function TakeExam() {
  const { attemptId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const attempt = location.state;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const hasSubmittedRef = useRef(false);
  const answersRef = useRef(answers);
  useEffect(() => { answersRef.current = answers; }, [answers]);

  const questions = attempt?.questions || [];
  const currentQuestion = questions[currentIndex];

  const buildPayload = (answersObj) =>
    Object.entries(answersObj).map(([questionId, selectedOption]) => ({
      questionId: Number(questionId),
      selectedOption,
    }));

  const doSubmit = useCallback(async (isAuto = false) => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;
    setSubmitting(true);

    const payload = buildPayload(answersRef.current);
    try {
      if (isAuto) {
        toast.info('Time expired or blur event detected. Exam auto-submitted!');
      } else {
        toast.success('Exam submitted successfully!');
      }
      const res = await attemptApi.submitAttempt(attemptId, payload);
      navigate(`/result/${attemptId}`, { state: res.data });
    } catch (err) {
      hasSubmittedRef.current = false;
      setSubmitting(false);
      setShowConfirmModal(false);
      toast.error(typeof err.response?.data === 'string' ? err.response.data : 'Submission failed');
    }
  }, [attemptId, navigate]);

  // Window/tab blur proctoring detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !hasSubmittedRef.current) {
        toast.warning('Tab switch detected! Auto-submitting exam for integrity.');
        doSubmit(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [doSubmit]);

  // Warn before browser reload or close
  useEffect(() => {
    const warnBeforeUnload = (e) => {
      if (hasSubmittedRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, []);

  // Server-authoritative timer countdown tick
  useEffect(() => {
    if (!attempt?.endTime) return;
    const endTime = new Date(attempt.endTime).getTime();
    const tick = () => {
      const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0 && !hasSubmittedRef.current) {
        doSubmit(true);
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [attempt?.endTime, doSubmit]);

  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!attempt) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4 text-slate-100">
        <div className="glass-card p-8 rounded-3xl border border-slate-800 text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Active Attempt Session</h3>
          <p className="text-sm text-slate-400 mb-6">
            Please select and launch an exam paper from your student dashboard.
          </p>
          <button
            onClick={() => navigate('/student')}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const selectOption = (optionKey) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionKey }));
  };

  const toggleFlag = (qId) => {
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const isLowTime = timeLeft <= 60;

  const options = [
    { key: 'A', text: currentQuestion.optionA },
    { key: 'B', text: currentQuestion.optionB },
    { key: 'C', text: currentQuestion.optionC },
    { key: 'D', text: currentQuestion.optionD },
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 pb-16 flex flex-col">
      {/* Exam Header Bar */}
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              EX
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white max-w-xs sm:max-w-md truncate">
                {attempt.examTitle}
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">Attempt #{attemptId}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-mono font-bold transition-all ${
                isLowTime
                  ? 'bg-red-500/20 border-red-500/40 text-red-400 timer-warning'
                  : 'bg-slate-900 border-slate-700 text-indigo-400'
              }`}
            >
              <Clock className={`w-4 h-4 ${isLowTime ? 'animate-bounce text-red-400' : ''}`} />
              <span>{formatTime(timeLeft)}</span>
            </div>

            <button
              onClick={() => setShowConfirmModal(true)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/25 flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Submit Test</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Question Panel */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                {flagged[currentQuestion.id] && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-flex items-center gap-1">
                    <Bookmark className="w-3 h-3 fill-amber-400" /> Flagged
                  </span>
                )}
              </div>

              <button
                onClick={() => toggleFlag(currentQuestion.id)}
                className={`p-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  flagged[currentQuestion.id]
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-700'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${flagged[currentQuestion.id] ? 'fill-amber-400' : ''}`} />
                <span className="hidden sm:inline">
                  {flagged[currentQuestion.id] ? 'Flagged' : 'Flag for Review'}
                </span>
              </button>
            </div>

            {/* Question Text */}
            <h3 className="text-lg sm:text-xl font-semibold text-slate-100 leading-relaxed mb-6">
              {currentQuestion.questionText}
            </h3>

            {/* MCQ Options */}
            <div className="space-y-3">
              {options.map((opt) => {
                const isSelected = answers[currentQuestion.id] === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => selectOption(opt.key)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start gap-4 cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600/15 border-indigo-500 text-white shadow-lg shadow-indigo-950/40 ring-1 ring-indigo-500'
                        : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800/60 hover:border-slate-700'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {opt.key}
                    </div>
                    <span className="text-sm leading-relaxed pt-0.5">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-800">
              <button
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => i - 1)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 border border-slate-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition-all flex items-center gap-2 cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/25 transition-all flex items-center gap-2 cursor-pointer"
                >
                  Review & Submit <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar / Question Navigator */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-800">
            <h4 className="text-base font-bold text-slate-100 mb-4 flex items-center justify-between">
              <span>Question Palette</span>
              <span className="text-xs font-mono text-slate-400">
                {answeredCount}/{questions.length} Answered
              </span>
            </h4>

            {/* Palette Grid */}
            <div className="grid grid-cols-5 gap-2.5 mb-6">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = answers[q.id] !== undefined;
                const isFlagged = flagged[q.id];

                let btnStyle = 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700';

                if (isCurrent) {
                  btnStyle = 'bg-indigo-600 border-indigo-400 text-white ring-2 ring-indigo-400/50 font-extrabold';
                } else if (isFlagged) {
                  btnStyle = 'bg-amber-500/20 border-amber-500/50 text-amber-400 font-bold';
                } else if (isAnswered) {
                  btnStyle = 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 font-bold';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-xl border text-xs font-mono transition-all flex items-center justify-center relative cursor-pointer ${btnStyle}`}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full border border-slate-900"></span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="pt-4 border-t border-slate-800 space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-indigo-600 inline-block"></span>
                <span>Current Question</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/40 inline-block"></span>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-500/20 border border-amber-500/50 inline-block"></span>
                <span>Flagged for Review</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-900 border border-slate-800 inline-block"></span>
                <span>Unanswered</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* CONFIRMATION SUBMISSION DIALOG */}
      <ConfirmDialog
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={() => doSubmit(false)}
        title="Submit Examination Paper?"
        message={`You have answered ${answeredCount} out of ${questions.length} questions. You have ${unansweredCount} unanswered questions and ${flaggedCount} flagged questions. Are you sure you want to finish and submit?`}
        confirmText="Finalize & Submit"
        isDanger={false}
        isLoading={submitting}
      />
    </div>
  );
}

export default TakeExam;