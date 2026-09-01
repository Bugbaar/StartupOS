require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const http = require('http')
const { Server } = require('socket.io')

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }
})

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }))
app.use(express.json())

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/ideas', require('./routes/ideas'))
app.use('/api/projects', require('./routes/projects'))
app.use('/api/team', require('./routes/team'))
app.use('/api/fundraising', require('./routes/fundraising'))
app.use('/api/marketing', require('./routes/marketing'))
app.use('/api/network', require('./routes/network'))
app.use('/api/dashboard', require('./routes/dashboard'))

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() }))

// Socket.IO
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  socket.on('join-startup', (startupId) => socket.join(startupId))
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id))
})

// Connect DB and start server
const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/startupos'

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    server.listen(PORT, () => console.log(`🚀 StartupOS API running on port ${PORT}`))
  })
  .catch(err => {
    console.warn('⚠️  MongoDB not available. Running in demo mode.')
    server.listen(PORT, () => console.log(`🚀 StartupOS API running on port ${PORT} (demo mode)`))
  })

module.exports = { app, io }
