import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Task {
  id: string
  title: string
  assignee: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'todo' | 'in-progress' | 'review' | 'done'
  dueDate: string
  tags: string[]
}

export interface Sprint {
  id: string
  name: string
  startDate: string
  endDate: string
  goal: string
  status: 'active' | 'completed' | 'planned'
  progress: number
}

export interface Project {
  id: string
  name: string
  description: string
  status: 'active' | 'paused' | 'completed'
  progress: number
  team: string[]
  dueDate: string
  tasks: Task[]
  sprints: Sprint[]
  color: string
}

interface ProjectState {
  projects: Project[]
  selectedProject: Project | null
  view: 'kanban' | 'list' | 'roadmap'
}

const initialProjects: Project[] = [
  {
    id: '1',
    name: 'TechVault MVP',
    description: 'Core product development - authentication, dashboard, and API layer.',
    status: 'active',
    progress: 68,
    team: ['Alex J.', 'Priya K.', 'Sam L.'],
    dueDate: '2026-10-15',
    color: '#3b82f6',
    sprints: [
      { id: 's1', name: 'Sprint 7', startDate: '2026-08-26', endDate: '2026-09-08', goal: 'Complete API layer & authentication', status: 'active', progress: 72 },
      { id: 's2', name: 'Sprint 8', startDate: '2026-09-09', endDate: '2026-09-22', goal: 'Build dashboard & analytics', status: 'planned', progress: 0 },
    ],
    tasks: [
      { id: 't1', title: 'Design auth flow wireframes', assignee: 'Priya K.', priority: 'high', status: 'done', dueDate: '2026-08-28', tags: ['Design'] },
      { id: 't2', title: 'Implement JWT authentication', assignee: 'Sam L.', priority: 'critical', status: 'in-progress', dueDate: '2026-09-02', tags: ['Backend'] },
      { id: 't3', title: 'Build onboarding flow', assignee: 'Alex J.', priority: 'high', status: 'todo', dueDate: '2026-09-05', tags: ['Frontend'] },
      { id: 't4', title: 'Write API documentation', assignee: 'Sam L.', priority: 'medium', status: 'todo', dueDate: '2026-09-08', tags: ['Docs'] },
      { id: 't5', title: 'Set up CI/CD pipeline', assignee: 'Alex J.', priority: 'medium', status: 'review', dueDate: '2026-09-01', tags: ['DevOps'] },
    ],
  },
  {
    id: '2',
    name: 'Marketing Website Redesign',
    description: 'Complete overhaul of landing page with new brand identity.',
    status: 'active',
    progress: 35,
    team: ['Priya K.', 'Jordan M.'],
    dueDate: '2026-09-30',
    color: '#8b5cf6',
    sprints: [
      { id: 's3', name: 'Sprint 1', startDate: '2026-09-01', endDate: '2026-09-14', goal: 'New design system and hero section', status: 'active', progress: 35 },
    ],
    tasks: [
      { id: 't6', title: 'Create new brand guidelines', assignee: 'Priya K.', priority: 'high', status: 'in-progress', dueDate: '2026-09-05', tags: ['Design'] },
      { id: 't7', title: 'Build hero section', assignee: 'Jordan M.', priority: 'high', status: 'todo', dueDate: '2026-09-10', tags: ['Frontend'] },
    ],
  },
]

const initialState: ProjectState = {
  projects: initialProjects,
  selectedProject: initialProjects[0],
  view: 'kanban',
}

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    selectProject: (state, action: PayloadAction<Project>) => {
      state.selectedProject = action.payload
    },
    setView: (state, action: PayloadAction<'kanban' | 'list' | 'roadmap'>) => {
      state.view = action.payload
    },
    moveTask: (state, action: PayloadAction<{ projectId: string; taskId: string; status: Task['status'] }>) => {
      const project = state.projects.find(p => p.id === action.payload.projectId)
      if (project) {
        const task = project.tasks.find(t => t.id === action.payload.taskId)
        if (task) task.status = action.payload.status
      }
      if (state.selectedProject?.id === action.payload.projectId) {
        const task = state.selectedProject.tasks.find(t => t.id === action.payload.taskId)
        if (task) task.status = action.payload.status
      }
    },
    addTask: (state, action: PayloadAction<{ projectId: string; task: Task }>) => {
      const project = state.projects.find(p => p.id === action.payload.projectId)
      if (project) project.tasks.push(action.payload.task)
    },
    addProject: (state, action: PayloadAction<Project>) => {
      state.projects.unshift(action.payload)
    },
  },
})

export const { selectProject, setView, moveTask, addTask, addProject } = projectSlice.actions
export default projectSlice.reducer
