/**
 * Performance monitoring utilities
 */

export class PerformanceMonitor {
  private frameCount: number = 0
  private lastTime: number = performance.now()
  private fps: number = 60
  private fpsHistory: number[] = []
  private readonly historyLength: number = 60

  update(): number {
    const currentTime = performance.now()
    const delta = currentTime - this.lastTime
    
    if (delta > 0) {
      const currentFps = 1000 / delta
      this.fpsHistory.push(currentFps)
      
      if (this.fpsHistory.length > this.historyLength) {
        this.fpsHistory.shift()
      }
      
      // Calculate average FPS
      this.fps = this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length
    }
    
    this.lastTime = currentTime
    this.frameCount++
    
    return this.fps
  }

  getFPS(): number {
    return Math.round(this.fps)
  }

  getFrameCount(): number {
    return this.frameCount
  }

  isPerformanceGood(): boolean {
    return this.fps >= 50
  }

  getPerformanceWarning(): string | null {
    if (this.fps < 30) {
      return 'Critical: FPS below 30. Consider reducing effect intensities.'
    } else if (this.fps < 50) {
      return 'Warning: FPS below 50. Performance may be degraded.'
    }
    return null
  }

  reset(): void {
    this.frameCount = 0
    this.lastTime = performance.now()
    this.fpsHistory = []
    this.fps = 60
  }
}

export class MemoryMonitor {
  getMemoryUsage(): {
    usedJSHeapSize: number
    totalJSHeapSize: number
    jsHeapSizeLimit: number
  } | null {
    // @ts-ignore - performance.memory is non-standard
    const memory = performance.memory
    
    if (memory) {
      return {
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit
      }
    }
    
    return null
  }

  getMemoryUsageMB(): {
    used: number
    total: number
    limit: number
  } | null {
    const memory = this.getMemoryUsage()
    
    if (memory) {
      return {
        used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
        total: Math.round(memory.totalJSHeapSize / 1024 / 1024),
        limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024)
      }
    }
    
    return null
  }

  isMemoryPressure(): boolean {
    const memory = this.getMemoryUsage()
    
    if (memory) {
      const usage = memory.usedJSHeapSize / memory.jsHeapSizeLimit
      return usage > 0.9 // 90% of limit
    }
    
    return false
  }

  getMemoryWarning(): string | null {
    const memory = this.getMemoryUsage()
    
    if (memory) {
      const usage = memory.usedJSHeapSize / memory.jsHeapSizeLimit
      
      if (usage > 0.95) {
        return 'Critical: Memory usage above 95%. Application may crash soon.'
      } else if (usage > 0.85) {
        return 'Warning: High memory usage. Consider refreshing the page.'
      }
    }
    
    return null
  }
}

export function detectPerformanceIssues(): {
  issues: string[]
  suggestions: string[]
} {
  const issues: string[] = []
  const suggestions: string[] = []

  // Check hardware concurrency
  const cores = navigator.hardwareConcurrency || 1
  if (cores < 4) {
    issues.push(`Low CPU cores: ${cores}`)
    suggestions.push('Reduce effect intensities for better performance')
  }

  // Check device memory (if available)
  // @ts-ignore - deviceMemory is experimental
  const deviceMemory = navigator.deviceMemory
  if (deviceMemory && deviceMemory < 4) {
    issues.push(`Low device memory: ${deviceMemory}GB`)
    suggestions.push('Close other tabs and applications')
  }

  // Check connection type (if available)
  // @ts-ignore - connection is experimental
  const connection = navigator.connection
  if (connection && connection.effectiveType) {
    if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
      issues.push('Slow network connection detected')
      suggestions.push('Network may affect loading times')
    }
  }

  return { issues, suggestions }
}

export function logPerformanceMetrics(): void {
  const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
  
  if (perfData) {
    console.group('📊 Performance Metrics')
    console.log('DOM Content Loaded:', Math.round(perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart), 'ms')
    console.log('Load Complete:', Math.round(perfData.loadEventEnd - perfData.loadEventStart), 'ms')
    console.log('Total Load Time:', Math.round(perfData.loadEventEnd - perfData.fetchStart), 'ms')
    console.groupEnd()
  }
}
