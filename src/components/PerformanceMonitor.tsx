import React, { useState, useEffect, useRef } from 'react'
import { PerformanceMonitor as PerfMon, MemoryMonitor } from '../utils/performance'
import '../styles/PerformanceMonitor.css'

interface PerformanceMonitorProps {
  enabled: boolean
}

const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({ enabled }) => {
  const [fps, setFps] = useState(60)
  const [memory, setMemory] = useState<{ used: number; total: number; limit: number } | null>(null)
  const perfMonitor = useRef(new PerfMon())
  const memMonitor = useRef(new MemoryMonitor())
  const frameRef = useRef<number>(0)

  useEffect(() => {
    if (!enabled) return

    const updateMetrics = () => {
      const currentFps = perfMonitor.current.update()
      setFps(Math.round(currentFps))
      
      // Update memory less frequently (every 60 frames)
      if (perfMonitor.current.getFrameCount() % 60 === 0) {
        const mem = memMonitor.current.getMemoryUsageMB()
        setMemory(mem)
      }
      
      frameRef.current = requestAnimationFrame(updateMetrics)
    }

    frameRef.current = requestAnimationFrame(updateMetrics)

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
    }
  }, [enabled])

  if (!enabled) return null

  const fpsColor = fps >= 50 ? '#0f0' : fps >= 30 ? '#fc0' : '#f00'
  const memUsagePercent = memory ? (memory.used / memory.limit) * 100 : 0
  const memColor = memUsagePercent < 70 ? '#0f0' : memUsagePercent < 85 ? '#fc0' : '#f00'

  return (
    <div className="performance-monitor">
      <div className="perf-metric">
        <span className="perf-label">FPS</span>
        <span className="perf-value" style={{ color: fpsColor }}>
          {fps}
        </span>
      </div>
      
      {memory && (
        <div className="perf-metric">
          <span className="perf-label">RAM</span>
          <span className="perf-value" style={{ color: memColor }}>
            {memory.used}MB
          </span>
        </div>
      )}
    </div>
  )
}

export default PerformanceMonitor
