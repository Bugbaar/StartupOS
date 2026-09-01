const express = require('express')
const router = express.Router()

const projects = [
  { id: '1', name: 'TechVault MVP', description: 'Core product development.', status: 'active', progress: 68, team: ['Alex J.', 'Priya K.', 'Sam L.'], dueDate: '2026-10-15', color: '#3b82f6', tasks: [], sprints: [] },
  { id: '2', name: 'Marketing Website Redesign', description: 'Complete overhaul of landing page.', status: 'active', progress: 35, team: ['Priya K.', 'Jordan M.'], dueDate: '2026-09-30', color: '#8b5cf6', tasks: [], sprints: [] },
]

router.get('/', (req, res) => res.json(projects))
router.get('/:id', (req, res) => { const p = projects.find(p => p.id === req.params.id); if (!p) return res.status(404).json({ message: 'Not found' }); res.json(p) })
router.post('/', (req, res) => { const p = { ...req.body, id: Date.now().toString(), tasks: [], sprints: [] }; projects.unshift(p); res.status(201).json(p) })
router.put('/:id', (req, res) => { const idx = projects.findIndex(p => p.id === req.params.id); if (idx === -1) return res.status(404).json({ message: 'Not found' }); projects[idx] = { ...projects[idx], ...req.body }; res.json(projects[idx]) })

module.exports = router
