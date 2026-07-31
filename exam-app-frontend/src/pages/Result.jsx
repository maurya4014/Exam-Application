import { useLocation, useNavigate, useParams } from 'react';
import { useAuth } from '../context/AuthContext';
import { Award, CheckCircle2, XCircle, ArrowLeft, Trophy, BarChart3 } from 'lucide-react';

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { attemptId } = useParams();
  const { role } = useAuth();
  const result = location.state;

  if (!result) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4 text-slate-100">
        <div className="glass-card p-8 rounded-3xl border border-slate-800 text-center max-w-md">
          <p className="text-slate-400 mb-6">No result data available for attempt #{attemptId}.</p>
          <button
            onClick={() => navigate(role === 'ADMIN' ? '/admin' : '/student')}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { score = 0, totalMarks = 0, status } = result;
  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
  const passed = percentage >= 40;

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Ambient background glow */}
      <div
        className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
          passed ? 'bg-emerald-600/15' : 'bg-red-600/15'
        }`}
      ></div>

      <div className="w-full max-w-md glass-card p-8 rounded-3xl border border-slate-800 shadow-2xl relative text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-mono mb-6">
          <Trophy className="w-3.5 h-3.5 text-amber-400" /> Attempt #{attemptId} Scorecard
        </div>

        <h2 className="text-2xl font-bold text-white mb-1">Assessment Evaluation</h2>
        <p className="text-xs text-slate-400 mb-8">Official graded results from exam server</p>

        {/* Circular Progress Gauge */}
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center mb-8">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
            <circle
              cx="80"
              cy="80"
              r={radius}
              className="stroke-slate-800"
              strokeWidth="12"
              fill="transparent"
            />
            <circle
              cx="80"
              cy="80"
              r={radius}
              className={`transition-all duration-1000 ease-out ${
                passed ? 'stroke-emerald-400' : 'stroke-red-400'
              }`}
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold text-white tracking-tight">{percentage}%</span>
            <span
              className={`mt-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                passed
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-red-500/10 text-red-400 border border-red-500/20'
              }`}
            >
              {passed ? 'PASSED' : 'FAILED'}
            </span>
          </div>
        </div>

        {/* Breakdown Metric Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Your Score</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{score}</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Maximum Marks</p>
            <p className="text-2xl font-bold text-slate-200 mt-1">{totalMarks}</p>
          </div>
        </div>

        <button
          onClick={() => navigate(role === 'ADMIN' ? '/admin' : '/student')}
          className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>
      </div>
    </div>
  );
}

export default Result;