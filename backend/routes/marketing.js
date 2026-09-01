const express = require('express')
const router = express.Router()

let campaigns = [
  { id: 'c1', name: 'Product Hunt Launch', type: 'social', status: 'completed', reach: 12400, conversions: 340, spend: 0, channel: 'Product Hunt' },
  { id: 'c2', name: 'Google Ads - B2B SaaS', type: 'paid', status: 'active', reach: 35000, conversions: 128, spend: 4500, channel: 'Google Ads' },
]

router.get('/', (req, res) => res.json(campaigns))
router.post('/', (req, res) => { const c = { ...req.body, id: Date.now().toString() }; campaigns.unshift(c); res.status(201).json(c) })
router.put('/:id/status', (req, res) => { const c = campaigns.find(c => c.id === req.params.id); if (c) c.status = req.body.status; res.json(c) })

module.exports = router
