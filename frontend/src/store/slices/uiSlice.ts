import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UIState {
  sidebarCollapsed: boolean
  activeModule: string
  mobileMenuOpen: boolean
  theme: 'dark' | 'light'
  notificationsOpen: boolean
}

const initialState: UIState = {
  sidebarCollapsed: false,
  activeModule: 'dashboard',
  mobileMenuOpen: false,
  theme: 'dark',
  notificationsOpen: false,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed
    },
    setActiveModule: (state, action: PayloadAction<string>) => {
      state.activeModule = action.payload
    },
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen
    },
    closeMobileMenu: (state) => {
      state.mobileMenuOpen = false
    },
    toggleNotifications: (state) => {
      state.notificationsOpen = !state.notificationsOpen
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
    },
  },
})

export const { toggleSidebar, setActiveModule, toggleMobileMenu, closeMobileMenu, toggleNotifications, toggleTheme } = uiSlice.actions
export default uiSlice.reducer
