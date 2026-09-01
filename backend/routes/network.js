const express = require('express')
const router = express.Router()

const founders = [
  { id: 'f1', name: 'Maya Patel', startup: 'DataSync AI', role: 'CEO', stage: 'Seed', industry: 'AI/ML', location: 'San Francisco, CA', bio: 'Building the future of enterprise data sync.', skills: ['ML Engineering', 'Product', 'B2B Sales'], lookingFor: ['CTO', 'Investors'], connections: 234, isConnected: false },
]
const events = [
  { id: 'e1', name: 'Startup Pitch Night', date: '2026-09-10', location: 'SF Bay Area', type: 'In-Person', attendees: 120 },
]

router.get('/founders', (req, res) => res.json(founders))
router.get('/events', (req, res) => res.json(events))
router.post('/founders/:id/connect', (req, res) => {
  const f = founders.find(f => f.id === req.params.id)
  if (f) { f.isConnected = !f.isConnected; f.connections += f.isConnected ? 1 : -1 }
  res.json(f)
})

module.exports = router
