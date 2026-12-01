const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const { connectDB, sequelize } = require('./config/database')

// Khởi tạo models & relationships
require('./models')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(bodyParser.json({ limit: '50mb' }))
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }))

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`)
  next()
})

// Routes
const authRoutes = require('./routes/authRoutes')
const identityRoutes = require('./routes/identityRoutes')
const { ensureDefaultAdmin } = require('./controllers/authController')

app.get('/', (req, res) => {
  res.json({
    message: 'Identity Verification Blockchain API',
    version: '2.0.0',
    endpoints: {
      auth: '/api/auth',
      identity: '/api/identity'
    }
  })
})

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/identity', identityRoutes)
app.use('/api/identities', identityRoutes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(500).json({
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  })
})

// Khởi động server
const startServer = async () => {
  try {
    await connectDB()

    // 1. Đồng bộ tạo các bảng trong CSDL
    await sequelize.sync({ alter: true })
    console.log('✅ Database synced successfully')

    // 2. Tạo tài khoản admin mặc định sau khi bảng app_users đã sẵn sàng
    await ensureDefaultAdmin()

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`)
      console.log(`📚 Identity API: http://localhost:${PORT}/api/identity`)
      console.log(`❤️  Health check: http://localhost:${PORT}/health`)
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

startServer()
