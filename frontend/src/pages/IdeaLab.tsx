import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Lightbulb, Plus, ThumbsUp, MessageSquare, TrendingUp, Search, Sparkles } from 'lucide-react'
import { RootState } from '../store'
import { addIdea, upvoteIdea, selectIdea, setFilter } from '../store/slices/ideaSlice'
import type { Idea } from '../store/slices/ideaSlice'
import PageHeader from '../components/ui/PageHeader'
import toast from 'react-hot-toast'

const stageColors: Record<string, string> = {
  raw:         '#64748b',
  researching: '#f59e0b',
  validated:   '#10b981',
  building:    'var(--primary)',
}

const stageLabels: Record<string, string> = {
  raw:         'Raw Idea',
  researching: 'Researching',
  validated:   '✓ Validated',
  building:    '🔨 Building',
}

const ScoreRing = ({ score }: { score: number }) => {
  const r    = 18
  const circ = 2 * Math.PI * r
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444'
  return (
    <div className="relative w-12 h-12">
      <svg width="48" height="48" className="-rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="var(--border)" strokeWidth="4" />
        <circle
          cx="24" cy="24" r={r} fill="none"
          stroke={color} strokeWidth="4"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - score / 100)}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{ color: 'var(--text)' }}>{score}</div>
    </div>
  )
}

export default function IdeaLab() {
  const dispatch = useDispatch()
  const { ideas, filter } = useSelector((s: RootState) => s.ideas)
  const [search,  setSearch]  = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [form,    setForm]    = useState({ title: '', description: '', category: '', problem: '', solution: '', marketSize: '' })

  const filtered = ideas.filter(idea => {
    const matchFilter = filter === 'all' || idea.stage === filter
    const matchSearch = idea.title.toLowerCase().includes(search.toLowerCase()) ||
                        idea.description.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const handleAdd = () => {
    if (!form.title || !form.description) {
      toast.error('Title and description required')
      return
    }
    const newIdea: Idea = {
      id:              Date.now().toString(),
      title:           form.title,
      description:     form.description,
      category:        form.category || 'General',
      stage:           'raw',
      validationScore: Math.floor(Math.random() * 40 + 20),
      tags:            [],
      createdAt:       new Date().toISOString().split('T')[0],
      upvotes:         0,
      comments:        0,
      marketSize:      form.marketSize || 'TBD',
      problem:         form.problem,
      solution:        form.solution,
    }
    dispatch(addIdea(newIdea))
    setForm({ title: '', description: '', category: '', problem: '', solution: '', marketSize: '' })
    setShowAdd(false)
    toast.success('Idea added to your lab!')
  }

  return (
    <div>
      <PageHeader
        title="Idea Lab"
        subtitle="Capture, validate, and track your startup ideas."
        icon={<Lightbulb className="w-6 h-6" />}
        iconColor="#f59e0b"
      >
        <button id="idea-add-btn" onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Idea
        </button>
      </PageHeader>

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-card animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              <h3 className="font-bold text-lg font-display" style={{ color: 'var(--text)' }}>Capture New Idea</h3>
            </div>
            <div className="space-y-3">
              <div>
                <label className="form-label">Idea Title *</label>
                <input id="idea-title-input" className="input-field" placeholder="e.g. AI-powered customer support..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Category</label>
                  <input id="idea-category-input" className="input-field" placeholder="e.g. SaaS, FinTech" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
                </div>
                <div>
                  <label className="form-label">Market Size</label>
                  <input id="idea-market-input" className="input-field" placeholder="e.g. $5B" value={form.marketSize} onChange={e => setForm({ ...form, marketSize: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="form-label">Description *</label>
                <textarea id="idea-desc-input" className="input-field resize-none" rows={3} placeholder="What does this idea do?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Problem it solves</label>
                <textarea id="idea-problem-input" className="input-field resize-none" rows={2} placeholder="What pain point?" value={form.problem} onChange={e => setForm({ ...form, problem: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Your solution</label>
                <textarea id="idea-solution-input" className="input-field resize-none" rows={2} placeholder="How does your idea solve it?" value={form.solution} onChange={e => setForm({ ...form, solution: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button id="idea-cancel-btn" onClick={() => setShowAdd(false)} className="btn-ghost flex-1">Cancel</button>
              <button id="idea-submit-btn" onClick={handleAdd} className="btn-primary flex-1">Add to Lab</button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <input
            id="idea-search"
            className="input-field pl-9"
            placeholder="Search ideas..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'raw', 'researching', 'validated', 'building'].map(f => (
            <button
              key={f}
              id={`idea-filter-${f}`}
              onClick={() => dispatch(setFilter(f))}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: filter === f ? 'var(--primary-bg)'   : 'var(--card)',
                color:      filter === f ? 'var(--primary)'       : 'var(--text-secondary)',
                border:     filter === f ? '1px solid var(--primary-border)' : '1px solid var(--border)',
              }}
            >
              {f === 'all' ? 'All Ideas' : stageLabels[f]}
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Ideas', value: ideas.length,                                                                         color: 'var(--primary)' },
          { label: 'Validated',   value: ideas.filter(i => i.stage === 'validated').length,                                    color: '#10b981' },
          { label: 'In Building', value: ideas.filter(i => i.stage === 'building').length,                                     color: '#8b5cf6' },
          { label: 'Avg. Score',  value: Math.round(ideas.reduce((a, b) => a + b.validationScore, 0) / ideas.length),          color: '#f59e0b' },
        ].map(stat => (
          <div key={stat.label} className="section-card text-center py-3">
            <div className="text-xl font-bold font-display" style={{ color: stat.color }}>{stat.value}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Ideas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(idea => (
          <div key={idea.id} className="module-card group" onClick={() => dispatch(selectIdea(idea))}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: `${stageColors[idea.stage]}18`, color: stageColors[idea.stage], border: `1px solid ${stageColors[idea.stage]}35` }}
                >
                  {stageLabels[idea.stage]}
                </span>
                <span className="badge badge-blue text-xs">{idea.category}</span>
              </div>
              <ScoreRing score={idea.validationScore} />
            </div>

            <h3 className="font-semibold text-base mb-2 leading-snug" style={{ color: 'var(--text)' }}>{idea.title}</h3>
            <p className="text-sm leading-relaxed line-clamp-2 mb-3" style={{ color: 'var(--text-secondary)' }}>{idea.description}</p>

            {idea.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {idea.tags.map(tag => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--primary-bg)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>{tag}</span>
                ))}
              </div>
            )}

            <div className="divider" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  id={`idea-upvote-${idea.id}`}
                  className="flex items-center gap-1 text-sm transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onClick={e => {
                    e.stopPropagation()
                    dispatch(upvoteIdea(idea.id))
                    toast.success('Upvoted!')
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--primary)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{idea.upvotes}</span>
                </button>
                <div className="flex items-center gap-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{idea.comments}</span>
                </div>
                {idea.marketSize && (
                  <div className="flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--success)' }}>
                    <TrendingUp className="w-3 h-3" />
                    {idea.marketSize}
                  </div>
                )}
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{idea.createdAt}</span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <Lightbulb className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <p style={{ color: 'var(--text-secondary)' }}>No ideas found. Start capturing your next big idea!</p>
          <button id="idea-empty-add-btn" onClick={() => setShowAdd(true)} className="btn-primary mt-4">
            <Plus className="w-4 h-4 mr-2 inline" /> Add Your First Idea
          </button>
        </div>
      )}
    </div>
  )
}
