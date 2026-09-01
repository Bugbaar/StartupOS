import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Users, Star, Mail, Briefcase, Search, UserPlus } from 'lucide-react'
import { RootState } from '../store'
import { selectMember } from '../store/slices/teamSlice'
import PageHeader from '../components/ui/PageHeader'
import toast from 'react-hot-toast'

const statusColors: Record<string, string> = {
  active: '#10b981',
  remote: 'var(--primary)',
  away:   '#f59e0b',
}

const deptColors: Record<string, string> = {
  Leadership:  '#ec4899',
  Engineering: '#6366F1',
  Design:      '#8b5cf6',
  Marketing:   '#f97316',
  HR:          '#10b981',
}

export default function TeamManagement() {
  const dispatch = useDispatch()
  const { members, hiring, selectedMember } = useSelector((s: RootState) => s.team)
  const [search, setSearch]   = useState('')
  const [tab,    setTab]      = useState<'team' | 'hiring'>('team')

  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.role.toLowerCase().includes(search.toLowerCase())
  )

  const priorityCounts = {
    high:   hiring.filter(h => h.priority === 'high').length,
    medium: hiring.filter(h => h.priority === 'medium').length,
    low:    hiring.filter(h => h.priority === 'low').length,
  }

  return (
    <div>
      <PageHeader
        title="Team"
        subtitle={`${members.length} team members · ${hiring.length} open roles`}
        icon={<Users className="w-6 h-6" />}
        iconColor="#10b981"
      >
        <button id="team-invite-btn" className="btn-primary" onClick={() => toast.success('Invite sent!')}>
          <UserPlus className="w-4 h-4" /> Invite Member
        </button>
      </PageHeader>

      {/* Tab Switch */}
      <div
        className="flex gap-1 p-1 rounded-xl w-fit mb-6"
        style={{ background: 'var(--primary-bg)', border: '1px solid var(--border)' }}
      >
        {(['team', 'hiring'] as const).map(t => (
          <button
            key={t}
            id={`team-tab-${t}`}
            onClick={() => setTab(t)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize"
            style={{
              background: tab === t ? 'var(--card)' : 'transparent',
              color:      tab === t ? 'var(--text)' : 'var(--text-secondary)',
              boxShadow:  tab === t ? '0 1px 4px var(--shadow-card)' : 'none',
            }}
          >
            {t === 'team' ? `Team (${members.length})` : `Hiring (${hiring.length})`}
          </button>
        ))}
      </div>

      {tab === 'team' && (
        <div className="flex gap-6">
          <div className="flex-1">
            <div className="relative mb-4 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input
                id="team-search"
                className="input-field pl-9"
                placeholder="Search team..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {/* Department summary */}
            <div className="flex flex-wrap gap-2 mb-5">
              {Object.entries(
                members.reduce<Record<string, number>>((acc, m) => { acc[m.department] = (acc[m.department] || 0) + 1; return acc }, {})
              ).map(([dept, count]) => (
                <div
                  key={dept}
                  className="badge"
                  style={{ background: `${deptColors[dept] || 'var(--primary)'}18`, color: deptColors[dept] || 'var(--primary)', border: `1px solid ${deptColors[dept] || 'var(--primary)'}30` }}
                >
                  {dept}: {count}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map(member => (
                <div
                  key={member.id}
                  id={`team-member-${member.id}`}
                  onClick={() => dispatch(selectMember(member))}
                  className="module-card cursor-pointer"
                  style={selectedMember?.id === member.id ? { border: '1px solid var(--primary-border)', background: 'var(--primary-bg)' } : {}}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="relative">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                        style={{ background: 'linear-gradient(135deg, var(--primary), #a855f7)' }}
                      >
                        {member.avatar}
                      </div>
                      <div
                        className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full"
                        style={{ background: statusColors[member.status] || '#64748b', border: '2px solid var(--card)' }}
                        title={member.status}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate" style={{ color: 'var(--text)' }}>{member.name}</div>
                      <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{member.role}</div>
                      <div className="mt-1">
                        <span
                          className="badge text-xs"
                          style={{ background: `${deptColors[member.department] || 'var(--primary)'}15`, color: deptColors[member.department] || 'var(--primary)', border: `1px solid ${deptColors[member.department] || 'var(--primary)'}25` }}
                        >
                          {member.department}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span style={{ color: 'var(--text-muted)' }}>Performance</span>
                      <span className="font-semibold" style={{ color: 'var(--text)' }}>{member.performance}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${member.performance}%`,
                          background: member.performance >= 85 ? 'linear-gradient(90deg, #10b981, #34d399)' : 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {member.skills.map(skill => (
                      <span key={skill} className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--primary-bg)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>{skill}</span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <Mail className="w-3 h-3" />
                    <span className="truncate">{member.email}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Member detail panel */}
          {selectedMember && (
            <div className="w-72 shrink-0 section-card h-fit animate-slide-in-up">
              <div className="text-center mb-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-xl mx-auto mb-3"
                  style={{ background: 'linear-gradient(135deg, var(--primary), #a855f7)' }}
                >
                  {selectedMember.avatar}
                </div>
                <div className="font-bold text-base" style={{ color: 'var(--text)' }}>{selectedMember.name}</div>
                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{selectedMember.role}</div>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <div className="w-2 h-2 rounded-full" style={{ background: statusColors[selectedMember.status] || '#64748b' }} />
                  <span className="text-xs capitalize" style={{ color: statusColors[selectedMember.status] || '#64748b' }}>{selectedMember.status}</span>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                {[
                  { icon: <Mail className="w-4 h-4" />,     text: selectedMember.email },
                  { icon: <Briefcase className="w-4 h-4" />, text: selectedMember.department },
                  { icon: <Star className="w-4 h-4" />,      text: `Joined ${selectedMember.joinDate}` },
                ].map((row, i) => (
                  <div key={i} className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{row.icon}</span>
                    {row.text}
                  </div>
                ))}
              </div>

              <div className="divider" />

              <div className="mb-3">
                <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Performance</div>
                <div className="flex justify-between text-sm mb-1">
                  <span style={{ color: 'var(--text-secondary)' }}>Score</span>
                  <span className="font-bold" style={{ color: 'var(--text)' }}>{selectedMember.performance}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${selectedMember.performance}%` }} />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Skills</div>
                <div className="flex flex-wrap gap-1">
                  {selectedMember.skills.map(s => (
                    <span key={s} className="badge badge-blue text-xs">{s}</span>
                  ))}
                </div>
              </div>

              <button
                id="team-member-close-btn"
                onClick={() => dispatch(selectMember(null))}
                className="btn-ghost w-full mt-4 text-xs"
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'hiring' && (
        <div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: 'High Priority',    value: priorityCounts.high,                                color: 'var(--error)' },
              { label: 'Total Applicants', value: hiring.reduce((a, h) => a + h.applicants, 0),        color: '#f59e0b' },
              { label: 'Open Roles',       value: hiring.length,                                       color: 'var(--primary)' },
            ].map(s => (
              <div key={s.label} className="stat-card text-center">
                <div className="text-2xl font-bold font-display" style={{ color: s.color }}>{s.value}</div>
                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div className="section-card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Role', 'Stage', 'Applicants', 'Priority', 'Posted', ''].map((h, i) => (
                    <th key={i} className="text-left px-5 py-3 text-xs uppercase tracking-wider font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {hiring.map(role => (
                  <tr key={role.id} className="table-row">
                    <td className="px-5 py-3 font-medium" style={{ color: 'var(--text)' }}>{role.role}</td>
                    <td className="px-5 py-3" style={{ color: 'var(--text-secondary)' }}>{role.stage}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                        <span style={{ color: 'var(--text)' }}>{role.applicants}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`badge ${role.priority === 'high' ? 'badge-red' : role.priority === 'medium' ? 'badge-orange' : 'badge-purple'}`}>
                        {role.priority}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{role.postedDate}</td>
                    <td className="px-5 py-3">
                      <button
                        id={`hiring-pipeline-${role.id}`}
                        className="text-xs font-medium transition-colors"
                        style={{ color: 'var(--primary)' }}
                        onClick={() => toast.success(`Opening ${role.role} pipeline...`)}
                      >
                        View Pipeline
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
