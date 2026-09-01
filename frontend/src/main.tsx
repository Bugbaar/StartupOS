import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider, useSelector } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { store } from './store'
import { RootState } from './store'
import './index.css'

/** Reads theme from Redux and adapts Toaster styles accordingly */
function ThemedToaster() {
  const theme = useSelector((s: RootState) => s.ui.theme)
  const isDark = theme === 'dark'
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: isDark ? '#1E293B' : '#FFFFFF',
          color: isDark ? '#F8FAFC' : '#0F172A',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #E2E8F0',
          borderRadius: '0.75rem',
          fontSize: '0.875rem',
          boxShadow: isDark
            ? '0 8px 32px rgba(0,0,0,0.4)'
            : '0 8px 32px rgba(0,0,0,0.1)',
        },
        success: {
          iconTheme: {
            primary: isDark ? '#34D399' : '#10B981',
            secondary: isDark ? '#111827' : '#fff',
          },
        },
        error: {
          iconTheme: {
            primary: isDark ? '#F87171' : '#EF4444',
            secondary: isDark ? '#111827' : '#fff',
          },
        },
      }}
    />
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <ThemedToaster />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
)
