const express = require('express')
const router = express.Router()
const members = [
  { id: '1', name: 'Alex Johnson', role: 'CEO & Co-founder', department: 'Leadership', email: 'alex@techvault.io', avatar: 'AJ', status: 'active', joinDate: '2025-01-01', skills: ['Strategy', 'Product', 'Fundraising'], performance: 95 },
  { id: '2', name: 'Priya Kumar', role: 'Lead Designer', department: 'Design', email: 'priya@techvault.io', avatar: 'PK', status: 'remote', joinDate: '2025-03-15', skills: ['Figma', 'UX Research', 'Brand'], performance: 88 },
  { id: '3', name: 'Sam Lee', role: 'Lead Engineer', department: 'Engineering', email: 'sam@techvault.io', avatar: 'SL', status: 'active', joinDate: '2025-02-01', skills: ['React', 'Node.js', 'AWS'], performance: 92 },
]
router.get('/', (req, res) => res.json(members))
router.post('/', (req, res) => { const m = { ...req.body, id: Date.now().toString() }; members.push(m); res.status(201).json(m) })
router.put('/:id/status', (req, res) => { const m = members.find(m => m.id === req.params.id); if (m) m.status = req.body.status; res.json(m) })
module.exports = router
