const express = require('express')
const router = express.Router()

const round = { target: 2000000, raised: 750000, committed: 350000, currency: 'USD', type: 'SAFE', stage: 'Pre-Seed', deadline: '2026-12-31' }
let investors = [
  { id: 'i1', name: 'Sarah Chen', firm: 'Sequoia Capital', type: 'VC', stage: 'Pre-Seed, Seed', checkSize: '$250K–$1M', status: 'meeting', lastContact: '2026-08-28', notes: 'Very interested in AI angle.', interest: 'high' },
  { id: 'i2', name: 'Marcus Williams', firm: 'Independent Angel', type: 'Angel', stage: 'Pre-Seed', checkSize: '$25K–$100K', status: 'term-sheet', lastContact: '2026-08-25', notes: 'Committed $75K.', interest: 'high' },
]

router.get('/', (req, res) => res.json({ round, investors }))
router.get('/investors', (req, res) => res.json(investors))
router.post('/investors', (req, res) => { const i = { ...req.body, id: Date.now().toString() }; investors.unshift(i); res.status(201).json(i) })
router.put('/investors/:id/status', (req, res) => { const inv = investors.find(i => i.id === req.params.id); if (inv) inv.status = req.body.status; res.json(inv) })
router.put('/round', (req, res) => { Object.assign(round, req.body); res.json(round) })

module.exports = router
