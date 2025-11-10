import express from 'express'
import cors from 'cors'
import multer from 'multer'
import Queue from 'bull'
import { createClient } from 'redis'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Redis connection
const redisHost = process.env.REDIS_HOST || 'localhost'
const redisPort = process.env.REDIS_PORT || 6379

// Create job queue for video processing
const videoQueue = new Queue('video-processing', {
  redis: { host: redisHost, port: redisPort }
})

// File upload configuration
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`)
  }
})

const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'veejaY API' })
})

// Upload video for processing
app.post('/api/upload', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    const job = await videoQueue.add({
      filePath: req.file.path,
      fileName: req.file.filename,
      effects: JSON.parse(req.body.effects || '{}')
    })

    res.json({ 
      jobId: job.id,
      message: 'Video processing started' 
    })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ error: 'Upload failed' })
  }
})

// Check job status
app.get('/api/job/:jobId', async (req, res) => {
  try {
    const job = await videoQueue.getJob(req.params.jobId)
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' })
    }

    const state = await job.getState()
    const progress = job.progress()
    
    res.json({
      id: job.id,
      state,
      progress,
      data: job.data,
      result: job.returnvalue
    })
  } catch (error) {
    console.error('Job status error:', error)
    res.status(500).json({ error: 'Failed to get job status' })
  }
})

// Get render result
app.get('/api/render/:filename', (req, res) => {
  const filePath = path.join(__dirname, '../renders', req.params.filename)
  res.download(filePath)
})

// List queued jobs
app.get('/api/jobs', async (req, res) => {
  try {
    const waiting = await videoQueue.getWaiting()
    const active = await videoQueue.getActive()
    const completed = await videoQueue.getCompleted()
    const failed = await videoQueue.getFailed()

    res.json({
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      jobs: {
        waiting: waiting.slice(0, 10).map(j => ({ id: j.id, data: j.data })),
        active: active.slice(0, 10).map(j => ({ id: j.id, data: j.data }))
      }
    })
  } catch (error) {
    console.error('Jobs list error:', error)
    res.status(500).json({ error: 'Failed to list jobs' })
  }
})

// Start server
app.listen(PORT, () => {
  console.log(`🎥 veejaY API server running on port ${PORT}`)
  console.log(`📡 Redis connection: ${redisHost}:${redisPort}`)
})
