import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Investor {
  id: string
  name: string
  firm: string
  type: 'Angel' | 'VC' | 'Syndicate' | 'Corporate'
  stage: string
  checkSize: string
  status: 'prospect' | 'contacted' | 'meeting' | 'due-diligence' | 'term-sheet' | 'closed' | 'passed'
  lastContact: string
  notes: string
  linkedIn: string
  interest: 'low' | 'medium' | 'high'
}

export interface FundraisingRound {
  target: number
  raised: number
  committed: number
  currency: string
  type: string
  stage: string
  deadline: string
}

interface FundraisingState {
  investors: Investor[]
  round: FundraisingRound
  selectedInvestor: Investor | null
}

const initialState: FundraisingState = {
  round: {
    target: 2000000,
    raised: 750000,
    committed: 350000,
    currency: 'USD',
    type: 'SAFE',
    stage: 'Pre-Seed',
    deadline: '2026-12-31',
  },
  investors: [
    { id: 'i1', name: 'Sarah Chen', firm: 'Sequoia Capital', type: 'VC', stage: 'Pre-Seed, Seed', checkSize: '$250K–$1M', status: 'meeting', lastContact: '2026-08-28', notes: 'Very interested in AI angle. Wants to see traction metrics.', linkedIn: '#', interest: 'high' },
    { id: 'i2', name: 'Marcus Williams', firm: 'Independent Angel', type: 'Angel', stage: 'Pre-Seed', checkSize: '$25K–$100K', status: 'term-sheet', lastContact: '2026-08-25', notes: 'Committed $75K. Signed SAFE.', linkedIn: '#', interest: 'high' },
    { id: 'i3', name: 'Priya Anand', firm: 'Y Combinator Scouts', type: 'Syndicate', stage: 'Seed', checkSize: '$100K+', status: 'contacted', lastContact: '2026-08-20', notes: 'Intro via YC alumni network.', linkedIn: '#', interest: 'medium' },
    { id: 'i4', name: 'Tom Baker', firm: 'TechStars Ventures', type: 'VC', stage: 'Seed, Series A', checkSize: '$500K–$2M', status: 'prospect', lastContact: '2026-08-15', notes: 'Met at TechCrunch Disrupt.', linkedIn: '#', interest: 'medium' },
    { id: 'i5', name: 'Laura Kim', firm: 'Google Ventures', type: 'Corporate', stage: 'Series A', checkSize: '$1M+', status: 'passed', lastContact: '2026-08-10', notes: 'Too early stage for their thesis.', linkedIn: '#', interest: 'low' },
    { id: 'i6', name: 'James Park', firm: 'First Round Capital', type: 'VC', stage: 'Pre-Seed, Seed', checkSize: '$250K–$1M', status: 'due-diligence', lastContact: '2026-08-29', notes: 'Requested cap table and financials.', linkedIn: '#', interest: 'high' },
  ],
  selectedInvestor: null,
}

const fundraisingSlice = createSlice({
  name: 'fundraising',
  initialState,
  reducers: {
    updateInvestorStatus: (state, action: PayloadAction<{ id: string; status: Investor['status'] }>) => {
      const investor = state.investors.find(i => i.id === action.payload.id)
      if (investor) investor.status = action.payload.status
    },
    addInvestor: (state, action: PayloadAction<Investor>) => {
      state.investors.unshift(action.payload)
    },
    selectInvestor: (state, action: PayloadAction<Investor | null>) => {
      state.selectedInvestor = action.payload
    },
    updateRound: (state, action: PayloadAction<Partial<FundraisingRound>>) => {
      state.round = { ...state.round, ...action.payload }
    },
  },
})

export const { updateInvestorStatus, addInvestor, selectInvestor, updateRound } = fundraisingSlice.actions
export default fundraisingSlice.reducer
