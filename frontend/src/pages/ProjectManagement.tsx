import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { FolderKanban, Plus, Calendar, Flag, User, ArrowRight } from 'lucide-react'
import { RootState } from '../store'
import { selectProject, setView, moveTask } from '../store/slices/projectSlice'
import type { Task } from '../store/slices/projectSlice'
import PageHeader from '../components/ui/PageHeader'
import toast from 'react-hot-toast'

const priorityColors: Record<string, string> = {
  low: '#64748b',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
}

const COLUMNS: { id: Task['status']; label: string; color: string }[] = [
  { id: 'todo',        label: 'To Do',       color: '#64748b' },
  { id: 'in-progress', label: 'In Progress',  color: 'var(--primary)' },
  { id: 'review',      label: 'Review',       color: '#f59e0b' },
  { id: 'done',        label: 'Done',         color: 'var(--success)' },
]

export default function ProjectManagement() {
  const dispatch = useDispatch()
  const { projects, selectedProject, view } = useSelector((s: RootState) => s.projects)
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)

  const handleDragStart = (task: Task) => setDraggedTask(task)
  const handleDrop = (status: Task['status']) => {
    if (!draggedTask || !selectedProject) return
    dispatch(moveTask({ projectId: selectedProject.id, taskId: draggedTask.id, status }))
    toast.success(`Task moved to ${status.replace('-', ' ')}`)
    setDraggedTask(null)
  }

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="Plan, build, and ship with your team."
        icon={<FolderKanban className="w-6 h-6" />}
        iconColor="#8b5cf6"
      >
        <div className="flex gap-2">
          {(['kanban', 'list', 'roadmap'] as const).map(v => (
            <button
              key={v}
              id={`project-view-${v}`}
              onClick={() => dispatch(setView(v))}
              className="px-3 py-1.5 text-xs font-medium rounded-lg transition-all capitalize"
              style={{
                background:   view === v ? 'rgba(139,92,246,0.15)' : 'var(--primary-bg)',
                color:        view === v ? '#a78bfa' : 'var(--text-secondary)',
                border:       view === v ? '1px solid rgba(139,92,246,0.3)' : '1px solid var(--border)',
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="flex gap-6">
        {/* Sidebar – project list */}
        <div className="w-56 shrink-0 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>Projects</div>
          {projects.map(proj => (
            <button
              key={proj.id}
              id={`project-item-${proj.id}`}
              onClick={() => dispatch(selectProject(proj))}
              className="w-full text-left p-3 rounded-xl transition-all"
              style={{
                background:   selectedProject?.id === proj.id ? 'var(--sidebar-item-active-bg)' : 'var(--bg-alt, var(--card))',
                border:       selectedProject?.id === proj.id ? '1px solid var(--primary-border)' : '1px solid var(--border)',
              }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: proj.color }} />
                <span className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{proj.name}</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${proj.progress}%`, background: `linear-gradient(90deg, ${proj.color}88, ${proj.color})` }} />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{proj.progress}%</span>
                <span className="text-xs" style={{ color: proj.status === 'active' ? 'var(--success)' : 'var(--text-muted)' }}>{proj.status}</span>
              </div>
            </button>
          ))}
          <button
            id="project-new-btn"
            className="w-full p-3 rounded-xl text-xs flex items-center justify-center gap-1 transition-all"
            style={{ border: '1px dashed var(--border)', color: 'var(--text-muted)' }}
            onClick={() => toast.success('Create project dialog coming soon!')}
          >
            <Plus className="w-3 h-3" /> New Project
          </button>
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {selectedProject && (
            <>
              {/* Project header */}
              <div className="section-card mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ background: selectedProject.color }} />
                  <h2 className="font-bold text-lg font-display" style={{ color: 'var(--text)' }}>{selectedProject.name}</h2>
                  <span className="badge badge-green">{selectedProject.status}</span>
                  <span className="text-sm ml-auto" style={{ color: 'var(--text-muted)' }}>Due: {selectedProject.dueDate}</span>
                </div>
                <p className="text-sm mt-2 ml-6" style={{ color: 'var(--text-secondary)' }}>{selectedProject.description}</p>

                {selectedProject.sprints.filter(s => s.status === 'active').map(sprint => (
                  <div key={sprint.id} className="mt-3 ml-6 p-3 rounded-xl" style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-border)' }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>{sprint.name}</span>
                      <span className="badge badge-blue">{sprint.progress}%</span>
                    </div>
                    <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>{sprint.goal}</p>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${sprint.progress}%` }} />
                    </div>
                    <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      <span>{sprint.startDate}</span>
                      <span>{sprint.endDate}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Kanban Board */}
              {view === 'kanban' && (
                <div className="grid grid-cols-4 gap-3">
                  {COLUMNS.map(col => {
                    const tasks = selectedProject.tasks.filter(t => t.status === col.id)
                    return (
                      <div
                        key={col.id}
                        className="rounded-xl flex flex-col"
                        style={{ background: 'var(--bg-alt, var(--card))', border: '1px solid var(--border)' }}
                        onDragOver={e => e.preventDefault()}
                        onDrop={() => handleDrop(col.id)}
                      >
                        <div className="p-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: col.color }} />
                            <span className="text-xs font-semibold" style={{ color: 'var(--text)' }}>{col.label}</span>
                          </div>
                          <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ color: 'var(--text-muted)', background: 'var(--primary-bg)' }}>{tasks.length}</span>
                        </div>
                        <div className="p-2 space-y-2 flex-1 min-h-32">
                          {tasks.map(task => (
                            <div
                              key={task.id}
                              draggable
                              onDragStart={() => handleDragStart(task)}
                              className="kanban-card"
                            >
                              <div className="flex items-start justify-between gap-1 mb-2">
                                <span className="text-xs font-medium leading-snug" style={{ color: 'var(--text)' }}>{task.title}</span>
                                <Flag className="w-3 h-3 shrink-0 mt-0.5" style={{ color: priorityColors[task.priority] }} />
                              </div>
                              {task.tags.map(tag => (
                                <span key={tag} className="text-xs px-1.5 py-0.5 rounded mr-1" style={{ background: 'var(--primary-bg)', color: 'var(--text-secondary)' }}>{tag}</span>
                              ))}
                              <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                                  <User className="w-3 h-3" />
                                  <span>{task.assignee.split(' ')[0]}</span>
                                </div>
                                <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                                  <Calendar className="w-3 h-3" />
                                  <span>{task.dueDate.split('-').slice(1).join('/')}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* List View */}
              {view === 'list' && (
                <div className="section-card overflow-hidden p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        {['Task', 'Assignee', 'Priority', 'Status', 'Due'].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-wider font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {selectedProject.tasks.map(task => (
                        <tr key={task.id} className="table-row">
                          <td className="px-4 py-3 font-medium" style={{ color: 'var(--text)' }}>{task.title}</td>
                          <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>{task.assignee}</td>
                          <td className="px-4 py-3">
                            <span className="flex items-center gap-1" style={{ color: priorityColors[task.priority] }}>
                              <Flag className="w-3 h-3" /> {task.priority}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`badge ${task.status === 'done' ? 'badge-green' : task.status === 'in-progress' ? 'badge-blue' : task.status === 'review' ? 'badge-orange' : 'badge-purple'}`}>
                              {task.status.replace('-', ' ')}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{task.dueDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Roadmap View */}
              {view === 'roadmap' && (
                <div className="space-y-4">
                  {selectedProject.sprints.map(sprint => (
                    <div key={sprint.id} className="section-card">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold" style={{ color: 'var(--text)' }}>{sprint.name}</h3>
                          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{sprint.goal}</p>
                        </div>
                        <span className={`badge ${sprint.status === 'active' ? 'badge-green' : sprint.status === 'completed' ? 'badge-blue' : 'badge-purple'}`}>
                          {sprint.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                        <Calendar className="w-3 h-3" />
                        {sprint.startDate} <ArrowRight className="w-3 h-3" /> {sprint.endDate}
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${sprint.progress}%` }} />
                      </div>
                      <div className="text-right text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sprint.progress}% complete</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
