import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Founder {
  id: string
  name: string
  startup: string
  role: string
  stage: string
  industry: string
  location: string
  avatar: string
  bio: string
  skills: string[]
  lookingFor: string[]
  connections: number
  isConnected: boolean
}

interface NetworkState {
  founders: Founder[]
  mentors: Founder[]
  events: Array<{
    id: string
    name: string
    date: string
    location: string
    type: string
    attendees: number
  }>
}

const initialState: NetworkState = {
  founders: [
    { id: 'f1', name: 'Maya Patel', startup: 'DataSync AI', role: 'CEO', stage: 'Seed', industry: 'AI/ML', location: 'San Francisco, CA', avatar: 'MP', bio: 'Building the future of enterprise data synchronization with AI.', skills: ['ML Engineering', 'Product', 'B2B Sales'], lookingFor: ['CTO', 'Investors'], connections: 234, isConnected: false },
    { id: 'f2', name: 'Kai Nguyen', startup: 'GreenRoute', role: 'CTO', stage: 'Pre-Seed', industry: 'CleanTech', location: 'Austin, TX', avatar: 'KN', bio: 'Optimizing supply chains for net-zero with real-time carbon tracking.', skills: ['Backend', 'IoT', 'Climate Tech'], lookingFor: ['Co-founder', 'Advisors'], connections: 89, isConnected: true },
    { id: 'f3', name: 'Sofia Reyes', startup: 'MindShift', role: 'CPO', stage: 'Series A', industry: 'Mental Health', location: 'New York, NY', avatar: 'SR', bio: 'Making mental health care accessible and affordable for everyone.', skills: ['Product Design', 'Healthcare', 'User Research'], lookingFor: ['Engineers', 'Partnerships'], connections: 512, isConnected: false },
    { id: 'f4', name: 'Liam O\'Brien', startup: 'Cartographer', role: 'CEO', stage: 'Seed', industry: 'PropTech', location: 'Chicago, IL', avatar: 'LO', bio: 'AI-powered commercial real estate analytics platform.', skills: ['Sales', 'Real Estate', 'Data Analytics'], lookingFor: ['Investors', 'Design Lead'], connections: 178, isConnected: true },
  ],
  mentors: [
    { id: 'm1', name: 'Dr. Rachel Cohen', startup: 'Former Stripe', role: 'Advisor & Angel', stage: 'All Stages', industry: 'FinTech, SaaS', location: 'Seattle, WA', avatar: 'RC', bio: '20 years in fintech. Helped 40+ startups from 0 to $10M ARR.', skills: ['Fundraising', 'GTM', 'Scaling'], lookingFor: [], connections: 1240, isConnected: false },
    { id: 'm2', name: 'Ben Thompson', startup: 'Ex-YC Partner', role: 'Mentor & Investor', stage: 'Pre-Seed, Seed', industry: 'B2B SaaS', location: 'Mountain View, CA', avatar: 'BT', bio: 'YC W\'18. Built and sold two SaaS companies. Now helping founders.', skills: ['Product-Market Fit', 'Growth', 'B2B'], lookingFor: [], connections: 890, isConnected: true },
  ],
  events: [
    { id: 'e1', name: 'Startup Pitch Night', date: '2026-09-10', location: 'SF Bay Area', type: 'In-Person', attendees: 120 },
    { id: 'e2', name: 'Global Founder Summit', date: '2026-09-20', location: 'Virtual', type: 'Online', attendees: 2400 },
    { id: 'e3', name: 'AI & ML for Startups Workshop', date: '2026-10-05', location: 'New York, NY', type: 'In-Person', attendees: 80 },
  ],
}

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    toggleConnection: (state, action: PayloadAction<string>) => {
      const founder = state.founders.find(f => f.id === action.payload) || state.mentors.find(m => m.id === action.payload)
      if (founder) {
        founder.isConnected = !founder.isConnected
        founder.connections += founder.isConnected ? 1 : -1
      }
    },
  },
})

export const { toggleConnection } = networkSlice.actions
export default networkSlice.reducer
