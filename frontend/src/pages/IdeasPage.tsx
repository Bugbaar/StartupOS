import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchIdeas, createIdea, updateIdea, deleteIdea } from '../features/ideaSlice';
import { useDebounce } from '../hooks/useDebounce';
import { validateIdea } from '../utils/validation';
import { FormInput } from '../components/ui/FormInput';
import { Button } from '../components/ui/Button';
import { SearchInput } from '../components/ui/SearchInput';
import { Modal } from '../components/ui/Modal';
import {
  Lightbulb,
  Plus,
  TrendingUp,
  X,
  Trash2,
  Save,
  ChevronRight,
  HelpCircle
} from 'lucide-react';

export const IdeasPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentStartup } = useAppSelector((state) => state.startup);
  const { ideas, isLoading, error } = useAppSelector((state) => state.idea);

  // Search Filter State
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  // Modals / Drawer State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<any>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [targetCustomer, setTargetCustomer] = useState('');
  const [solution, setSolution] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [formErrors, setFormErrors] = useState<{ title?: string; description?: string }>({});

  // Edit Drawer Fields
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editProblem, setEditProblem] = useState('');
  const [editTargetCustomer, setEditTargetCustomer] = useState('');
  const [editSolution, setEditSolution] = useState('');
  const [editStatus, setEditStatus] = useState<'RAW' | 'VALIDATING' | 'VALIDATED' | 'REJECTED'>('RAW');
  const [editPriority, setEditPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [editValidationNotes, setEditValidationNotes] = useState('');
  const [editFormErrors, setEditFormErrors] = useState<{ title?: string; description?: string }>({});
  const [validationTasks, setValidationTasks] = useState({
    problemHypothesis: false,
    customerInterviews: false,
    competitorAnalysis: false,
    prototypeReady: false,
    earlySignups: false,
  });

  useEffect(() => {
    if (currentStartup) {
      dispatch(fetchIdeas(currentStartup._id));
    }
  }, [currentStartup, dispatch]);

  // Sync edit drawer fields
  useEffect(() => {
    if (selectedIdea) {
      setEditTitle(selectedIdea.title);
      setEditDescription(selectedIdea.description);
      setEditProblem(selectedIdea.problem || '');
      setEditTargetCustomer(selectedIdea.targetCustomer || '');
      setEditSolution(selectedIdea.solution || '');
      setEditStatus(selectedIdea.status);
      setEditPriority(selectedIdea.priority);
      setEditValidationNotes(selectedIdea.validationNotes || '');
      setEditFormErrors({});

      const score = selectedIdea.validationScore || 0;
      setValidationTasks({
        problemHypothesis: score >= 20,
        customerInterviews: score >= 40,
        competitorAnalysis: score >= 60,
        prototypeReady: score >= 80,
        earlySignups: score >= 100,
      });
    }
  }, [selectedIdea]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStartup) return;

    const check = validateIdea(title, description);
    if (!check.title.isValid || !check.description.isValid) {
      setFormErrors({
        title: check.title.message,
        description: check.description.message,
      });
      return;
    }

    dispatch(
      createIdea({
        startupId: currentStartup._id,
        ideaData: { title, description, problem, targetCustomer, solution, priority },
      })
    ).then((action) => {
      if (createIdea.fulfilled.match(action)) {
        setIsCreateOpen(false);
        setTitle('');
        setDescription('');
        setProblem('');
        setTargetCustomer('');
        setSolution('');
        setPriority('MEDIUM');
        setFormErrors({});
      }
    });
  };

  const calculateScoreFromTasks = (tasks: typeof validationTasks): number => {
    let score = 0;
    if (tasks.problemHypothesis) score += 20;
    if (tasks.customerInterviews) score += 20;
    if (tasks.competitorAnalysis) score += 20;
    if (tasks.prototypeReady) score += 20;
    if (tasks.earlySignups) score += 20;
    return score;
  };

  const handleTaskToggle = (taskName: keyof typeof validationTasks) => {
    const order: (keyof typeof validationTasks)[] = [
      'problemHypothesis',
      'customerInterviews',
      'competitorAnalysis',
      'prototypeReady',
      'earlySignups',
    ];
    const index = order.indexOf(taskName);
    const checked = !validationTasks[taskName];

    // Checking an item completes every earlier item.
    // Unchecking an item clears every later item.
    const updatedTasks = { ...validationTasks };
    order.forEach((key, i) => {
      if (checked && i <= index) updatedTasks[key] = true;
      if (!checked && i >= index) updatedTasks[key] = false;
    });

    setValidationTasks(updatedTasks);
    const newScore = calculateScoreFromTasks(updatedTasks);
    let newStatus: typeof editStatus;
    if (newScore >= 80) {
      newStatus = 'VALIDATED';
    } else if (newScore > 0) {
      newStatus = 'VALIDATING';
    } else {
      newStatus = 'RAW';
    }
    if (editStatus !== 'REJECTED') setEditStatus(newStatus);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIdea) return;

    const check = validateIdea(editTitle, editDescription);
    if (!check.title.isValid || !check.description.isValid) {
      setEditFormErrors({
        title: check.title.message,
        description: check.description.message,
      });
      return;
    }

    const validationScore = calculateScoreFromTasks(validationTasks);

    dispatch(
      updateIdea({
        id: selectedIdea._id,
        ideaData: {
          title: editTitle,
          description: editDescription,
          problem: editProblem,
          targetCustomer: editTargetCustomer,
          solution: editSolution,
          status: editStatus,
          priority: editPriority,
          validationScore,
          validationNotes: editValidationNotes,
        },
      })
    ).then((action) => {
      if (updateIdea.fulfilled.match(action)) {
        setSelectedIdea(null);
      }
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this idea?')) {
      dispatch(deleteIdea(id)).then((action) => {
        if (deleteIdea.fulfilled.match(action)) {
          setSelectedIdea(null);
        }
      });
    }
  };

  const getPriorityBadgeClass = (p: string) => {
    switch (p) {
      case 'HIGH':
        return 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900';
      case 'MEDIUM':
        return 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900';
      default:
        return 'bg-slate-50 dark:bg-black text-slate-600 dark:text-white border-slate-200 dark:border-zinc-800';
    }
  };

  // Local filter list using debounced query
  const filteredIdeas = ideas.filter(
    (i) =>
      i.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      i.description.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const statuses: ('RAW' | 'VALIDATING' | 'VALIDATED' | 'REJECTED')[] = [
    'RAW',
    'VALIDATING',
    'VALIDATED',
    'REJECTED',
  ];

  if (!currentStartup) {
    return (
      <div className="bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-zinc-800 p-8 text-center transition-colors">
        <Lightbulb className="h-12 w-12 text-slate-400 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">No startup workspace loaded</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
            <Lightbulb className="h-6 w-6 text-amber-500" />
            <span>Idea Lab</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Capture, filter, and validate your product assumptions.</p>
        </div>
        <div className="flex items-center space-x-4">
          <SearchInput
            placeholder="Search ideas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-black hover:bg-slate-800 dark:hover:bg-slate-100 rounded-full text-xs font-extrabold uppercase tracking-wider transition whitespace-nowrap shrink-0 shadow-sm focus:outline-none"
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            <span>New Idea</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex overflow-x-auto pb-4 gap-4 snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:pb-0">
        {statuses.map((status) => {
          const columnIdeas = filteredIdeas.filter((i) => i.status === status);
          return (
            <div key={status} className="bg-slate-100/70 dark:bg-zinc-950/40 backdrop-blur-sm p-4 rounded-xl w-[280px] sm:w-[320px] lg:w-auto shrink-0 snap-center flex flex-col h-[75vh] border border-slate-200/50 dark:border-zinc-800/40 transition-colors">
              <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center space-x-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      status === 'RAW'
                        ? 'bg-slate-400'
                        : status === 'VALIDATING'
                        ? 'bg-amber-400'
                        : status === 'VALIDATED'
                        ? 'bg-emerald-500'
                        : 'bg-rose-500'
                    }`}
                  />
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
                    {status}
                  </h3>
                </div>
                <span className="bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-white text-xs font-semibold px-2 py-0.5 rounded-md">
                  {columnIdeas.length}
                </span>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {columnIdeas.length === 0 ? (
                  <div className="bg-white/40 dark:bg-black/20 border border-dashed border-slate-200 dark:border-zinc-800 rounded-lg p-6 text-center text-slate-400 text-xs">
                    No ideas in this stage
                  </div>
                ) : (
                  columnIdeas.map((idea) => (
                    <div
                      key={idea._id}
                      onClick={() => setSelectedIdea(idea)}
                      className="bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 hover:border-slate-400 dark:hover:border-slate-600 p-4 rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 group relative"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-sm border ${getPriorityBadgeClass(idea.priority)}`}>
                          {idea.priority}
                        </span>
                        {idea.validationScore > 0 && (
                          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-sm">
                            Score: {idea.validationScore}%
                          </span>
                        )}
                      </div>
                      <h4 className="font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition text-sm">
                        {idea.title}
                      </h4>
                      <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 line-clamp-2">
                        {idea.description}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-zinc-800">
                        <span>By {idea.createdBy?.firstName || 'Founder'}</span>
                        <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Capture New Idea">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormInput
            label="Title *"
            maxLength={80}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={formErrors.title}
            placeholder="e.g. Mobile app for local dog walkers"
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider mb-1">
              Description *
            </label>
            <textarea
              required
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a high-level summary of your product idea..."
              rows={2}
              className={`block w-full px-3 py-2 border rounded-lg text-slate-900 dark:text-white bg-white dark:bg-black text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                formErrors.description ? 'border-rose-500' : 'border-slate-200 dark:border-zinc-800'
              }`}
            />
            {formErrors.description && (
              <p className="mt-1 text-xs text-rose-600 font-semibold">✗ {formErrors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <FormInput
              label="Target Customer"
              value={targetCustomer}
              onChange={(e) => setTargetCustomer(e.target.value)}
              placeholder="e.g. Busy dog owners"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
              Problem to Solve
            </label>
            <textarea
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="What pain point does this address?"
              rows={2}
              className="mt-1 block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
              Proposed Solution
            </label>
            <textarea
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder="How does your product solve this problem?"
              rows={2}
              className="mt-1 block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
            />
          </div>

          <div className="pt-2">
            <Button type="submit" isLoading={isLoading} className="w-full">
              Save Idea
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Drawer */}
      {selectedIdea && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-600/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit Idea: ${selectedIdea.title}`}
        >
          <div
            className="fixed inset-0"
            onClick={() => setSelectedIdea(null)}
            aria-hidden="true"
          />
          <div className="bg-white dark:bg-black w-full max-w-xl h-full flex flex-col shadow-2xl animate-slide-in overflow-hidden transition-colors border-l border-slate-200 dark:border-zinc-800 z-10">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-black">
              <div className="flex items-center space-x-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-white uppercase tracking-wider truncate">
                  Edit Idea: {selectedIdea.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedIdea(null)}
                aria-label="Close edit idea drawer"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="flex-1 overflow-y-auto p-6 space-y-6">
              <FormInput
                label="Title"
                maxLength={80}
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                error={editFormErrors.title}
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  required
                  maxLength={500}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={2}
                  className={`mt-1 block w-full px-3 py-2 border rounded-lg text-slate-900 dark:text-white bg-white dark:bg-black text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                    editFormErrors.description ? 'border-rose-500' : 'border-slate-200 dark:border-zinc-800'
                  }`}
                />
                {editFormErrors.description && (
                  <p className="mt-1 text-xs text-rose-600 font-semibold">✗ {editFormErrors.description}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  >
                    <option value="RAW">RAW</option>
                    <option value="VALIDATING">VALIDATING</option>
                    <option value="VALIDATED">VALIDATED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                    Priority
                  </label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <FormInput
                  label="Target Customer"
                  value={editTargetCustomer}
                  onChange={(e) => setEditTargetCustomer(e.target.value)}
                />

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                    Problem to Solve
                  </label>
                  <textarea
                    value={editProblem}
                    onChange={(e) => setEditProblem(e.target.value)}
                    rows={2}
                    className="mt-1 block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                    Proposed Solution
                  </label>
                  <textarea
                    value={editSolution}
                    onChange={(e) => setEditSolution(e.target.value)}
                    rows={2}
                    className="mt-1 block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                  />
                </div>
              </div>

              {/* Validation Checklist */}
              <div className="bg-slate-50 dark:bg-black border border-slate-200 dark:border-zinc-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-2">
                  <div className="flex items-center space-x-1.5">
                    <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                      Validation Checklist
                    </span>
                  </div>
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400">
                    Score: {calculateScoreFromTasks(validationTasks)}%
                  </span>
                </div>

                <div className="space-y-2.5">
                  {[
                    { key: 'problemHypothesis', text: 'Define problem hypothesis (+20%)' },
                    { key: 'customerInterviews', text: 'Interview 5 potential customers (+20%)' },
                    { key: 'competitorAnalysis', text: 'Detail competitor analysis (+20%)' },
                    { key: 'prototypeReady', text: 'Create landing page or prototype (+20%)' },
                    { key: 'earlySignups', text: 'Secure 3 early signups / LOIs (+20%)' },
                  ].map((task) => (
                    <label key={task.key} className="flex items-start space-x-3 cursor-pointer group text-xs text-slate-600 dark:text-slate-400 font-medium">
                      <input
                        type="checkbox"
                        checked={(validationTasks as any)[task.key]}
                        onChange={() => handleTaskToggle(task.key as any)}
                        className="mt-0.5 h-4 w-4 rounded-sm border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">
                        {task.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
                  Validation Notes
                </label>
                <textarea
                  value={editValidationNotes}
                  onChange={(e) => setEditValidationNotes(e.target.value)}
                  placeholder="Record customer quotes, metrics, or validation results here..."
                  rows={2}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedIdea._id)}
                  className="flex items-center space-x-1.5 px-3 py-2 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 font-semibold rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs transition focus:outline-none"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete Idea</span>
                </button>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setSelectedIdea(null)}
                    className="px-4 py-2 border border-slate-300 dark:border-zinc-800 text-slate-700 dark:text-white font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-900 text-xs transition"
                  >
                    Cancel
                  </button>
                  <Button type="submit" isLoading={isLoading}>
                    Save Changes
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default IdeasPage;
