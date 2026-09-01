import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Idea {
  id: string
  title: string
  description: string
  category: string
  stage: 'raw' | 'researching' | 'validated' | 'building'
  validationScore: number
  tags: string[]
  createdAt: string
  upvotes: number
  comments: number
  marketSize: string
  problem: string
  solution: string
}

interface IdeaState {
  ideas: Idea[]
  selectedIdea: Idea | null
  filter: string
}

const initialIdeas: Idea[] = [
  {
    id: '1',
    title: 'AI-Powered Legal Document Analyzer',
    description: 'Use LLMs to parse and summarize complex legal contracts for SMBs who can\'t afford lawyers.',
    category: 'LegalTech',
    stage: 'validated',
    validationScore: 82,
    tags: ['AI', 'Legal', 'B2B', 'SaaS'],
    createdAt: '2026-08-15',
    upvotes: 47,
    comments: 12,
    marketSize: '$8.5B',
    problem: 'SMBs pay $300-500/hr for lawyers to review standard contracts.',
    solution: 'AI that reviews contracts in 30 seconds for $9/month.',
  },
  {
    id: '2',
    title: 'Carbon Credit Marketplace for SMEs',
    description: 'Enable small businesses to buy, sell, and offset carbon credits easily.',
    category: 'CleanTech',
    stage: 'researching',
    validationScore: 64,
    tags: ['Climate', 'Marketplace', 'B2B'],
    createdAt: '2026-08-20',
    upvotes: 31,
    comments: 8,
    marketSize: '$2.1B',
    problem: 'SMEs have no easy way to participate in carbon markets.',
    solution: 'A simplified marketplace with auto-calculated offsets.',
  },
  {
    id: '3',
    title: 'Remote Team Wellness Platform',
    description: 'Mental health and wellness tracking built specifically for remote startup teams.',
    category: 'HR Tech',
    stage: 'building',
    validationScore: 91,
    tags: ['Wellness', 'Remote', 'HR', 'SaaS'],
    createdAt: '2026-08-10',
    upvotes: 89,
    comments: 24,
    marketSize: '$15B',
    problem: '72% of remote workers report burnout within 6 months.',
    solution: 'Weekly check-ins, mood tracking, and team health dashboards.',
  },
  {
    id: '4',
    title: 'Micro-SaaS Revenue Intelligence',
    description: 'Track and benchmark MRR, churn, and LTV for bootstrapped SaaS founders.',
    category: 'FinTech',
    stage: 'raw',
    validationScore: 44,
    tags: ['SaaS', 'Analytics', 'Bootstrapped'],
    createdAt: '2026-08-28',
    upvotes: 15,
    comments: 3,
    marketSize: '$500M',
    problem: 'Bootstrappers lack affordable analytics tools.',
    solution: 'Simple revenue dashboard at $19/month.',
  },
]

const initialState: IdeaState = {
  ideas: initialIdeas,
  selectedIdea: null,
  filter: 'all',
}

const ideaSlice = createSlice({
  name: 'ideas',
  initialState,
  reducers: {
    addIdea: (state, action: PayloadAction<Idea>) => {
      state.ideas.unshift(action.payload)
    },
    updateIdea: (state, action: PayloadAction<Idea>) => {
      const idx = state.ideas.findIndex(i => i.id === action.payload.id)
      if (idx !== -1) state.ideas[idx] = action.payload
    },
    deleteIdea: (state, action: PayloadAction<string>) => {
      state.ideas = state.ideas.filter(i => i.id !== action.payload)
    },
    selectIdea: (state, action: PayloadAction<Idea | null>) => {
      state.selectedIdea = action.payload
    },
    setFilter: (state, action: PayloadAction<string>) => {
      state.filter = action.payload
    },
    upvoteIdea: (state, action: PayloadAction<string>) => {
      const idea = state.ideas.find(i => i.id === action.payload)
      if (idea) idea.upvotes++
    },
  },
})

export const { addIdea, updateIdea, deleteIdea, selectIdea, setFilter, upvoteIdea } = ideaSlice.actions
export default ideaSlice.reducer
