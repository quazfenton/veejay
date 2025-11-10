/**
 * WebGL diagnostics and troubleshooting utilities
 */

export interface WebGLDiagnostics {
  supported: boolean
  version: string
  vendor: string
  renderer: string
  maxTextureSize: number
  maxVertexAttribs: number
  maxVaryingVectors: number
  maxFragmentUniforms: number
  maxVertexUniforms: number
  extensions: string[]
  issues: string[]
  recommendations: string[]
}

export function getWebGLDiagnostics(): WebGLDiagnostics {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
  
  const diagnostics: WebGLDiagnostics = {
    supported: false,
    version: 'Unknown',
    vendor: 'Unknown',
    renderer: 'Unknown',
    maxTextureSize: 0,
    maxVertexAttribs: 0,
    maxVaryingVectors: 0,
    maxFragmentUniforms: 0,
    maxVertexUniforms: 0,
    extensions: [],
    issues: [],
    recommendations: []
  }

  if (!gl) {
    diagnostics.issues.push('WebGL is not supported in this browser')
    diagnostics.recommendations.push('Try using Chrome, Firefox, or Edge')
    diagnostics.recommendations.push('Update your graphics drivers')
    diagnostics.recommendations.push('Enable hardware acceleration in browser settings')
    return diagnostics
  }

  diagnostics.supported = true
  
  const glContext = gl as WebGLRenderingContext

  // Get WebGL version
  const version = glContext.getParameter(glContext.VERSION)
  diagnostics.version = version || 'Unknown'

  // Get vendor and renderer
  const debugInfo = glContext.getExtension('WEBGL_debug_renderer_info')
  if (debugInfo) {
    diagnostics.vendor = glContext.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || 'Unknown'
    diagnostics.renderer = glContext.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || 'Unknown'
  } else {
    diagnostics.vendor = glContext.getParameter(glContext.VENDOR) || 'Unknown'
    diagnostics.renderer = glContext.getParameter(glContext.RENDERER) || 'Unknown'
  }

  // Get limits
  diagnostics.maxTextureSize = glContext.getParameter(glContext.MAX_TEXTURE_SIZE) || 0
  diagnostics.maxVertexAttribs = glContext.getParameter(glContext.MAX_VERTEX_ATTRIBS) || 0
  diagnostics.maxVaryingVectors = glContext.getParameter(glContext.MAX_VARYING_VECTORS) || 0
  diagnostics.maxFragmentUniforms = glContext.getParameter(glContext.MAX_FRAGMENT_UNIFORM_VECTORS) || 0
  diagnostics.maxVertexUniforms = glContext.getParameter(glContext.MAX_VERTEX_UNIFORM_VECTORS) || 0

  // Get extensions
  const extensions = glContext.getSupportedExtensions()
  if (extensions) {
    diagnostics.extensions = extensions
  }

  // Analyze for issues
  if (diagnostics.maxTextureSize < 4096) {
    diagnostics.issues.push(`Low max texture size: ${diagnostics.maxTextureSize}px`)
    diagnostics.recommendations.push('Consider using lower resolution settings')
  }

  if (diagnostics.renderer.toLowerCase().includes('swiftshader') || 
      diagnostics.renderer.toLowerCase().includes('software')) {
    diagnostics.issues.push('Software rendering detected (no GPU acceleration)')
    diagnostics.recommendations.push('Enable hardware acceleration in browser')
    diagnostics.recommendations.push('Update graphics drivers')
  }

  if (!diagnostics.extensions.includes('OES_texture_float')) {
    diagnostics.issues.push('Float textures not supported')
    diagnostics.recommendations.push('Some effects may have reduced quality')
  }

  if (!diagnostics.extensions.includes('WEBGL_depth_texture')) {
    diagnostics.issues.push('Depth textures not supported')
  }

  // Check for specific problematic GPUs/configurations
  const renderer = diagnostics.renderer.toLowerCase()
  if (renderer.includes('intel') && renderer.includes('hd')) {
    diagnostics.issues.push('Intel integrated graphics detected')
    diagnostics.recommendations.push('Performance may be limited')
    diagnostics.recommendations.push('Consider reducing effect intensities')
  }

  return diagnostics
}

export function printWebGLDiagnostics(): void {
  const diag = getWebGLDiagnostics()
  
  console.group('🎮 WebGL Diagnostics')
  console.log('Supported:', diag.supported)
  console.log('Version:', diag.version)
  console.log('Vendor:', diag.vendor)
  console.log('Renderer:', diag.renderer)
  console.log('Max Texture Size:', diag.maxTextureSize)
  console.log('Max Vertex Attribs:', diag.maxVertexAttribs)
  console.log('Extensions:', diag.extensions.length)
  
  if (diag.issues.length > 0) {
    console.warn('Issues:', diag.issues)
  }
  
  if (diag.recommendations.length > 0) {
    console.info('Recommendations:', diag.recommendations)
  }
  
  console.groupEnd()
}

export function createWebGLReport(): string {
  const diag = getWebGLDiagnostics()
  
  let report = '=== WebGL Diagnostics Report ===\n\n'
  report += `Supported: ${diag.supported}\n`
  report += `Version: ${diag.version}\n`
  report += `Vendor: ${diag.vendor}\n`
  report += `Renderer: ${diag.renderer}\n`
  report += `Max Texture Size: ${diag.maxTextureSize}px\n`
  report += `Max Vertex Attributes: ${diag.maxVertexAttribs}\n`
  report += `Max Varying Vectors: ${diag.maxVaryingVectors}\n`
  report += `Max Fragment Uniforms: ${diag.maxFragmentUniforms}\n`
  report += `Max Vertex Uniforms: ${diag.maxVertexUniforms}\n`
  report += `\nExtensions (${diag.extensions.length}):\n`
  report += diag.extensions.map(ext => `  - ${ext}`).join('\n')
  
  if (diag.issues.length > 0) {
    report += '\n\n⚠️ Issues:\n'
    report += diag.issues.map(issue => `  - ${issue}`).join('\n')
  }
  
  if (diag.recommendations.length > 0) {
    report += '\n\n💡 Recommendations:\n'
    report += diag.recommendations.map(rec => `  - ${rec}`).join('\n')
  }
  
  return report
}

export function copyDiagnosticsToClipboard(): boolean {
  try {
    const report = createWebGLReport()
    navigator.clipboard.writeText(report)
    console.log('Diagnostics copied to clipboard')
    return true
  } catch (error) {
    console.error('Failed to copy diagnostics:', error)
    return false
  }
}
