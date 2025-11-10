import Queue from 'bull'
import { spawn } from 'child_process'
import path from 'path'
import fs from 'fs'

const redisHost = process.env.REDIS_HOST || 'localhost'
const redisPort = process.env.REDIS_PORT || 6379

// Create worker queue
const videoQueue = new Queue('video-processing', {
  redis: { host: redisHost, port: redisPort }
})

// Ensure directories exist
const uploadsDir = './uploads'
const rendersDir = './renders'

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

if (!fs.existsSync(rendersDir)) {
  fs.mkdirSync(rendersDir, { recursive: true })
}

// Process video with FFmpeg
async function processVideo(job) {
  const { filePath, fileName, effects } = job.data
  const outputFileName = `processed-${Date.now()}-${fileName}.mp4`
  const outputPath = path.join(rendersDir, outputFileName)

  return new Promise((resolve, reject) => {
    // Build FFmpeg filter chain based on effects
    const filters = []

    // CRT curvature simulation (lens distortion)
    if (effects.crtCurvature > 0) {
      filters.push(`lenscorrection=k1=${effects.crtCurvature * 0.5}:k2=${effects.crtCurvature * 0.3}`)
    }

    // Scanlines
    if (effects.scanlineIntensity > 0) {
      filters.push(`drawgrid=width=1:height=2:thickness=1:color=black@${effects.scanlineIntensity}`)
    }

    // RGB offset (chromatic aberration simulation)
    if (effects.rgbOffset > 0) {
      const offset = Math.floor(effects.rgbOffset * 20)
      filters.push(`split=3[r][g][b]`)
      filters.push(`[r]lutrgb=g=0:b=0,crop=iw-${offset}:ih:${offset}:0[r2]`)
      filters.push(`[g]lutrgb=r=0:b=0[g2]`)
      filters.push(`[b]lutrgb=r=0:g=0,crop=iw-${offset}:ih:0:0[b2]`)
      filters.push(`[r2][g2]blend=all_mode=addition[rg]`)
      filters.push(`[rg][b2]blend=all_mode=addition`)
    }

    // Noise/grain for analog feel
    if (effects.glitchIntensity > 0) {
      filters.push(`noise=alls=${Math.floor(effects.glitchIntensity * 30)}:allf=t`)
    }

    // Color adjustments
    if (effects.saturation !== 1.0) {
      filters.push(`eq=saturation=${effects.saturation}`)
    }

    if (effects.hueShift > 0) {
      filters.push(`hue=h=${effects.hueShift}`)
    }

    // Bloom/glow
    if (effects.bloomIntensity > 0) {
      filters.push(`gblur=sigma=${effects.bloomIntensity * 5}`)
    }

    const filterChain = filters.length > 0 ? ['-vf', filters.join(',')] : []

    // FFmpeg command
    const ffmpeg = spawn('ffmpeg', [
      '-i', filePath,
      ...filterChain,
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-y',
      outputPath
    ])

    let progress = 0
    let duration = 0

    ffmpeg.stderr.on('data', (data) => {
      const output = data.toString()
      
      // Extract duration
      const durationMatch = output.match(/Duration: (\d{2}):(\d{2}):(\d{2})/)
      if (durationMatch) {
        duration = parseInt(durationMatch[1]) * 3600 + 
                   parseInt(durationMatch[2]) * 60 + 
                   parseInt(durationMatch[3])
      }

      // Extract progress
      const timeMatch = output.match(/time=(\d{2}):(\d{2}):(\d{2})/)
      if (timeMatch && duration > 0) {
        const currentTime = parseInt(timeMatch[1]) * 3600 + 
                           parseInt(timeMatch[2]) * 60 + 
                           parseInt(timeMatch[3])
        progress = Math.floor((currentTime / duration) * 100)
        job.progress(progress)
      }
    })

    ffmpeg.on('close', (code) => {
      if (code === 0) {
        // Clean up input file
        fs.unlinkSync(filePath)
        resolve({ outputFileName, outputPath })
      } else {
        reject(new Error(`FFmpeg exited with code ${code}`))
      }
    })

    ffmpeg.on('error', (error) => {
      reject(error)
    })
  })
}

// Worker processor
videoQueue.process(async (job) => {
  console.log(`🎬 Processing job ${job.id}...`)
  
  try {
    const result = await processVideo(job)
    console.log(`✅ Job ${job.id} completed: ${result.outputFileName}`)
    return result
  } catch (error) {
    console.error(`❌ Job ${job.id} failed:`, error)
    throw error
  }
})

// Event handlers
videoQueue.on('completed', (job, result) => {
  console.log(`📦 Job ${job.id} completed with result:`, result)
})

videoQueue.on('failed', (job, error) => {
  console.error(`💥 Job ${job.id} failed:`, error.message)
})

videoQueue.on('active', (job) => {
  console.log(`⚡ Job ${job.id} is now active`)
})

console.log(`🔄 veejaY worker started`)
console.log(`📡 Redis connection: ${redisHost}:${redisPort}`)
console.log(`📂 Uploads dir: ${path.resolve(uploadsDir)}`)
console.log(`📂 Renders dir: ${path.resolve(rendersDir)}`)
