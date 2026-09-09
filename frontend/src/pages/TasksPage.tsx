import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchTasks, createTask, updateTask, deleteTask } from '../features/taskSlice';
import { useDebounce } from '../hooks/useDebounce';
import { validateTaskDueDate } from '../utils/validation';
import { FormInput } from '../components/ui/FormInput';
import { Button } from '../components/ui/Button';
import { SearchInput } from '../components/ui/SearchInput';
import { DateInput } from '../components/ui/DateInput';
import { Modal } from '../components/ui/Modal';
import apiClient from '../services/api';
import {
  CheckSquare,
  Plus,
  Calendar,
  User as UserIcon,
  X,
  Trash2,
  ChevronRight
} from 'lucide-react';

export const TasksPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentStartup } = useAppSelector((state) => state.startup);
  const { tasks, isLoading, error } = useAppSelector((state) => state.task);

  const [milestones, setMilestones] = useState<any[]>([]);

  // Search Filter State
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  // Modals & Drawer State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'DONE'>('TODO');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [assignee, setAssignee] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [milestoneId, setMilestoneId] = useState('');
  const [dateError, setDateError] = useState('');

  // Edit Drawer Fields
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'DONE'>('TODO');
  const [editPriority, setEditPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [editAssignee, setEditAssignee] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editMilestoneId, setEditMilestoneId] = useState('');
  const [editDateError, setEditDateError] = useState('');

  useEffect(() => {
    if (currentStartup) {
      dispatch(fetchTasks(currentStartup._id));
      apiClient
        .get(`/startups/${currentStartup._id}/milestones`)
        .then((res) => {
          setMilestones(res.data.data.milestones || []);
        })
        .catch(() => {
          setMilestones([]);
        });
    }
  }, [currentStartup, dispatch]);

  useEffect(() => {
    if (selectedTask) {
      setEditTitle(selectedTask.title);
      setEditDescription(selectedTask.description || '');
      setEditStatus(selectedTask.status);
      setEditPriority(selectedTask.priority);
      setEditAssignee(selectedTask.assignee || '');
      setEditDueDate(selectedTask.dueDate ? new Date(selectedTask.dueDate).toISOString().split('T')[0] : '');
      setEditMilestoneId(selectedTask.milestoneId || '');
      setEditDateError('');
    }
  }, [selectedTask]);

  const handleBlurDate = (d: string, isEdit: boolean) => {
    const result = validateTaskDueDate(d);
    if (isEdit) {
      setEditDateError(result.isValid ? '' : result.message);
    } else {
      setDateError(result.isValid ? '' : result.message);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !currentStartup) return;

    const dateCheck = validateTaskDueDate(dueDate);
    if (!dateCheck.isValid) {
      setDateError(dateCheck.message);
      return;
    }

    dispatch(
      createTask({
        startupId: currentStartup._id,
        taskData: {
          title,
          description,
          status,
          priority,
          assignee,
          dueDate: dueDate || undefined,
          milestoneId: milestoneId || undefined,
        },
      })
    ).then((action) => {
      if (createTask.fulfilled.match(action)) {
        setIsCreateOpen(false);
        setTitle('');
        setDescription('');
        setStatus('TODO');
        setPriority('MEDIUM');
        setAssignee('');
        setDueDate('');
        setMilestoneId('');
        setDateError('');
      }
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;

    const dateCheck = validateTaskDueDate(editDueDate);
    if (!dateCheck.isValid) {
      setEditDateError(dateCheck.message);
      return;
    }

    dispatch(
      updateTask({
        id: selectedTask._id,
        taskData: {
          title: editTitle,
          description: editDescription,
          status: editStatus,
          priority: editPriority,
          assignee: editAssignee,
          dueDate: editDueDate || null,
          milestoneId: editMilestoneId || null,
        },
      })
    ).then((action) => {
      if (updateTask.fulfilled.match(action)) {
        setSelectedTask(null);
      }
    });
  };

  const handleQuickStatusChange = (task: any, newStatus: any) => {
    dispatch(
      updateTask({
        id: task._id,
        taskData: { status: newStatus },
      })
    );
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      dispatch(deleteTask(id)).then((action) => {
        if (deleteTask.fulfilled.match(action)) {
          setSelectedTask(null);
        }
      });
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'URGENT':
        return 'text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/20';
      case 'HIGH':
        return 'text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20';
      case 'MEDIUM':
        return 'text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/20';
      default:
        return 'text-slate-500 dark:text-slate-400 border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-black';
    }
  };

  // Local filter list based on search query
  const filteredTasks = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(debouncedSearch.toLowerCase()))
  );

  const columns: ('BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'DONE')[] = [
    'BACKLOG',
    'TODO',
    'IN_PROGRESS',
    'DONE',
  ];

  if (!currentStartup) {
    return (
      <div className="bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-zinc-800 p-8 text-center transition-colors">
        <CheckSquare className="h-12 w-12 text-slate-400 mx-auto mb-4" />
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
            <CheckSquare className="h-6 w-6 text-indigo-600" />
            <span>Task Board</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage sprints, delegate actions, and track milestone progression.</p>
        </div>
        <div className="flex items-center space-x-4">
          <SearchInput
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-black hover:bg-slate-800 dark:hover:bg-slate-100 rounded-full text-xs font-extrabold uppercase tracking-wider transition whitespace-nowrap shrink-0 shadow-sm focus:outline-none"
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Board Columns */}
      <div className="flex overflow-x-auto pb-4 gap-4 snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:pb-0">
        {columns.map((col) => {
          const columnTasks = filteredTasks.filter((t) => t.status === col);
          return (
            <div key={col} className="bg-slate-100/70 dark:bg-zinc-950/40 backdrop-blur-sm p-4 rounded-xl w-[280px] sm:w-[320px] lg:w-auto shrink-0 snap-center flex flex-col h-[75vh] border border-slate-200/50 dark:border-zinc-800/40 transition-colors">
              <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">
                  {col}
                </h3>
                <span className="bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-white text-xs font-semibold px-2 py-0.5 rounded-md">
                  {columnTasks.length}
                </span>
              </div>

              {/* Task Cards Container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {columnTasks.length === 0 ? (
                  <div className="bg-white/40 dark:bg-black/20 border border-dashed border-slate-200 dark:border-zinc-800 rounded-lg p-6 text-center text-slate-400 text-xs">
                    No tasks in this column
                  </div>
                ) : (
                  columnTasks.map((task) => (
                    <div
                      key={task._id}
                      className="bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 hover:border-slate-400 dark:hover:border-slate-600 p-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 group relative cursor-pointer"
                      onClick={() => setSelectedTask(task)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-sm border ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <h4 className="font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition text-sm">
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-zinc-800">
                        <div className="flex items-center space-x-1.5 truncate max-w-[65%]">
                          <UserIcon className="h-3 w-3 text-slate-400 shrink-0" />
                          <span className="truncate">{task.assignee || 'Unassigned'}</span>
                        </div>
                        {task.dueDate && (
                          <div className="flex items-center space-x-1 text-slate-400 shrink-0">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })}</span>
                          </div>
                        )}
                      </div>

                      {/* Quick Status Select */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                      >
                        <select
                          value={task.status}
                          onChange={(e) => handleQuickStatusChange(task, e.target.value)}
                          className="bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 rounded-sm text-[10px] py-0.5 px-1 font-semibold text-slate-600 dark:text-white focus:outline-none"
                        >
                          <option value="BACKLOG">Backlog</option>
                          <option value="TODO">To Do</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="DONE">Done</option>
                        </select>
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
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Action Task">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormInput
            label="Task Title *"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design user validation survey"
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize the action details and deliverables..."
              rows={2}
              className="block w-full px-3 py-2 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="BACKLOG">Backlog</option>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="Assignee Name"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="e.g. Sarah Connor"
            />

            <DateInput
              label="Due Date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              onBlur={() => handleBlurDate(dueDate, false)}
              error={dateError}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
              Link to Roadmap Milestone
            </label>
            <select
              value={milestoneId}
              onChange={(e) => setMilestoneId(e.target.value)}
              className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              <option value="">No Milestone Linked</option>
              {milestones.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2">
            <Button type="submit" isLoading={isLoading} className="w-full">
              Create Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Drawer */}
      {selectedTask && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-600/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit Task: ${selectedTask.title}`}
        >
          <div
            className="fixed inset-0"
            onClick={() => setSelectedTask(null)}
            aria-hidden="true"
          />
          <div className="bg-white dark:bg-black w-full max-w-xl h-full flex flex-col shadow-2xl animate-slide-in overflow-hidden transition-colors border-l border-slate-200 dark:border-zinc-800 z-10">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-black">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider truncate">
                Edit Task: {selectedTask.title}
              </h3>
              <button
                onClick={() => setSelectedTask(null)}
                aria-label="Close edit task drawer"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="flex-1 overflow-y-auto p-6 space-y-6">
              <FormInput
                label="Task Title"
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
                    <option value="BACKLOG">Backlog</option>
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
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
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  label="Assignee Name"
                  value={editAssignee}
                  onChange={(e) => setEditAssignee(e.target.value)}
                />

                <DateInput
                  label="Due Date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  onBlur={() => handleBlurDate(editDueDate, true)}
                  error={editDateError}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">
                  Link to Roadmap Milestone
                </label>
                <select
                  value={editMilestoneId}
                  onChange={(e) => setEditMilestoneId(e.target.value)}
                  className="mt-1 block w-full px-3 py-2.5 border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                >
                  <option value="">No Milestone Linked</option>
                  {milestones.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedTask._id)}
                  className="flex items-center space-x-1.5 px-3 py-2 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 font-semibold rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs transition focus:outline-none"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete Task</span>
                </button>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setSelectedTask(null)}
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
export default TasksPage;
