const express = require('express')
const router = express.Router()

let ideas = [
  { id: '1', title: 'AI-Powered Legal Document Analyzer', description: 'Use LLMs to parse contracts for SMBs.', category: 'LegalTech', stage: 'validated', validationScore: 82, tags: ['AI', 'Legal', 'B2B'], createdAt: '2026-08-15', upvotes: 47, comments: 12, marketSize: '$8.5B', problem: 'SMBs pay $300-500/hr for lawyers.', solution: 'AI reviews contracts in 30s for $9/mo.' },
  { id: '2', title: 'Carbon Credit Marketplace for SMEs', description: 'Enable small businesses to buy and sell carbon credits.', category: 'CleanTech', stage: 'researching', validationScore: 64, tags: ['Climate', 'Marketplace', 'B2B'], createdAt: '2026-08-20', upvotes: 31, comments: 8, marketSize: '$2.1B', problem: 'SMEs have no easy way to participate in carbon markets.', solution: 'A simplified marketplace with auto-calculated offsets.' },
]

router.get('/', (req, res) => res.json(ideas))
router.get('/:id', (req, res) => { const idea = ideas.find(i => i.id === req.params.id); if (!idea) return res.status(404).json({ message: 'Not found' }); res.json(idea) })
router.post('/', (req, res) => { const idea = { ...req.body, id: Date.now().toString(), createdAt: new Date().toISOString().split('T')[0], upvotes: 0, comments: 0 }; ideas.unshift(idea); res.status(201).json(idea) })
router.put('/:id', (req, res) => { const idx = ideas.findIndex(i => i.id === req.params.id); if (idx === -1) return res.status(404).json({ message: 'Not found' }); ideas[idx] = { ...ideas[idx], ...req.body }; res.json(ideas[idx]) })
router.delete('/:id', (req, res) => { ideas = ideas.filter(i => i.id !== req.params.id); res.json({ message: 'Deleted' }) })
router.post('/:id/upvote', (req, res) => { const idea = ideas.find(i => i.id === req.params.id); if (idea) idea.upvotes++; res.json(idea) })

module.exports = router
