import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface User {
  id: string
  name: string
  email: string
  avatar: string
  role: string
  startup: string
  plan: 'free' | 'pro' | 'enterprise'
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
}

// Demo user
const demoUser: User = {
  id: '1',
  name: 'Alex Johnson',
  email: 'alex@techvault.io',
  avatar: 'AJ',
  role: 'CEO & Co-founder',
  startup: 'TechVault',
  plan: 'pro',
}

const initialState: AuthState = {
  user: demoUser,
  token: 'demo-token',
  isAuthenticated: true,
  loading: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user
      state.token = action.payload.token
      state.isAuthenticated = true
      state.loading = false
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
      }
    },
  },
})

export const { login, logout, setLoading, updateUser } = authSlice.actions
export default authSlice.reducer
