import React from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import {
  DollarSign, Users, TrendingUp, ArrowUpRight,
  LayoutDashboard, Lightbulb, FolderKanban, Users2,
  Megaphone, Network, BookOpen, Flame, Clock
} from 'lucide-react'
import { RootState } from '../store'
import StatCard from '../components/ui/StatCard'
import PageHeader from '../components/ui/PageHeader'

const modules = [
  { id: 'ideas',       label: 'Idea Lab',    icon: Lightbulb,    path: '/ideas',       color: '#f59e0b', desc: 'Capture & validate startup ideas' },
  { id: 'projects',    label: 'Projects',    icon: FolderKanban, path: '/projects',    color: '#8b5cf6', desc: 'Kanban, sprints & roadmaps' },
  { id: 'team',        label: 'Team',        icon: Users2,       path: '/team',        color: '#10b981', desc: 'Manage team & hiring pipeline' },
  { id: 'fundraising', label: 'Fundraising', icon: TrendingUp,   path: '/fundraising', color: '#ec4899', desc: 'Investor CRM & round tracking' },
  { id: 'marketing',   label: 'Marketing',   icon: Megaphone,    path: '/marketing',   color: '#f97316', desc: 'Campaigns & growth analytics' },
  { id: 'network',     label: 'Network',     icon: Network,      path: '/network',     color: '#06b6d4', desc: 'Connect with founders & mentors' },
  { id: 'knowledge',   label: 'Knowledge',   icon: BookOpen,     path: '/knowledge',   color: '#84cc16', desc: 'Playbooks & startup resources' },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--text)' }} className="rounded-xl p-3 text-sm shadow-lg">
        <div style={{ color: 'var(--text-secondary)' }} className="mb-1">{label}</div>
        <div style={{ color: 'var(--primary)' }} className="font-bold">${payload[0]?.value?.toLocaleString()} MRR</div>
        <div style={{ color: 'var(--success)' }}>{payload[1]?.value?.toLocaleString()} customers</div>
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { kpis, revenueData, activityFeed } = useSelector((s: RootState) => s.dashboard)
  const { round } = useSelector((s: RootState) => s.fundraising)
  const user = useSelector((s: RootState) => s.auth.user)
  const projects = useSelector((s: RootState) => s.projects.projects)

  const fundraisingPct = Math.round(((round.raised + round.committed) / round.target) * 100)

  return (
    <div>
      <PageHeader
        title={`Good morning, ${user?.name?.split(' ')[0]} 👋`}
        subtitle="Here's what's happening at TechVault today."
        icon={<LayoutDashboard className="w-6 h-6" />}
        iconColor="var(--primary)"
      >
        <div className="badge badge-green">
          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: 'var(--success)' }} />
          All systems operational
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Monthly Recurring Revenue"
          value={kpis.mrr}
          prefix="$"
          change={kpis.mrrGrowth}
          changeLabel="vs last month"
          icon={<DollarSign className="w-5 h-5" />}
          color="var(--primary)"
        />
        <StatCard
          label="Total Users"
          value={kpis.users}
          change={kpis.usersGrowth}
          changeLabel="new this month"
          icon={<Users className="w-5 h-5" />}
          color="#10b981"
        />
        <StatCard
          label="Monthly Burn Rate"
          value={kpis.burnRate}
          prefix="$"
          icon={<Flame className="w-5 h-5" />}
          color="#f97316"
          changeLabel={`${kpis.churnRate}% churn rate`}
        />
        <StatCard
          label="Runway"
          value={kpis.runway}
          suffix=" months"
          icon={<Clock className="w-5 h-5" />}
          color="#8b5cf6"
          changeLabel={`NPS: ${kpis.nps}`}
        />
      </div>

      {/* Revenue Chart + Fundraising */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* MRR Chart */}
        <div className="lg:col-span-2 section-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold font-display" style={{ color: 'var(--text)' }}>Revenue Growth</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>MRR trend & customer growth</p>
            </div>
            <div className="badge badge-blue">Last 6 months</div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="custGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="mrr"       stroke="var(--primary)" strokeWidth={2} fill="url(#mrrGrad)"  />
              <Area type="monotone" dataKey="customers"  stroke="#10b981"        strokeWidth={2} fill="url(#custGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Fundraising Progress */}
        <div className="section-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold font-display" style={{ color: 'var(--text)' }}>Fundraising</h3>
            <span className="badge badge-purple">{round.stage}</span>
          </div>

          <div className="text-center py-4">
            <div className="text-3xl font-bold gradient-text-blue font-display">
              ${((round.raised + round.committed) / 1000).toFixed(0)}K
            </div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>of ${(round.target / 1000).toFixed(0)}K target</div>
          </div>

          {/* Ring */}
          <div className="flex justify-center mb-4">
            <div className="relative w-24 h-24">
              <svg className="transform -rotate-90" width="96" height="96">
                <circle cx="48" cy="48" r="40" fill="none" stroke="var(--border)" strokeWidth="8" />
                <circle
                  cx="48" cy="48" r="40" fill="none"
                  stroke="url(#ringGrad)" strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - fundraisingPct / 100)}`}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%"   stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-bold text-lg" style={{ color: 'var(--text)' }}>{fundraisingPct}%</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {[
              { label: 'Raised',     value: `$${round.raised.toLocaleString()}`,     color: 'var(--text)' },
              { label: 'Committed',  value: `$${round.committed.toLocaleString()}`,   color: 'var(--success)' },
              { label: 'Remaining',  value: `$${(round.target - round.raised - round.committed).toLocaleString()}`, color: 'var(--text-secondary)' },
            ].map(row => (
              <div key={row.label} className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                <span style={{ color: row.color }} className="font-medium">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Projects + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 section-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold font-display" style={{ color: 'var(--text)' }}>Active Projects</h3>
            <button
              id="dashboard-view-all-projects"
              onClick={() => navigate('/projects')}
              className="text-sm flex items-center gap-1 transition-colors"
              style={{ color: 'var(--primary)' }}
            >
              View all <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-4">
            {projects.filter(p => p.status === 'active').map(project => (
              <div key={project.id} className="group">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: project.color }} />
                    <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>{project.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{project.team.length} members</span>
                    <span className="text-sm font-bold" style={{ color: 'var(--text)' }}>{project.progress}%</span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${project.progress}%`,
                      background: `linear-gradient(90deg, ${project.color}88, ${project.color})`,
                    }}
                  />
                </div>
                <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  <span>{project.tasks.filter((t: any) => t.status === 'done').length}/{project.tasks.length} tasks</span>
                  <span>Due {project.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="section-card">
          <h3 className="font-semibold font-display mb-4" style={{ color: 'var(--text)' }}>Activity</h3>
          <div className="space-y-3">
            {activityFeed.map((item: any) => (
              <div key={item.id} className="flex gap-3 group">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0" style={{ background: 'var(--primary-bg)' }}>
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{item.message}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Module Navigation Grid */}
      <div>
        <h3 className="font-semibold font-display mb-4" style={{ color: 'var(--text)' }}>All Modules</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {modules.map(mod => {
            const Icon = mod.icon
            return (
              <button
                key={mod.id}
                id={`dashboard-module-${mod.id}`}
                onClick={() => navigate(mod.path)}
                className="module-card text-left group"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${mod.color}18`, color: mod.color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{mod.label}</div>
                <div className="text-xs mt-1 leading-relaxed line-clamp-2" style={{ color: 'var(--text-muted)' }}>{mod.desc}</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
