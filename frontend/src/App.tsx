import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import IdeaLab from './pages/IdeaLab'
import ProjectManagement from './pages/ProjectManagement'
import TeamManagement from './pages/TeamManagement'
import FundraisingHub from './pages/FundraisingHub'
import MarketingHub from './pages/MarketingHub'
import FounderNetwork from './pages/FounderNetwork'
import KnowledgeBase from './pages/KnowledgeBase'

function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ideas" element={<IdeaLab />} />
        <Route path="/projects" element={<ProjectManagement />} />
        <Route path="/team" element={<TeamManagement />} />
        <Route path="/fundraising" element={<FundraisingHub />} />
        <Route path="/marketing" element={<MarketingHub />} />
        <Route path="/network" element={<FounderNetwork />} />
        <Route path="/knowledge" element={<KnowledgeBase />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppLayout>
  )
}

export default App
