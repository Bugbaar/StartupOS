import React, { useState } from 'react'
import { BookOpen, Search, FileText, Scale, DollarSign, Package, ExternalLink, Tag, Clock, ArrowUpRight } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import toast from 'react-hot-toast'

const categories = [
  { id: 'all',          label: 'All Resources', icon: BookOpen,    color: '#84cc16' },
  { id: 'playbooks',    label: 'Playbooks',      icon: FileText,    color: '#6366F1' },
  { id: 'legal',        label: 'Legal Docs',     icon: Scale,       color: '#8b5cf6' },
  { id: 'fundraising',  label: 'Fundraising',    icon: DollarSign,  color: '#ec4899' },
  { id: 'templates',    label: 'Templates',      icon: Package,     color: '#f59e0b' },
]

const resources = [
  { id: 'r1', category: 'playbooks',   title: 'Product-Market Fit Playbook',        description: 'Step-by-step guide to finding and validating PMF for B2B SaaS startups.',            tags: ['PMF', 'B2B', 'SaaS'],              readTime: '25 min', featured: true,  difficulty: 'Intermediate' },
  { id: 'r2', category: 'legal',       title: 'SAFE Agreement Template',             description: 'Standard SAFE (Simple Agreement for Future Equity) template used by YC.',             tags: ['Legal', 'SAFE', 'Fundraising'],    readTime: '15 min', featured: true,  difficulty: 'Advanced'     },
  { id: 'r3', category: 'fundraising', title: 'Pre-Seed Fundraising Guide',          description: 'How to raise your first check from angels and micro-VCs without warm intros.',        tags: ['Pre-Seed', 'Angels', 'Pitch'],     readTime: '30 min', featured: false, difficulty: 'Beginner'     },
  { id: 'r4', category: 'templates',   title: 'Startup Pitch Deck Template',         description: '12-slide deck structure used by Airbnb, Uber, and Y Combinator alumni.',              tags: ['Pitch Deck', 'Design', 'Investors'],readTime: '10 min', featured: true,  difficulty: 'Beginner'     },
  { id: 'r5', category: 'playbooks',   title: 'Go-To-Market Strategy Framework',     description: 'Build a repeatable GTM motion from ICP definition to first 100 customers.',          tags: ['GTM', 'Sales', 'Marketing'],       readTime: '40 min', featured: false, difficulty: 'Intermediate' },
  { id: 'r6', category: 'legal',       title: 'Founder Vesting Agreement',           description: 'Standard 4-year vesting with 1-year cliff for co-founders. Lawyer-reviewed.',        tags: ['Legal', 'Equity', 'Co-founders'],  readTime: '20 min', featured: false, difficulty: 'Advanced'     },
  { id: 'r7', category: 'templates',   title: 'OKR Framework for Startups',          description: 'Quarterly OKR templates used by high-growth startups from Seed to Series B.',        tags: ['OKRs', 'Strategy', 'Team'],        readTime: '15 min', featured: false, difficulty: 'Intermediate' },
  { id: 'r8', category: 'fundraising', title: 'Investor Update Email Template',      description: 'Monthly investor update template that keeps investors engaged and informed.',         tags: ['Investors', 'Communication'],      readTime: '5 min',  featured: false, difficulty: 'Beginner'     },
  { id: 'r9', category: 'playbooks',   title: 'Technical Co-founder Hiring Guide',   description: 'How to find, evaluate, and onboard a CTO or lead engineer as a non-technical founder.',tags: ['Hiring', 'Technical', 'CTO'],     readTime: '20 min', featured: false, difficulty: 'Intermediate' },
]

const difficultyColors: Record<string, string> = {
  Beginner:     '#10b981',
  Intermediate: '#f59e0b',
  Advanced:     '#ef4444',
}

const catColors: Record<string, string> = {
  playbooks:   '#6366F1',
  legal:       '#8b5cf6',
  fundraising: '#ec4899',
  templates:   '#f59e0b',
}

export default function KnowledgeBase() {
  const [selectedCat, setSelectedCat] = useState('all')
  const [search, setSearch] = useState('')

  const filtered = resources.filter(r => {
    const matchCat    = selectedCat === 'all' || r.category === selectedCat
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
                        r.description.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const featured = resources.filter(r => r.featured)

  return (
    <div>
      <PageHeader
        title="Knowledge Base"
        subtitle="Playbooks, templates, legal docs, and founder resources."
        icon={<BookOpen className="w-6 h-6" />}
        iconColor="#84cc16"
      />

      {/* Featured Resources */}
      <div className="mb-8">
        <h3 className="font-semibold font-display mb-4 flex items-center gap-2" style={{ color: 'var(--text)' }}>
          <span>⭐</span> Featured Resources
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featured.map(resource => (
            <div key={resource.id} className="module-card neon-border relative overflow-hidden">
              <div className="absolute top-3 right-3">
                <span className="badge badge-green text-xs">Featured</span>
              </div>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ background: `${catColors[resource.category]}18`, color: catColors[resource.category] }}
              >
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-sm mb-1 pr-12" style={{ color: 'var(--text)' }}>{resource.title}</h4>
              <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>{resource.description}</p>
              <div className="flex items-center gap-2 flex-wrap mb-3">
                <span className="text-xs font-medium" style={{ color: difficultyColors[resource.difficulty] }}>● {resource.difficulty}</span>
                <span className="text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}><Clock className="w-3 h-3" />{resource.readTime}</span>
              </div>
              <button
                id={`kb-featured-${resource.id}`}
                className="btn-primary w-full text-xs"
                onClick={() => toast.success(`Opening ${resource.title}...`)}
              >
                <ExternalLink className="w-3 h-3" /> Open Resource
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <input
            id="kb-search"
            className="input-field pl-9"
            placeholder="Search resources..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => {
            const Icon = cat.icon
            const isActive = selectedCat === cat.id
            return (
              <button
                key={cat.id}
                id={`kb-filter-${cat.id}`}
                onClick={() => setSelectedCat(cat.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: isActive ? 'var(--primary-bg)' : 'var(--card)',
                  color:      isActive ? 'var(--primary)' : 'var(--text-secondary)',
                  border:     isActive ? '1px solid var(--primary-border)' : '1px solid var(--border)',
                }}
              >
                <Icon className="w-3.5 h-3.5" style={{ color: isActive ? cat.color : undefined }} />
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Resources grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(resource => (
          <div key={resource.id} className="module-card group">
            <div className="flex items-start justify-between mb-3">
              <span
                className="badge text-xs capitalize"
                style={{ background: `${catColors[resource.category]}15`, color: catColors[resource.category], border: `1px solid ${catColors[resource.category]}25` }}
              >
                {resource.category}
              </span>
              <span className="text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                <Clock className="w-3 h-3" />{resource.readTime}
              </span>
            </div>

            <h4 className="font-semibold text-sm mb-2 leading-snug" style={{ color: 'var(--text)' }}>{resource.title}</h4>
            <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>{resource.description}</p>

            <div className="flex flex-wrap gap-1 mb-3">
              {resource.tags.map(tag => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1" style={{ background: 'var(--primary-bg)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                  <Tag className="w-2.5 h-2.5" />{tag}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium" style={{ color: difficultyColors[resource.difficulty] }}>
                ● {resource.difficulty}
              </span>
              <button
                id={`kb-open-${resource.id}`}
                className="text-xs flex items-center gap-1 transition-colors font-medium"
                style={{ color: 'var(--primary)' }}
                onClick={() => toast.success(`Opening ${resource.title}...`)}
              >
                Open <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <BookOpen className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <p style={{ color: 'var(--text-secondary)' }}>No resources found for your search.</p>
        </div>
      )}
    </div>
  )
}
