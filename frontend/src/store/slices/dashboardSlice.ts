import { createSlice } from '@reduxjs/toolkit'

interface DashboardState {
  kpis: {
    mrr: number
    mrrGrowth: number
    users: number
    usersGrowth: number
    churnRate: number
    nps: number
    runway: number
    burnRate: number
  }
  revenueData: Array<{ month: string; mrr: number; arr: number; customers: number }>
  activityFeed: Array<{ id: string; type: string; message: string; time: string; icon: string }>
}

const initialState: DashboardState = {
  kpis: {
    mrr: 24800,
    mrrGrowth: 18.4,
    users: 1247,
    usersGrowth: 12.1,
    churnRate: 2.1,
    nps: 67,
    runway: 14,
    burnRate: 45000,
  },
  revenueData: [
    { month: 'Mar', mrr: 8200, arr: 98400, customers: 612 },
    { month: 'Apr', mrr: 10500, arr: 126000, customers: 728 },
    { month: 'May', mrr: 13800, arr: 165600, customers: 854 },
    { month: 'Jun', mrr: 16200, arr: 194400, customers: 967 },
    { month: 'Jul', mrr: 20900, arr: 250800, customers: 1098 },
    { month: 'Aug', mrr: 24800, arr: 297600, customers: 1247 },
  ],
  activityFeed: [
    { id: 'a1', type: 'investor', message: 'James Park (First Round) requested cap table', time: '2 hours ago', icon: '💰' },
    { id: 'a2', type: 'product', message: 'Sprint 7 is 72% complete', time: '4 hours ago', icon: '🚀' },
    { id: 'a3', type: 'team', message: 'Casey Chen marked as Away', time: '6 hours ago', icon: '👥' },
    { id: 'a4', type: 'growth', message: 'MRR crossed $24K milestone!', time: '1 day ago', icon: '📈' },
    { id: 'a5', type: 'idea', message: 'Remote Team Wellness idea validated (91%)', time: '2 days ago', icon: '💡' },
    { id: 'a6', type: 'marketing', message: 'Google Ads campaign went live', time: '3 days ago', icon: '📢' },
  ],
}

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
})

export default dashboardSlice.reducer
