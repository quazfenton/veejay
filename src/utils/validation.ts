/**
 * Validation utilities for veejaY
 */

export function validateNumber(value: any, min: number, max: number, defaultValue: number): number {
  const num = parseFloat(value)
  if (isNaN(num)) return defaultValue
  return Math.max(min, Math.min(max, num))
}

export function validateInteger(value: any, min: number, max: number, defaultValue: number): number {
  const num = parseInt(value, 10)
  if (isNaN(num)) return defaultValue
  return Math.max(min, Math.min(max, num))
}

export function validateBoolean(value: any): boolean {
  return Boolean(value)
}

export function validateString(value: any, maxLength: number = 1000): string {
  if (typeof value !== 'string') return ''
  return value.slice(0, maxLength)
}

export function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      canvas.getContext('webgl') || 
      canvas.getContext('experimental-webgl')
    )
  } catch (e) {
    return false
  }
}

export function isWebGL2Supported(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!canvas.getContext('webgl2')
  } catch (e) {
    return false
  }
}

export function isAudioApiSupported(): boolean {
  return !!(
    window.AudioContext || 
    (window as any).webkitAudioContext
  )
}

export function isMediaRecorderSupported(): boolean {
  return typeof MediaRecorder !== 'undefined'
}

export function getMaxTextureSize(): number {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return 2048 // reasonable default
    return (gl as WebGLRenderingContext).getParameter(
      (gl as WebGLRenderingContext).MAX_TEXTURE_SIZE
    )
  } catch (e) {
    return 2048
  }
}

export function getBrowserInfo(): {
  name: string
  version: string
  platform: string
} {
  const ua = navigator.userAgent
  let name = 'Unknown'
  let version = 'Unknown'
  
  if (ua.indexOf('Firefox') > -1) {
    name = 'Firefox'
    version = ua.match(/Firefox\/([0-9.]+)/)?.[1] || 'Unknown'
  } else if (ua.indexOf('Chrome') > -1) {
    name = 'Chrome'
    version = ua.match(/Chrome\/([0-9.]+)/)?.[1] || 'Unknown'
  } else if (ua.indexOf('Safari') > -1) {
    name = 'Safari'
    version = ua.match(/Version\/([0-9.]+)/)?.[1] || 'Unknown'
  } else if (ua.indexOf('Edge') > -1 || ua.indexOf('Edg') > -1) {
    name = 'Edge'
    version = ua.match(/Edg\/([0-9.]+)/)?.[1] || 'Unknown'
  }
  
  return {
    name,
    version,
    platform: navigator.platform
  }
}

export function checkBrowserCompatibility(): {
  compatible: boolean
  warnings: string[]
  info: string[]
} {
  const warnings: string[] = []
  const info: string[] = []
  
  if (!isWebGLSupported()) {
    warnings.push('WebGL is not supported')
  } else {
    info.push('WebGL supported')
  }
  
  if (isWebGL2Supported()) {
    info.push('WebGL2 supported')
  }
  
  if (!isAudioApiSupported()) {
    warnings.push('Web Audio API not supported - audio reactivity unavailable')
  } else {
    info.push('Web Audio API supported')
  }
  
  if (!isMediaRecorderSupported()) {
    warnings.push('MediaRecorder not supported - recording unavailable')
  } else {
    info.push('MediaRecorder supported')
  }
  
  const maxTexSize = getMaxTextureSize()
  if (maxTexSize < 4096) {
    warnings.push(`Low max texture size: ${maxTexSize}px`)
  } else {
    info.push(`Max texture size: ${maxTexSize}px`)
  }
  
  const browser = getBrowserInfo()
  info.push(`Browser: ${browser.name} ${browser.version}`)
  
  const compatible = warnings.length === 0 || 
    (warnings.length === 1 && warnings[0].includes('MediaRecorder'))
  
  return { compatible, warnings, info }
}
