import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Megaphone, Play, Pause, Plus, Mail, Share2, Search, BarChart2, DollarSign, TrendingUp, Users } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { RootState } from '../store'
import { updateCampaignStatus } from '../store/slices/marketingSlice'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import toast from 'react-hot-toast'

const typeIcons: Record<string, React.ReactNode> = {
  email:   <Mail className="w-4 h-4" />,
  social:  <Share2 className="w-4 h-4" />,
  paid:    <DollarSign className="w-4 h-4" />,
  seo:     <Search className="w-4 h-4" />,
  content: <BarChart2 className="w-4 h-4" />,
}

const typeColors: Record<string, string> = {
  email:   '#6366F1',
  social:  '#8b5cf6',
  paid:    '#f59e0b',
  seo:     '#10b981',
  content: '#ec4899',
}

const channelData = [
  { channel: 'SEO',       conversions: 210, reach: 15200 },
  { channel: 'Paid Ads',  conversions: 128, reach: 35000 },
  { channel: 'PH Launch', conversions: 340, reach: 12400 },
  { channel: 'Email',     conversions: 89,  reach: 4200  },
  { channel: 'LinkedIn',  conversions: 45,  reach: 8700  },
]

export default function MarketingHub() {
  const dispatch = useDispatch()
  const { campaigns, metrics } = useSelector((s: RootState) => s.marketing)

  const chartTooltipStyle = {
    background:   'var(--card)',
    border:       '1px solid var(--border)',
    borderRadius: '0.5rem',
    color:        'var(--text)',
    fontSize:     '0.75rem',
  }

  return (
    <div>
      <PageHeader
        title="Marketing Hub"
        subtitle="Plan campaigns, track growth, and optimize your funnel."
        icon={<Megaphone className="w-6 h-6" />}
        iconColor="#f97316"
      >
        <button id="marketing-new-campaign-btn" className="btn-primary" onClick={() => toast.success('Campaign builder coming soon!')}>
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </PageHeader>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Reach"    value={metrics.totalReach.toLocaleString()} icon={<Users className="w-5 h-5" />}    color="var(--primary)" />
        <StatCard label="Conversions"    value={metrics.totalConversions}              icon={<TrendingUp className="w-5 h-5" />} color="#10b981" change={12.4} />
        <StatCard label="Total Spend"    value={`$${metrics.totalSpend.toLocaleString()}`} icon={<DollarSign className="w-5 h-5" />} color="#f59e0b" />
        <StatCard label="Avg. CAC"       value={`$${metrics.cac}`}                    icon={<BarChart2 className="w-5 h-5" />} color="#8b5cf6" changeLabel={`${metrics.conversionRate}% conv. rate`} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="section-card">
          <h3 className="font-semibold font-display mb-4" style={{ color: 'var(--text)' }}>Conversions by Channel</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={channelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="channel" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="conversions" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="section-card">
          <h3 className="font-semibold font-display mb-4" style={{ color: 'var(--text)' }}>Reach by Channel</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={channelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="channel" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="reach" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Campaign table */}
      <div className="section-card overflow-hidden p-0">
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
          <h3 className="font-semibold font-display" style={{ color: 'var(--text)' }}>Campaigns</h3>
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{campaigns.length} total</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Campaign', 'Channel', 'Reach', 'Conv.', 'Spend', 'Status', ''].map((h, i) => (
                <th key={i} className="text-left px-5 py-3 text-xs uppercase tracking-wider font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {campaigns.map(campaign => (
              <tr key={campaign.id} className="table-row">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${typeColors[campaign.type]}18`, color: typeColors[campaign.type] }}>
                      {typeIcons[campaign.type]}
                    </div>
                    <span className="font-medium" style={{ color: 'var(--text)' }}>{campaign.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{campaign.channel}</td>
                <td className="px-5 py-3" style={{ color: 'var(--text)' }}>{campaign.reach.toLocaleString()}</td>
                <td className="px-5 py-3 font-semibold" style={{ color: 'var(--success)' }}>{campaign.conversions}</td>
                <td className="px-5 py-3" style={{ color: 'var(--text-secondary)' }}>{campaign.spend === 0 ? 'Free' : `$${campaign.spend.toLocaleString()}`}</td>
                <td className="px-5 py-3">
                  <span className={`badge ${campaign.status === 'active' ? 'badge-green' : campaign.status === 'completed' ? 'badge-blue' : campaign.status === 'paused' ? 'badge-orange' : 'badge-purple'}`}>
                    {campaign.status}
                  </span>
                </td>
                <td className="px-5 py-3">
                  {campaign.status === 'active' ? (
                    <button
                      id={`campaign-pause-${campaign.id}`}
                      className="flex items-center gap-1 text-xs font-medium transition-colors"
                      style={{ color: '#f59e0b' }}
                      onClick={() => { dispatch(updateCampaignStatus({ id: campaign.id, status: 'paused' })); toast('Campaign paused') }}
                    >
                      <Pause className="w-3 h-3" /> Pause
                    </button>
                  ) : campaign.status === 'paused' ? (
                    <button
                      id={`campaign-resume-${campaign.id}`}
                      className="flex items-center gap-1 text-xs font-medium transition-colors"
                      style={{ color: 'var(--success)' }}
                      onClick={() => { dispatch(updateCampaignStatus({ id: campaign.id, status: 'active' })); toast.success('Campaign resumed!') }}
                    >
                      <Play className="w-3 h-3" /> Resume
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
