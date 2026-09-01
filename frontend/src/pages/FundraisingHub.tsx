import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { TrendingUp, Plus, DollarSign, Target, CheckCircle, Clock, XCircle, Mail } from 'lucide-react'
import { RootState } from '../store'
import { updateInvestorStatus, selectInvestor } from '../store/slices/fundraisingSlice'
import type { Investor } from '../store/slices/fundraisingSlice'
import PageHeader from '../components/ui/PageHeader'
import toast from 'react-hot-toast'

const PIPELINE_STAGES: Investor['status'][] = ['prospect', 'contacted', 'meeting', 'due-diligence', 'term-sheet', 'closed', 'passed']

const stageConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  prospect:       { label: 'Prospect',       color: '#64748b', icon: <Target className="w-3.5 h-3.5" /> },
  contacted:      { label: 'Contacted',      color: 'var(--primary)',   icon: <Mail className="w-3.5 h-3.5" /> },
  meeting:        { label: 'Meeting',        color: '#f59e0b', icon: <Clock className="w-3.5 h-3.5" /> },
  'due-diligence':{ label: 'Due Diligence',  color: '#8b5cf6', icon: <CheckCircle className="w-3.5 h-3.5" /> },
  'term-sheet':   { label: 'Term Sheet',     color: '#06b6d4', icon: <DollarSign className="w-3.5 h-3.5" /> },
  closed:         { label: 'Closed ✓',       color: 'var(--success)',   icon: <CheckCircle className="w-3.5 h-3.5" /> },
  passed:         { label: 'Passed',         color: 'var(--error)',     icon: <XCircle className="w-3.5 h-3.5" /> },
}

const interestDot = (interest: string) => {
  const colors: Record<string, string> = { high: '#10b981', medium: '#f59e0b', low: '#ef4444' }
  return <span className="w-2 h-2 rounded-full inline-block" style={{ background: colors[interest] }} />
}

export default function FundraisingHub() {
  const dispatch = useDispatch()
  const { investors, round, selectedInvestor } = useSelector((s: RootState) => s.fundraising)
  const [stageFilter, setStageFilter] = useState<string>('all')

  const filtered      = investors.filter(i => stageFilter === 'all' || i.status === stageFilter)
  const totalCommitted = investors.filter(i => ['term-sheet', 'closed'].includes(i.status)).length
  const fundraisingPct = Math.round(((round.raised + round.committed) / round.target) * 100)

  return (
    <div>
      <PageHeader
        title="Fundraising Hub"
        subtitle="Manage your investor pipeline and track your round."
        icon={<TrendingUp className="w-6 h-6" />}
        iconColor="#ec4899"
      >
        <button id="fundraising-add-btn" className="btn-primary" onClick={() => toast.success('Add investor form coming soon!')}>
          <Plus className="w-4 h-4" /> Add Investor
        </button>
      </PageHeader>

      {/* Round Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className="lg:col-span-2 section-card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{round.stage} · {round.type}</div>
              <div className="text-3xl font-bold gradient-text-blue font-display mt-1">
                ${((round.raised + round.committed) / 1000).toFixed(0)}K
                <span className="text-lg font-normal" style={{ color: 'var(--text-muted)' }}> / ${(round.target / 1000).toFixed(0)}K</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold font-display" style={{ color: 'var(--text)' }}>{fundraisingPct}%</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>funded</div>
            </div>
          </div>
          <div className="progress-bar h-3 rounded-full mb-2">
            <div className="progress-fill h-full rounded-full" style={{ width: `${fundraisingPct}%` }} />
          </div>
          <div className="flex justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>Raised: <span style={{ color: 'var(--text)' }}>${round.raised.toLocaleString()}</span></span>
            <span>Committed: <span style={{ color: 'var(--success)' }}>${round.committed.toLocaleString()}</span></span>
            <span>Target: <span style={{ color: 'var(--text)' }}>${round.target.toLocaleString()}</span></span>
          </div>
        </div>

        {[
          { label: 'Active Investors',    value: investors.filter(i => !['passed'].includes(i.status)).length, color: 'var(--primary)', icon: <Target className="w-5 h-5" /> },
          { label: 'Term Sheet / Closed', value: totalCommitted,                                                                         color: 'var(--success)', icon: <CheckCircle className="w-5 h-5" /> },
          { label: 'Days to Deadline',    value: Math.ceil((new Date(round.deadline).getTime() - Date.now()) / 86400000),                color: '#f97316', icon: <Clock className="w-5 h-5" /> },
        ].map(stat => (
          <div key={stat.label} className="stat-card">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ background: `${stat.color}18`, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="text-2xl font-bold font-display" style={{ color: 'var(--text)' }}>{stat.value}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Pipeline stage filter */}
      <div className="section-card mb-6 overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          <button
            id="fundraising-filter-all"
            onClick={() => setStageFilter('all')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: stageFilter === 'all' ? 'var(--primary-bg)' : 'transparent',
              color:      stageFilter === 'all' ? 'var(--primary)' : 'var(--text-secondary)',
              border:     stageFilter === 'all' ? '1px solid var(--primary-border)' : '1px solid transparent',
            }}
          >
            All ({investors.length})
          </button>
          {PIPELINE_STAGES.map(stage => {
            const count = investors.filter(i => i.status === stage).length
            const cfg   = stageConfig[stage]
            return (
              <button
                key={stage}
                id={`fundraising-filter-${stage}`}
                onClick={() => setStageFilter(stage)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: stageFilter === stage ? 'var(--primary-bg)' : 'transparent',
                  color:      stageFilter === stage ? 'var(--text)' : 'var(--text-secondary)',
                  border:     stageFilter === stage ? '1px solid var(--primary-border)' : '1px solid transparent',
                }}
              >
                <span style={{ color: cfg.color }}>{cfg.icon}</span>
                {cfg.label} ({count})
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex gap-6">
        {/* Investor table */}
        <div className="flex-1 section-card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Investor', 'Type', 'Check Size', 'Interest', 'Stage', 'Last Contact', ''].map((h, i) => (
                  <th key={i} className="text-left px-5 py-3 text-xs uppercase tracking-wider font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(investor => {
                const cfg = stageConfig[investor.status]
                return (
                  <tr
                    key={investor.id}
                    id={`investor-row-${investor.id}`}
                    className="table-row cursor-pointer"
                    style={selectedInvestor?.id === investor.id ? { background: 'var(--primary-bg)' } : {}}
                    onClick={() => dispatch(selectInvestor(selectedInvestor?.id === investor.id ? null : investor))}
                  >
                    <td className="px-5 py-3">
                      <div className="font-medium" style={{ color: 'var(--text)' }}>{investor.name}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{investor.firm}</div>
                    </td>
                    <td className="px-5 py-3"><span className="badge badge-purple">{investor.type}</span></td>
                    <td className="px-5 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{investor.checkSize}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5">
                        {interestDot(investor.interest)}
                        <span className="capitalize text-xs" style={{ color: 'var(--text-secondary)' }}>{investor.interest}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: cfg.color }}>
                        {cfg.icon} {cfg.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>{investor.lastContact}</td>
                    <td className="px-5 py-3">
                      <button
                        id={`investor-advance-${investor.id}`}
                        className="text-xs font-medium transition-colors"
                        style={{ color: 'var(--primary)' }}
                        onClick={e => {
                          e.stopPropagation()
                          const idx = PIPELINE_STAGES.indexOf(investor.status)
                          if (idx < PIPELINE_STAGES.length - 2) {
                            dispatch(updateInvestorStatus({ id: investor.id, status: PIPELINE_STAGES[idx + 1] }))
                            toast.success('Stage updated!')
                          }
                        }}
                      >
                        Advance
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Investor detail panel */}
        {selectedInvestor && (
          <div className="w-72 shrink-0 section-card h-fit animate-slide-in-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold" style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)' }}>
                {selectedInvestor.name.split(' ').map((n: string) => n[0]).join('')}
              </div>
              <div>
                <div className="font-bold" style={{ color: 'var(--text)' }}>{selectedInvestor.name}</div>
                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{selectedInvestor.firm}</div>
              </div>
            </div>

            <div className="space-y-3 text-sm mb-4">
              {[
                { label: 'Type',        node: <span className="badge badge-purple">{selectedInvestor.type}</span> },
                { label: 'Check Size',  node: <span style={{ color: 'var(--text)' }} className="font-medium">{selectedInvestor.checkSize}</span> },
                { label: 'Focus Stage', node: <span style={{ color: 'var(--text-secondary)' }}>{selectedInvestor.stage}</span> },
                { label: 'Interest',    node: <div className="flex items-center gap-1.5">{interestDot(selectedInvestor.interest)}<span className="capitalize" style={{ color: 'var(--text-secondary)' }}>{selectedInvestor.interest}</span></div> },
              ].map(row => (
                <div key={row.label} className="flex justify-between items-center">
                  <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                  {row.node}
                </div>
              ))}
            </div>

            <div className="divider" />

            <div className="mb-4">
              <div className="text-xs uppercase tracking-wider font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>Notes</div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{selectedInvestor.notes}</p>
            </div>

            <div className="space-y-2">
              <button id="investor-followup-btn" className="btn-primary w-full text-xs" onClick={() => toast.success('Email drafted!')}>
                <Mail className="w-3.5 h-3.5" /> Send Follow-up
              </button>
              <button id="investor-close-btn" className="btn-ghost w-full text-xs" onClick={() => dispatch(selectInvestor(null))}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
