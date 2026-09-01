import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import ideaReducer from './slices/ideaSlice'
import projectReducer from './slices/projectSlice'
import teamReducer from './slices/teamSlice'
import fundraisingReducer from './slices/fundraisingSlice'
import marketingReducer from './slices/marketingSlice'
import networkReducer from './slices/networkSlice'
import dashboardReducer from './slices/dashboardSlice'
import uiReducer from './slices/uiSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ideas: ideaReducer,
    projects: projectReducer,
    team: teamReducer,
    fundraising: fundraisingReducer,
    marketing: marketingReducer,
    network: networkReducer,
    dashboard: dashboardReducer,
    ui: uiReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
