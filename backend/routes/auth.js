const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Demo user store (replace with MongoDB in production)
const users = [
  {
    id: '1',
    name: 'Alex Johnson',
    email: 'alex@techvault.io',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // "password"
    role: 'CEO & Co-founder',
    startup: 'TechVault',
    plan: 'pro',
  }
]

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, startup } = req.body
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' })
    
    const exists = users.find(u => u.email === email)
    if (exists) return res.status(400).json({ message: 'Email already registered' })
    
    const hashed = await bcrypt.hash(password, 10)
    const user = { id: Date.now().toString(), name, email, password: hashed, role: 'Founder', startup: startup || 'My Startup', plan: 'free' }
    users.push(user)
    
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' })
    const { password: _, ...safeUser } = user
    res.status(201).json({ token, user: safeUser })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = users.find(u => u.email === email)
    if (!user) return res.status(401).json({ message: 'Invalid credentials' })
    
    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(401).json({ message: 'Invalid credentials' })
    
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' })
    const { password: _, ...safeUser } = user
    res.json({ token, user: safeUser })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/auth/me
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ message: 'No token' })
  try {
    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret')
    const user = users.find(u => u.id === decoded.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    const { password: _, ...safeUser } = user
    res.json(safeUser)
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
})

module.exports = router
