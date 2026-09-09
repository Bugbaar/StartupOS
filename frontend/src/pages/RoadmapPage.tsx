import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchMilestones, createMilestone, updateMilestone, deleteMilestone } from '../features/milestoneSlice';
import { useDebounce } from '../hooks/useDebounce';
import { validateRoadmapDates } from '../utils/validation';
import { FormInput } from '../components/ui/FormInput';
import { Button } from '../components/ui/Button';
import { SearchInput } from '../components/ui/SearchInput';
import { DateInput } from '../components/ui/DateInput';
import { Modal } from '../components/ui/Modal';
import {
  Milestone as MilestoneIcon,
  Plus,
  Loader,
  Calendar,
  X,
  Trash2,
  Map
} from 'lucide-react';

export const RoadmapPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentStartup } = useAppSelector((state) => state.startup);
  const { milestones, isLoading, error } = useAppSelector((state) => state.milestone);

  // Search Filter State
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  // Modals & Drawer State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<any>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'AT_RISK'>('PLANNED');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dateError, setDateError] = useState('');

  // Edit Drawer Fields
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'AT_RISK'>('PLANNED');
  const [editStartDate, setEditStartDate] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editDateError, setEditDateError] = useState('');

  useEffect(() => {
    if (currentStartup) {
      dispatch(fetchMilestones(currentStartup._id));
    }
  }, [currentStartup, dispatch]);

  useEffect(() => {
    if (selectedMilestone) {
      setEditTitle(selectedMilestone.title);
      setEditDescription(selectedMilestone.description || '');
      setEditStatus(selectedMilestone.status);
      setEditStartDate(selectedMilestone.startDate ? new Date(selectedMilestone.startDate).toISOString().split('T')[0] : '');
      setEditDueDate(selectedMilestone.dueDate ? new Date(selectedMilestone.dueDate).toISOString().split('T')[0] : '');
      setEditDateError('');
    }
  }, [selectedMilestone]);

  const handleBlurDates = (start: string, due: string, isEdit: boolean) => {
    const result = validateRoadmapDates(start, due);
    if (isEdit) {
      setEditDateError(result.isValid ? '' : result.message);
    } else {
      setDateError(result.isValid ? '' : result.message);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate || !currentStartup) return;

    const dateCheck = validateRoadmapDates(startDate, dueDate);
    if (!dateCheck.isValid) {
      setDateError(dateCheck.message);
      return;
    }

    dispatch(
      createMilestone({
        startupId: currentStartup._id,
        milestoneData: {
          title,
          description,
          status,
          startDate: startDate || undefined,
          dueDate,
        },
      })
    ).then((action) => {
      if (createMilestone.fulfilled.match(action)) {
        setIsCreateOpen(false);
        setTitle('');
        setDescription('');
        setStatus('PLANNED');
        setStartDate('');
        setDueDate('');
        setDateError('');
      }
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMilestone) return;

    const dateCheck = validateRoadmapDates(editStartDate, editDueDate);
    if (!dateCheck.isValid) {
      setEditDateError(dateCheck.message);
      return;
    }

    dispatch(
      updateMilestone({
        id: selectedMilestone._id,
        milestoneData: {
          title: editTitle,
          description: editDescription,
          status: editStatus,
          startDate: editStartDate || null,
          dueDate: editDueDate,
        },
      })
    ).then((action) => {
      if (updateMilestone.fulfilled.match(action)) {
        setSelectedMilestone(null);
      }
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this milestone? Linked tasks will be unlinked.')) {
      dispatch(deleteMilestone(id)).then((action) => {
        if (deleteMilestone.fulfilled.match(action)) {
          setSelectedMilestone(null);
        }
      });
    }
  };

  const getStatusStyles = (s: string) => {
    switch (s) {
      case 'COMPLETED':
        return 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900';
      case 'IN_PROGRESS':
        return 'text-indigo-700 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900';
      case 'AT_RISK':
        return 'text-rose-700 bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900';
      default:
        return 'text-slate-600 bg-slate-50 dark:bg-black border-slate-200 dark:border-zinc-800';
    }
  };

  const getStatusLabel = (s: string) => {
    switch (s) {
      case 'COMPLETED':
        return 'Completed';
      case 'IN_PROGRESS':
        return 'In Progress';
      case 'AT_RISK':
        return 'At Risk';
      default:
        return 'Planned';
    }
  };

  // Local filter list based on search query
  const filteredMilestones = milestones.filter(
    (m) =>
      m.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      (m.description && m.description.toLowerCase().includes(debouncedSearch.toLowerCase()))
  );

  if (!currentStartup) {
    return (
      <div className="bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-zinc-800 p-8 text-center transition-colors">
        <MilestoneIcon className="h-12 w-12 text-slate-400 mx-auto mb-4" />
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
            <Map className="h-6 w-6 text-indigo-600" />
            <span>Product Roadmap</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Track key milestones, execution metrics, and target deadlines.</p>
        </div>
        <div className="flex items-center space-x-4">
          <SearchInput
            placeholder="Search milestones..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-black hover:bg-slate-800 dark:hover:bg-slate-100 rounded-full text-xs font-extrabold uppercase tracking-wider transition whitespace-nowrap shrink-0 shadow-sm focus:outline-none"
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            <span>New Milestone</span>
          </button>
        </div>
      </div>

      {/* Milestones List */}
      <div className="space-y-4">
        {isLoading && milestones.length === 0 ? (
          <div className="flex justify-center py-12">
            <Loader className="animate-spin h-8 w-8 text-indigo-600" />
          </div>
        ) : filteredMilestones.length === 0 ? (
          <div className="bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 rounded-xl p-12 text-center transition-colors">
            <MilestoneIcon className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No milestones defined</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              Create target deadlines to map out your startup validation, MVP design, or seed capital campaigns.
            </p>
          </div>
        ) : (
          filteredMilestones.map((m) => (
            <div
              key={m._id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedMilestone(m)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedMilestone(m);
                }
              }}
              className="bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 hover:border-slate-400 dark:hover:border-slate-600 p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col md:flex-row md:items-center gap-6 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {/* Left Column: Title & Dates */}
              <div className="flex-1 space-y-2">
                <div className="flex items-center space-x-3 flex-wrap gap-y-2">
                  <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {m.title}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyles(m.status)}`}>
                    {getStatusLabel(m.status)}
                  </span>
                </div>
                {m.description && (
                  <p className="text-slate-500 dark:text-slate-400 text-sm max-w-2xl">{m.description}</p>
                )}
                <div className="flex items-center space-x-4 text-xs text-slate-400 dark:text-slate-500">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {m.startDate ? new Date(m.startDate).toLocaleDateString() : 'Immediate'} - {new Date(m.dueDate || '').toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span>{m.tasks?.completed || 0} / {m.tasks?.total || 0} Tasks Done</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Progress Bar */}
              <div className="w-full md:w-64 space-y-2 shrink-0">
                <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400">
                  <span>Execution Progress</span>
                  <span>{m.progress || 0}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5">
                  <div
                    className="bg-indigo-600 dark:bg-indigo-500 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${m.progress || 0}%` }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Define Roadmap Milestone">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormInput
            label="Milestone Title *"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Build interactive product prototype"
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is the objective or deliverable of this milestone?"
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
              >
                <option value="PLANNED">Planned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="AT_RISK">At Risk</option>
              </select>
            </div>

            <DateInput
              label="Start Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              onBlur={() => handleBlurDates(startDate, dueDate, false)}
            />

            <DateInput
              label="Due Date *"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              onBlur={() => handleBlurDates(startDate, dueDate, false)}
              error={dateError}
            />
          </div>

          <div className="pt-2">
            <Button type="submit" isLoading={isLoading} className="w-full">
              Create Milestone
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Drawer */}
      {selectedMilestone && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-600/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit Milestone: ${selectedMilestone.title}`}
        >
          <div
            className="fixed inset-0"
            onClick={() => setSelectedMilestone(null)}
            aria-hidden="true"
          />
          <div className="bg-white dark:bg-black w-full max-w-xl h-full flex flex-col shadow-2xl animate-slide-in overflow-hidden transition-colors border-l border-slate-200 dark:border-zinc-800 z-10">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-black">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider truncate">
                Edit Milestone: {selectedMilestone.title}
              </h3>
              <button
                onClick={() => setSelectedMilestone(null)}
                aria-label="Close edit milestone drawer"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="flex-1 overflow-y-auto p-6 space-y-6">
              <FormInput
                label="Milestone Title"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  >
                    <option value="PLANNED">Planned</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="AT_RISK">At Risk</option>
                  </select>
                </div>

                <DateInput
                  label="Start Date"
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                  onBlur={() => handleBlurDates(editStartDate, editDueDate, true)}
                />

                <DateInput
                  label="Due Date"
                  required
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  onBlur={() => handleBlurDates(editStartDate, editDueDate, true)}
                  error={editDateError}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedMilestone._id)}
                  className="flex items-center space-x-1.5 px-3 py-2 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 font-semibold rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs transition focus:outline-none"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete Milestone</span>
                </button>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setSelectedMilestone(null)}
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
export default RoadmapPage;
