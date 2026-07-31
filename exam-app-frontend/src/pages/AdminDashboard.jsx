import { useState, useEffect } from 'react';
import AppNavbar from '../components/AppNavbar';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { TableSkeleton } from '../components/common/Skeletons';
import { questionApi } from '../api/questionApi';
import { examApi } from '../api/examApi';
import {
  HelpCircle,
  FileCheck,
  Award,
  Clock,
  Plus,
  Edit2,
  Trash2,
  ListPlus,
  Send,
  Layers,
  CheckCircle,
  XCircle,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';

const emptyQuestion = {
  questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A', marks: 1,
};

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('questions');
  const [questions, setQuestions] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search/Filter state
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Dialogs state
  const [showQModal, setShowQModal] = useState(false);
  const [editingQ, setEditingQ] = useState(null);
  const [qForm, setQForm] = useState(emptyQuestion);
  const [savingQ, setSavingQ] = useState(false);

  const [showExamModal, setShowExamModal] = useState(false);
  const [examForm, setExamForm] = useState({ title: '', durationMinutes: 30 });
  const [savingExam, setSavingExam] = useState(false);

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [activeExam, setActiveExam] = useState(null);
  const [examQuestionIds, setExamQuestionIds] = useState([]);
  const [togglingQ, setTogglingQ] = useState({});

  // Confirm delete dialogs
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, type: null, id: null, title: '' });
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [qRes, eRes] = await Promise.all([
        questionApi.getAllQuestions(),
        examApi.getAllExams(),
      ]);
      setQuestions(qRes.data || []);
      setExams(eRes.data || []);
    } catch (err) {
      toast.error(err.response?.data || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // --- Question handlers ---
  const openNewQuestion = () => {
    setEditingQ(null);
    setQForm(emptyQuestion);
    setShowQModal(true);
  };

  const openEditQuestion = (q) => {
    setEditingQ(q);
    setQForm({ ...q });
    setShowQModal(true);
  };

  const saveQuestion = async (e) => {
    e.preventDefault();
    setSavingQ(true);
    try {
      if (editingQ) {
        await questionApi.updateQuestion(editingQ.id, qForm);
        toast.success('Question updated successfully!');
      } else {
        await questionApi.createQuestion(qForm);
        toast.success('Question created successfully!');
      }
      setShowQModal(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data || 'Failed to save question');
    } finally {
      setSavingQ(false);
    }
  };

  const triggerDeleteQuestion = (q) => {
    setDeleteConfirm({
      isOpen: true,
      type: 'question',
      id: q.id,
      title: `Delete Question #${q.id}?`,
    });
  };

  // --- Exam handlers ---
  const saveExam = async (e) => {
    e.preventDefault();
    setSavingExam(true);
    try {
      await examApi.createExam(examForm);
      toast.success('Exam created successfully!');
      setShowExamModal(false);
      setExamForm({ title: '', durationMinutes: 30 });
      loadData();
    } catch (err) {
      toast.error(err.response?.data || 'Failed to create exam');
    } finally {
      setSavingExam(false);
    }
  };

  const triggerDeleteExam = (ex) => {
    setDeleteConfirm({
      isOpen: true,
      type: 'exam',
      id: ex.id,
      title: `Delete Exam "${ex.title}"?`,
    });
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      if (deleteConfirm.type === 'question') {
        await questionApi.deleteQuestion(deleteConfirm.id);
        toast.success('Question deleted');
      } else if (deleteConfirm.type === 'exam') {
        await examApi.deleteExam(deleteConfirm.id);
        toast.success('Exam deleted');
      }
      setDeleteConfirm({ isOpen: false, type: null, id: null, title: '' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data || 'Failed to delete item');
    } finally {
      setDeleting(false);
    }
  };

  const handlePublishToggle = async (exam) => {
    try {
      await examApi.publishExam(exam.id);
      toast.success(`Exam status updated to PUBLISHED!`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data || 'Cannot publish exam. Ensure questions are assigned.');
    }
  };

  const openAssignModal = async (exam) => {
    setActiveExam(exam);
    try {
      const res = await examApi.getExamQuestions(exam.id);
      setExamQuestionIds((res.data || []).map((q) => q.id));
    } catch {
      setExamQuestionIds([]);
    }
    setShowAssignModal(true);
  };

  const toggleQuestionInExam = async (questionId, currentlyAssigned) => {
    setTogglingQ((prev) => ({ ...prev, [questionId]: true }));
    try {
      if (currentlyAssigned) {
        await examApi.removeQuestionFromExam(activeExam.id, questionId);
        setExamQuestionIds((prev) => prev.filter((id) => id !== questionId));
        toast.success('Question unassigned');
      } else {
        await examApi.assignQuestions(activeExam.id, [questionId]);
        setExamQuestionIds((prev) => [...prev, questionId]);
        toast.success('Question assigned');
      }
    } catch (err) {
      toast.error(err.response?.data || 'Failed to update assignment');
    } finally {
      setTogglingQ((prev) => ({ ...prev, [questionId]: false }));
    }
  };

  const filteredQuestions = questions.filter((q) =>
    q.questionText.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredExams = exams.filter((ex) =>
    ex.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 pb-16">
      <AppNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Dashboard Title Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Overview</h1>
            <p className="text-sm text-slate-400 mt-1">Manage question bank items, construct exams, and publish tests</p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'questions' ? (
              <button
                onClick={openNewQuestion}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Question</span>
              </button>
            ) : (
              <button
                onClick={() => setShowExamModal(true)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Exam</span>
              </button>
            )}
          </div>
        </div>

        {/* Analytics Stat Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Questions</p>
              <h3 className="text-2xl font-bold text-white mt-1">{questions.length}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <HelpCircle className="w-6 h-6" />
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Exams</p>
              <h3 className="text-2xl font-bold text-white mt-1">{exams.length}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Published Exams</p>
              <h3 className="text-2xl font-bold text-emerald-400 mt-1">
                {exams.filter((e) => e.status === 'PUBLISHED').length}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FileCheck className="w-6 h-6" />
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Duration</p>
              <h3 className="text-2xl font-bold text-amber-400 mt-1">
                {exams.length > 0
                  ? Math.round(exams.reduce((acc, curr) => acc + curr.durationMinutes, 0) / exams.length)
                  : 0}{' '}
                <span className="text-sm font-normal text-slate-400">min</span>
              </h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Tab Selection & Search Bar */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 shadow-xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-900/80 border border-slate-800 w-full sm:w-auto">
              <button
                onClick={() => setActiveTab('questions')}
                className={`flex-1 sm:flex-none px-5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'questions'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Question Bank ({questions.length})
              </button>
              <button
                onClick={() => setActiveTab('exams')}
                className={`flex-1 sm:flex-none px-5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'exams'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Exams ({exams.length})
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={activeTab === 'questions' ? 'Search questions...' : 'Search exams...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="glass-input w-full pl-10 pr-4 py-2 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* TAB 1: QUESTION BANK */}
          {activeTab === 'questions' && (
            <div className="pt-6">
              {loading ? (
                <TableSkeleton rows={5} cols={5} />
              ) : filteredQuestions.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
                  <HelpCircle className="w-12 h-12 mx-auto text-slate-600 mb-3" />
                  <h4 className="text-lg font-semibold text-slate-300">No questions found</h4>
                  <p className="text-sm text-slate-500 mt-1">Get started by creating your first multiple choice question.</p>
                  <button
                    onClick={openNewQuestion}
                    className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Create Question
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs uppercase bg-slate-900/60 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-3.5 px-4 font-semibold">ID</th>
                        <th className="py-3.5 px-4 font-semibold">Question Prompt</th>
                        <th className="py-3.5 px-4 font-semibold">Correct Key</th>
                        <th className="py-3.5 px-4 font-semibold">Marks</th>
                        <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredQuestions.map((q) => (
                        <tr key={q.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-4 px-4 font-mono text-xs text-slate-500">#{q.id}</td>
                          <td className="py-4 px-4 font-medium text-slate-200 max-w-md truncate">
                            {q.questionText}
                          </td>
                          <td className="py-4 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              Option {q.correctOption}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-semibold text-slate-300">
                            <span className="inline-flex items-center gap-1">
                              <Award className="w-3.5 h-3.5 text-amber-400" />
                              {q.marks} {q.marks === 1 ? 'pt' : 'pts'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => openEditQuestion(q)}
                                className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/20 transition-all cursor-pointer"
                                title="Edit Question"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => triggerDeleteQuestion(q)}
                                className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                                title="Delete Question"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EXAMS MANAGER */}
          {activeTab === 'exams' && (
            <div className="pt-6">
              {loading ? (
                <TableSkeleton rows={4} cols={5} />
              ) : filteredExams.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
                  <Layers className="w-12 h-12 mx-auto text-slate-600 mb-3" />
                  <h4 className="text-lg font-semibold text-slate-300">No exams configured</h4>
                  <p className="text-sm text-slate-500 mt-1">Create an exam and assign questions to make it available for students.</p>
                  <button
                    onClick={() => setShowExamModal(true)}
                    className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Create Exam
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs uppercase bg-slate-900/60 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-3.5 px-4 font-semibold">ID</th>
                        <th className="py-3.5 px-4 font-semibold">Exam Title</th>
                        <th className="py-3.5 px-4 font-semibold">Duration</th>
                        <th className="py-3.5 px-4 font-semibold">Status</th>
                        <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredExams.map((ex) => (
                        <tr key={ex.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-4 px-4 font-mono text-xs text-slate-500">#{ex.id}</td>
                          <td className="py-4 px-4 font-bold text-white">{ex.title}</td>
                          <td className="py-4 px-4 text-slate-300">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-indigo-400" />
                              {ex.durationMinutes} minutes
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            {ex.status === 'PUBLISHED' ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                <CheckCircle className="w-3.5 h-3.5" /> Published
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                <XCircle className="w-3.5 h-3.5" /> Draft
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => openAssignModal(ex)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                              >
                                <ListPlus className="w-3.5 h-3.5" /> Questions
                              </button>

                              {ex.status === 'DRAFT' && (
                                <button
                                  onClick={() => handlePublishToggle(ex)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Send className="w-3.5 h-3.5" /> Publish
                                </button>
                              )}

                              <button
                                onClick={() => triggerDeleteExam(ex)}
                                className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                                title="Delete Exam"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* QUESTION MODAL (CREATE / EDIT) */}
      <Modal
        isOpen={showQModal}
        onClose={() => setShowQModal(false)}
        title={editingQ ? 'Edit Question' : 'Create New Question'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={saveQuestion} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Question Statement
            </label>
            <textarea
              required
              rows={3}
              className="glass-input w-full p-3 rounded-xl text-sm"
              placeholder="Enter the question text here..."
              value={qForm.questionText}
              onChange={(e) => setQForm({ ...qForm, questionText: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {['optionA', 'optionB', 'optionC', 'optionD'].map((field, i) => {
              const letter = String.fromCharCode(65 + i);
              return (
                <div key={field}>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Option {letter}
                  </label>
                  <input
                    required
                    type="text"
                    className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                    placeholder={`Option ${letter} text`}
                    value={qForm[field]}
                    onChange={(e) => setQForm({ ...qForm, [field]: e.target.value })}
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Correct Answer Option
              </label>
              <select
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-900"
                value={qForm.correctOption}
                onChange={(e) => setQForm({ ...qForm, correctOption: e.target.value })}
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Marks / Points
              </label>
              <input
                type="number"
                min={1}
                required
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                value={qForm.marks}
                onChange={(e) => setQForm({ ...qForm, marks: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setShowQModal(false)}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingQ}
              className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {savingQ ? 'Saving...' : 'Save Question'}
            </button>
          </div>
        </form>
      </Modal>

      {/* NEW EXAM MODAL */}
      <Modal
        isOpen={showExamModal}
        onClose={() => setShowExamModal(false)}
        title="Create New Examination"
        maxWidth="max-w-md"
      >
        <form onSubmit={saveExam} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Exam Title
            </label>
            <input
              required
              type="text"
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              placeholder="e.g. Computer Science Fundamentals Midterm"
              value={examForm.title}
              onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Time Allowed (Minutes)
            </label>
            <input
              type="number"
              min={1}
              required
              className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              value={examForm.durationMinutes}
              onChange={(e) => setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setShowExamModal(false)}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingExam}
              className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {savingExam ? 'Creating...' : 'Create Exam'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ASSIGN QUESTIONS DRAWER MODAL */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title={`Assign Questions: "${activeExam?.title}"`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-400">
            Select or deselect questions to associate with this exam paper.
          </p>

          {questions.length === 0 ? (
            <div className="p-6 text-center text-slate-400 bg-slate-900/40 rounded-xl border border-slate-800">
              No questions found in Question Bank. Please add questions first.
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
              {questions.map((q) => {
                const assigned = examQuestionIds.includes(q.id);
                const loadingToggle = togglingQ[q.id];
                return (
                  <div
                    key={q.id}
                    onClick={() => toggleQuestionInExam(q.id, assigned)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                      assigned
                        ? 'bg-indigo-600/10 border-indigo-500/40 text-slate-100'
                        : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={assigned}
                        onChange={() => {}} // Handled by parent div
                        className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                      />
                      <span className="text-sm font-medium">{q.questionText}</span>
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-800 text-slate-300 shrink-0">
                      {q.marks} {q.marks === 1 ? 'pt' : 'pts'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button
              onClick={() => setShowAssignModal(false)}
              className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </Modal>

      {/* CONFIRMATION DIALOG */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, type: null, id: null, title: '' })}
        onConfirm={handleConfirmDelete}
        title={deleteConfirm.title}
        message="This item will be permanently removed. This action cannot be reversed."
        confirmText="Delete Permanently"
        isLoading={deleting}
      />
    </div>
  );
}

export default AdminDashboard;