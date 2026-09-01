import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Campaign {
  id: string
  name: string
  type: 'email' | 'social' | 'paid' | 'seo' | 'content'
  status: 'draft' | 'active' | 'paused' | 'completed'
  reach: number
  conversions: number
  spend: number
  startDate: string
  endDate: string
  channel: string
}

interface MarketingState {
  campaigns: Campaign[]
  metrics: {
    totalReach: number
    totalConversions: number
    totalSpend: number
    conversionRate: number
    cac: number
  }
}

const initialState: MarketingState = {
  campaigns: [
    { id: 'c1', name: 'Product Hunt Launch', type: 'social', status: 'completed', reach: 12400, conversions: 340, spend: 0, startDate: '2026-08-01', endDate: '2026-08-03', channel: 'Product Hunt' },
    { id: 'c2', name: 'Founder Newsletter #12', type: 'email', status: 'completed', reach: 4200, conversions: 89, spend: 150, startDate: '2026-08-15', endDate: '2026-08-15', channel: 'Email' },
    { id: 'c3', name: 'Google Ads - B2B SaaS', type: 'paid', status: 'active', reach: 35000, conversions: 128, spend: 4500, startDate: '2026-08-20', endDate: '2026-09-20', channel: 'Google Ads' },
    { id: 'c4', name: 'LinkedIn Thought Leadership', type: 'content', status: 'active', reach: 8700, conversions: 45, spend: 0, startDate: '2026-08-01', endDate: '2026-09-30', channel: 'LinkedIn' },
    { id: 'c5', name: 'SEO Blog Series - Startup Tools', type: 'seo', status: 'active', reach: 15200, conversions: 210, spend: 800, startDate: '2026-07-01', endDate: '2026-12-31', channel: 'Blog/SEO' },
  ],
  metrics: {
    totalReach: 75500,
    totalConversions: 812,
    totalSpend: 5450,
    conversionRate: 1.08,
    cac: 6.71,
  },
}

const marketingSlice = createSlice({
  name: 'marketing',
  initialState,
  reducers: {
    addCampaign: (state, action: PayloadAction<Campaign>) => {
      state.campaigns.unshift(action.payload)
    },
    updateCampaignStatus: (state, action: PayloadAction<{ id: string; status: Campaign['status'] }>) => {
      const campaign = state.campaigns.find(c => c.id === action.payload.id)
      if (campaign) campaign.status = action.payload.status
    },
  },
})

export const { addCampaign, updateCampaignStatus } = marketingSlice.actions
export default marketingSlice.reducer
