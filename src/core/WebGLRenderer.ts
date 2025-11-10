import { Layer } from '../types'
import { vertexShaderSource, fragmentShaderSource } from './shaders'

export class WebGLRenderer {
  private canvas: HTMLCanvasElement
  private gl: WebGLRenderingContext
  private program: WebGLProgram | null = null
  // private framebuffer: WebGLFramebuffer | null = null
  // private texture: WebGLTexture | null = null
  private persistenceTexture: WebGLTexture | null = null
  private width: number = 800
  private height: number = 600
  private time: number = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    
    // Try WebGL2 first, fall back to WebGL1
    let gl = canvas.getContext('webgl2', { 
      preserveDrawingBuffer: true,
      antialias: false,
      powerPreference: 'high-performance'
    }) as WebGLRenderingContext | null
    
    if (!gl) {
      gl = canvas.getContext('webgl', { 
        preserveDrawingBuffer: true,
        antialias: false,
        powerPreference: 'high-performance'
      })
    }
    
    if (!gl) {
      gl = canvas.getContext('experimental-webgl', { 
        preserveDrawingBuffer: true,
        antialias: false 
      }) as WebGLRenderingContext | null
    }
    
    if (!gl) {
      throw new Error('WebGL is not supported in this browser. Please try Chrome, Firefox, or Edge.')
    }
    
    this.gl = gl
    
    // Check for required extensions
    const ext = gl.getExtension('OES_texture_float')
    if (!ext) {
      console.warn('OES_texture_float not supported, some effects may be limited')
    }
    
    try {
      this.initShaders()
      this.initBuffers()
      this.initTextures()
    } catch (error) {
      console.error('WebGL initialization failed:', error)
      throw new Error('Failed to initialize WebGL: ' + (error as Error).message)
    }
  }

  private initShaders() {
    const gl = this.gl

    // Create vertex shader
    const vertexShader = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vertexShader, vertexShaderSource)
    gl.compileShader(vertexShader)

    if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
      console.error('Vertex shader compilation error:', gl.getShaderInfoLog(vertexShader))
      return
    }

    // Create fragment shader
    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.shaderSource(fragmentShader, fragmentShaderSource)
    gl.compileShader(fragmentShader)

    if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
      console.error('Fragment shader compilation error:', gl.getShaderInfoLog(fragmentShader))
      return
    }

    // Create program
    this.program = gl.createProgram()!
    gl.attachShader(this.program, vertexShader)
    gl.attachShader(this.program, fragmentShader)
    gl.linkProgram(this.program)

    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      console.error('Program linking error:', gl.getProgramInfoLog(this.program))
      return
    }

    gl.useProgram(this.program)
  }

  private initBuffers() {
    const gl = this.gl

    // Create a quad that covers the screen
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1,
    ])

    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)

    const positionLocation = gl.getAttribLocation(this.program!, 'a_position')
    gl.enableVertexAttribArray(positionLocation)
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)
  }

  private initTextures() {
    const gl = this.gl

    // Create texture for persistence/feedback
    this.persistenceTexture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, this.persistenceTexture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.width, this.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  }

  resize(width: number, height: number) {
    // Ensure dimensions are valid and within WebGL limits
    const gl = this.gl
    const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE)
    
    width = Math.max(1, Math.min(width, maxSize))
    height = Math.max(1, Math.min(height, maxSize))
    
    this.width = width
    this.height = height
    this.canvas.width = width
    this.canvas.height = height
    this.gl.viewport(0, 0, width, height)

    // Resize persistence texture
    try {
      gl.bindTexture(gl.TEXTURE_2D, this.persistenceTexture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.width, this.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    } catch (error) {
      console.error('Failed to resize texture:', error)
    }
  }

  render(layers: Layer[]) {
    if (!this.program) {
      console.warn('WebGL program not initialized')
      return
    }

    const gl = this.gl
    this.time += 0.016 // ~60fps

    try {
      gl.clearColor(0, 0, 0, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
    } catch (error) {
      console.error('WebGL clear failed:', error)
      return
    }

    // Render each enabled layer
    layers.forEach((layer) => {
      if (!layer.enabled) return

      const params = layer.params

      // Set uniforms
      this.setUniform('u_time', this.time)
      this.setUniform('u_resolution', [this.width, this.height])
      
      // CRT parameters
      this.setUniform('u_crtCurvature', params.crtCurvature)
      this.setUniform('u_scanlineIntensity', params.scanlineIntensity)
      this.setUniform('u_phosphorPersistence', params.phosphorPersistence)
      
      // RGB fringing
      this.setUniform('u_rgbOffset', params.rgbOffset)
      
      // Glitch parameters
      this.setUniform('u_glitchIntensity', params.glitchIntensity)
      this.setUniform('u_datamoshAmount', params.datamoshAmount)
      
      // Bloom
      this.setUniform('u_bloomIntensity', params.bloomIntensity)
      
      // LFO
      this.setUniform('u_lfoValue', params.lfoValue || 0)
      
      // Color grading
      this.setUniform('u_hueShift', params.hueShift / 360.0)
      this.setUniform('u_saturation', params.saturation)
      
      // Audio reactivity
      this.setUniform('u_audioBass', params.audioBass || 0)
      this.setUniform('u_audioMid', params.audioMid || 0)
      this.setUniform('u_audioHigh', params.audioHigh || 0)

      // Bind persistence texture
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, this.persistenceTexture)
      this.setUniform('u_persistenceTexture', 0)

      // Draw
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    })

    // Copy current frame to persistence texture for next frame
    gl.bindTexture(gl.TEXTURE_2D, this.persistenceTexture)
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, this.width, this.height, 0)
  }

  private setUniform(name: string, value: number | number[]) {
    if (!this.program) return
    
    const location = this.gl.getUniformLocation(this.program, name)
    if (location === null) return

    if (typeof value === 'number') {
      this.gl.uniform1f(location, value)
    } else if (value.length === 2) {
      this.gl.uniform2f(location, value[0], value[1])
    } else if (value.length === 3) {
      this.gl.uniform3f(location, value[0], value[1], value[2])
    } else if (value.length === 4) {
      this.gl.uniform4f(location, value[0], value[1], value[2], value[3])
    }
  }

  dispose() {
    const gl = this.gl
    if (this.program) {
      gl.deleteProgram(this.program)
    }
    if (this.persistenceTexture) {
      gl.deleteTexture(this.persistenceTexture)
    }
  }
}
