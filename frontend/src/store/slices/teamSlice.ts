import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface TeamMember {
  id: string
  name: string
  role: string
  department: string
  email: string
  avatar: string
  status: 'active' | 'remote' | 'away'
  joinDate: string
  skills: string[]
  performance: number
}

export interface HiringPipeline {
  id: string
  role: string
  applicants: number
  stage: string
  priority: 'high' | 'medium' | 'low'
  postedDate: string
}

interface TeamState {
  members: TeamMember[]
  hiring: HiringPipeline[]
  selectedMember: TeamMember | null
}

const initialState: TeamState = {
  members: [
    { id: '1', name: 'Alex Johnson', role: 'CEO & Co-founder', department: 'Leadership', email: 'alex@techvault.io', avatar: 'AJ', status: 'active', joinDate: '2025-01-01', skills: ['Strategy', 'Product', 'Fundraising'], performance: 95 },
    { id: '2', name: 'Priya Kumar', role: 'Lead Designer', department: 'Design', email: 'priya@techvault.io', avatar: 'PK', status: 'remote', joinDate: '2025-03-15', skills: ['Figma', 'UX Research', 'Brand'], performance: 88 },
    { id: '3', name: 'Sam Lee', role: 'Lead Engineer', department: 'Engineering', email: 'sam@techvault.io', avatar: 'SL', status: 'active', joinDate: '2025-02-01', skills: ['React', 'Node.js', 'AWS'], performance: 92 },
    { id: '4', name: 'Jordan Martinez', role: 'Growth Marketer', department: 'Marketing', email: 'jordan@techvault.io', avatar: 'JM', status: 'active', joinDate: '2025-06-01', skills: ['SEO', 'Paid Ads', 'Analytics'], performance: 79 },
    { id: '5', name: 'Casey Chen', role: 'Backend Engineer', department: 'Engineering', email: 'casey@techvault.io', avatar: 'CC', status: 'away', joinDate: '2025-08-01', skills: ['Python', 'MongoDB', 'Docker'], performance: 85 },
  ],
  hiring: [
    { id: 'h1', role: 'Senior Full-Stack Engineer', applicants: 34, stage: 'Technical Interview', priority: 'high', postedDate: '2026-08-10' },
    { id: 'h2', role: 'Product Designer', applicants: 28, stage: 'Portfolio Review', priority: 'high', postedDate: '2026-08-15' },
    { id: 'h3', role: 'DevOps Engineer', applicants: 12, stage: 'Screening', priority: 'medium', postedDate: '2026-08-22' },
    { id: 'h4', role: 'Content Marketing Manager', applicants: 45, stage: 'Final Round', priority: 'low', postedDate: '2026-08-01' },
  ],
  selectedMember: null,
}

const teamSlice = createSlice({
  name: 'team',
  initialState,
  reducers: {
    selectMember: (state, action: PayloadAction<TeamMember | null>) => {
      state.selectedMember = action.payload
    },
    addMember: (state, action: PayloadAction<TeamMember>) => {
      state.members.push(action.payload)
    },
    updateMemberStatus: (state, action: PayloadAction<{ id: string; status: TeamMember['status'] }>) => {
      const member = state.members.find(m => m.id === action.payload.id)
      if (member) member.status = action.payload.status
    },
  },
})

export const { selectMember, addMember, updateMemberStatus } = teamSlice.actions
export default teamSlice.reducer
