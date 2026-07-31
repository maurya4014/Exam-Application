import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppNavbar from '../components/AppNavbar';
import { CardGridSkeleton } from '../components/common/Skeletons';
import { examApi } from '../api/examApi';
import { attemptApi } from '../api/attemptApi';
import { Clock, Play, BookOpen, Search, AlertCircle, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

function StudentDashboard() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    examApi.getPublishedExams()
      .then((res) => setExams(res.data || []))
      .catch((err) => toast.error(err.response?.data || 'Failed to load available exams'))
      .finally(() => setLoading(false));
  }, []);

  const handleStart = async (examId) => {
    setStarting(examId);
    try {
      const res = await attemptApi.startAttempt(examId);
      toast.success('Exam attempt started! Timer is ticking.');
      navigate(`/take-exam/${res.data.attemptId}`, { state: res.data });
    } catch (err) {
      toast.error(typeof err.response?.data === 'string' ? err.response.data : 'Could not start exam attempt');
      setStarting(null);
    }
  };

  const filteredExams = exams.filter((ex) =>
    ex.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 pb-16">
      <AppNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Banner Section */}
        <div className="glass-card p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden mb-8">
          <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5" /> Assessment Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Available Examinations</h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2">
              Select an assessment paper below to launch your exam session. Ensure you have a stable internet connection before beginning.
            </p>
          </div>
        </div>

        {/* Search & Filter Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <h2 className="text-lg font-bold text-slate-200">
            Published Exams ({filteredExams.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by exam title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-input w-full pl-10 pr-4 py-2 rounded-xl text-sm"
            />
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <CardGridSkeleton count={6} />
        ) : filteredExams.length === 0 ? (
          <div className="text-center py-16 glass-card rounded-3xl border border-slate-800">
            <BookOpen className="w-12 h-12 mx-auto text-slate-600 mb-3" />
            <h3 className="text-lg font-semibold text-slate-300">No exams available right now</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
              There are currently no published exams matching your search. Please check back later or contact your instructor.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam) => (
              <div
                key={exam.id}
                className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-slate-700/80 transition-all flex flex-col justify-between group hover:shadow-xl hover:shadow-indigo-950/30"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Ready
                    </span>
                    <span className="text-xs font-mono text-slate-500">#{exam.id}</span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-2">
                    {exam.title}
                  </h3>

                  <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-400" />
                      <span>{exam.durationMinutes} minutes</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80">
                  <button
                    onClick={() => handleStart(exam.id)}
                    disabled={starting === exam.id}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {starting === exam.id ? (
                      <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                      </svg>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-white" />
                        <span>Start Examination</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default StudentDashboard;