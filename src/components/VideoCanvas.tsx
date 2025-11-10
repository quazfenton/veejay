import React, { useRef, useEffect } from 'react'
import { WebGLRenderer } from '../core/WebGLRenderer'
import { PatchManager } from '../core/PatchManager'
import { AudioEngine } from '../core/AudioEngine'

interface VideoCanvasProps {
  patchManager: PatchManager
  audioEngine: AudioEngine
  isRecording: boolean
}

const VideoCanvas: React.FC<VideoCanvasProps> = ({ 
  patchManager, 
  audioEngine,
  isRecording 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<WebGLRenderer | null>(null)
  const animationFrameRef = useRef<number>(0)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])

  useEffect(() => {
    if (!canvasRef.current) return

    // Initialize WebGL renderer with error handling
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer(canvasRef.current)
      rendererRef.current = renderer
      patchManager.setRenderer(renderer)
    } catch (error) {
      console.error('Failed to initialize WebGL renderer:', error)
      alert('WebGL is not supported or failed to initialize. Please try a different browser.')
      return
    }

    // Animation loop
    const animate = (time: number) => {
      if (!rendererRef.current) return
      
      // Get audio data
      const audioData = audioEngine.getAnalysisData()
      
      // Update patches with audio data
      patchManager.update(time, audioData)
      
      // Render frame
      rendererRef.current.render(patchManager.getLayers())
      
      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animationFrameRef.current = requestAnimationFrame(animate)

    // Handle resize with debouncing
    let resizeTimeout: NodeJS.Timeout
    const handleResize = () => {
      clearTimeout(resizeTimeout)
      resizeTimeout = setTimeout(() => {
        if (canvasRef.current && rendererRef.current) {
          const width = canvasRef.current.clientWidth
          const height = canvasRef.current.clientHeight
          rendererRef.current.resize(width, height)
        }
      }, 100)
    }
    window.addEventListener('resize', handleResize)
    handleResize()

    return () => {
      cancelAnimationFrame(animationFrameRef.current)
      window.removeEventListener('resize', handleResize)
      if (rendererRef.current) {
        rendererRef.current.dispose()
      }
    }
  }, [patchManager, audioEngine])

  // Handle recording
  useEffect(() => {
    if (!canvasRef.current) return

    if (isRecording) {
      try {
        const stream = canvasRef.current.captureStream(30)
        
        // Check supported MIME types and use the best available
        let mimeType = 'video/webm;codecs=vp9'
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'video/webm;codecs=vp8'
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = 'video/webm'
          }
        }
        
        const recorder = new MediaRecorder(stream, {
          mimeType,
          videoBitsPerSecond: 5000000
        })

      recordedChunksRef.current = []

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = () => {
        try {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `veejay-${Date.now()}.webm`
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          setTimeout(() => URL.revokeObjectURL(url), 100)
          console.log(`Recording saved: ${(blob.size / 1024 / 1024).toFixed(2)} MB`)
        } catch (error) {
          console.error('Failed to save recording:', error)
          alert('Failed to save recording. Please try again.')
        }
      }

      recorder.onerror = (event) => {
        console.error('MediaRecorder error:', event)
        alert('Recording error occurred. Recording stopped.')
      }

      recorder.start()
      mediaRecorderRef.current = recorder
      } catch (error) {
        console.error('Failed to start recording:', error)
        alert('Failed to start recording. Your browser may not support this feature.')
      }
    } else {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop()
      }
    }
  }, [isRecording])

  return (
    <canvas 
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        imageRendering: 'pixelated'
      }}
    />
  )
}

export default VideoCanvas
