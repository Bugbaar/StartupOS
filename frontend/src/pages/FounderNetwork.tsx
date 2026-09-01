import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Network, Users, UserCheck, Calendar, MapPin, Globe, Plus, Handshake, Star } from 'lucide-react'
import { RootState } from '../store'
import { toggleConnection } from '../store/slices/networkSlice'
import PageHeader from '../components/ui/PageHeader'
import toast from 'react-hot-toast'

export default function FounderNetwork() {
  const dispatch = useDispatch()
  const { founders, mentors, events } = useSelector((s: RootState) => s.network)
  const [tab, setTab] = useState<'founders' | 'mentors' | 'events'>('founders')

  const renderCard = (person: typeof founders[0], isMentor = false) => (
    <div key={person.id} className="module-card">
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
          style={{ background: 'linear-gradient(135deg, #06b6d4, var(--primary))' }}
        >
          {person.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{person.name}</span>
            {isMentor && <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{person.role} @ {person.startup}</div>
          <div className="flex items-center gap-1 text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            <MapPin className="w-3 h-3" /> {person.location}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-bold text-sm" style={{ color: 'var(--text)' }}>{person.connections}</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>connections</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        <span className="badge badge-blue">{person.stage}</span>
        <span className="badge badge-purple">{person.industry}</span>
      </div>

      <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{person.bio}</p>

      <div className="flex flex-wrap gap-1 mb-3">
        {person.skills.map(s => (
          <span key={s} className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--primary-bg)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>{s}</span>
        ))}
      </div>

      {person.lookingFor.length > 0 && (
        <div className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Looking for: </span>
          {person.lookingFor.join(', ')}
        </div>
      )}

      <button
        id={`network-connect-${person.id}`}
        onClick={() => {
          dispatch(toggleConnection(person.id))
          toast.success(person.isConnected ? 'Disconnected' : `Connected with ${person.name}!`)
        }}
        className={person.isConnected ? 'w-full py-2 rounded-xl text-xs font-semibold transition-all' : 'btn-primary w-full py-2 text-xs'}
        style={person.isConnected ? {
          background:   'var(--primary-bg)',
          border:       '1px solid var(--border)',
          color:        'var(--text-secondary)',
        } : {}}
      >
        {person.isConnected ? (
          <><UserCheck className="w-3.5 h-3.5 inline mr-1.5" />Connected</>
        ) : (
          <><Handshake className="w-3.5 h-3.5 inline mr-1.5" />Connect</>
        )}
      </button>
    </div>
  )

  const tabs = [
    { id: 'founders' as const, label: `Founders (${founders.length})` },
    { id: 'mentors'  as const, label: `Mentors (${mentors.length})` },
    { id: 'events'   as const, label: `Events (${events.length})` },
  ]

  return (
    <div>
      <PageHeader
        title="Founder Network"
        subtitle="Connect with founders, mentors, and the startup ecosystem."
        icon={<Network className="w-6 h-6" />}
        iconColor="#06b6d4"
      >
        <button id="network-update-profile-btn" className="btn-primary" onClick={() => toast.success('Profile editor coming soon!')}>
          <Plus className="w-4 h-4" /> Update Profile
        </button>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'In Network',       value: founders.length + mentors.length,                                  color: '#06b6d4' },
          { label: 'Connected',        value: [...founders, ...mentors].filter(f => f.isConnected).length,        color: 'var(--primary)' },
          { label: 'Upcoming Events',  value: events.length,                                                      color: '#8b5cf6' },
        ].map(s => (
          <div key={s.label} className="stat-card text-center">
            <div className="text-2xl font-bold font-display" style={{ color: s.color }}>{s.value}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div
        className="flex gap-1 p-1 rounded-xl w-fit mb-6"
        style={{ background: 'var(--primary-bg)', border: '1px solid var(--border)' }}
      >
        {tabs.map(t => (
          <button
            key={t.id}
            id={`network-tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: tab === t.id ? 'var(--card)' : 'transparent',
              color:      tab === t.id ? 'var(--text)'  : 'var(--text-secondary)',
              boxShadow:  tab === t.id ? '0 1px 4px var(--shadow-card)' : 'none',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'founders' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {founders.map(f => renderCard(f))}
        </div>
      )}

      {tab === 'mentors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {mentors.map(m => renderCard(m, true))}
        </div>
      )}

      {tab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {events.map(event => (
            <div key={event.id} className="module-card">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(6,182,212,0.12)', color: '#06b6d4' }}>
                  <Calendar className="w-5 h-5" />
                </div>
                <span className={`badge ${event.type === 'Online' ? 'badge-blue' : 'badge-green'}`}>{event.type}</span>
              </div>
              <h3 className="font-semibold mb-2" style={{ color: 'var(--text)' }}>{event.name}</h3>
              <div className="space-y-1.5 text-sm">
                {[
                  { icon: <Calendar className="w-3.5 h-3.5" />, text: event.date },
                  { icon: event.type === 'Online' ? <Globe className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />, text: event.location },
                  { icon: <Users className="w-3.5 h-3.5" />, text: `${event.attendees.toLocaleString()} attendees` },
                ].map((row, i) => (
                  <div key={i} className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{row.icon}</span> {row.text}
                  </div>
                ))}
              </div>
              <button
                id={`event-register-${event.id}`}
                className="btn-primary w-full mt-4 text-xs"
                onClick={() => toast.success(`Registered for ${event.name}!`)}
              >
                Register Now
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
