import { WebGLRenderer } from './WebGLRenderer'
import { Layer, LayerParams } from '../types'

export class PatchManager {
  private layers: Layer[] = []
  // private renderer: WebGLRenderer | null = null

  constructor() {
    // Initialize with one default layer
    this.addLayer()
  }

  setRenderer(_renderer: WebGLRenderer) {
    // Renderer reference stored for future use
  }

  addLayer() {
    const layer: Layer = {
      enabled: true,
      params: this.getDefaultParams(),
      sourceType: 'procedural',
      blendMode: 'normal'
    }
    this.layers.push(layer)
  }

  removeLayer(index: number) {
    if (this.layers.length > 1 && index >= 0 && index < this.layers.length) {
      this.layers.splice(index, 1)
    } else if (this.layers.length <= 1) {
      console.warn('Cannot remove the last layer')
    } else {
      console.error('Invalid layer index:', index)
    }
  }

  toggleLayer(index: number) {
    if (index >= 0 && index < this.layers.length && this.layers[index]) {
      this.layers[index].enabled = !this.layers[index].enabled
    } else {
      console.error('Invalid layer index:', index)
    }
  }

  getLayers(): Layer[] {
    return this.layers
  }

  getLayerParams(index: number): LayerParams {
    return this.layers[index]?.params || this.getDefaultParams()
  }

  updateLayerParam(index: number, key: string, value: number) {
    if (index >= 0 && index < this.layers.length && this.layers[index]) {
      // Validate the key exists in LayerParams
      if (key in this.layers[index].params) {
        // Clamp value to reasonable ranges
        const clampedValue = Math.max(-1000, Math.min(10000, value))
        this.layers[index].params[key as keyof LayerParams] = clampedValue
      } else {
        console.error('Invalid parameter key:', key)
      }
    } else {
      console.error('Invalid layer index:', index)
    }
  }

  update(time: number, audioData: Float32Array) {
    // Update each layer with time and audio data
    this.layers.forEach(layer => {
      if (layer.enabled) {
        // Apply LFO modulation
        const lfoValue = Math.sin(time * 0.001 * layer.params.lfoSpeed) * layer.params.lfoDepth
        
        // Store LFO value for shader use
        layer.params.lfoValue = lfoValue
        
        // Audio reactive modulation (if audio data available)
        if (audioData.length > 0) {
          const bass = audioData[0] || 0
          const mid = audioData[Math.floor(audioData.length / 2)] || 0
          const high = audioData[audioData.length - 1] || 0
          
          layer.params.audioBass = bass
          layer.params.audioMid = mid
          layer.params.audioHigh = high
        }
      }
    })
  }

  loadPreset(presetId: string) {
    // Clear existing layers
    this.layers = []
    
    // Load preset configuration
    switch (presetId) {
      case 'retro_crt':
        this.addLayer()
        this.layers[0].params = {
          ...this.getDefaultParams(),
          crtCurvature: 0.4,
          scanlineIntensity: 0.6,
          phosphorPersistence: 0.3,
          rgbOffset: 0.003,
          bloomIntensity: 0.5
        }
        break
      
      case 'neon_glitch':
        this.addLayer()
        this.layers[0].params = {
          ...this.getDefaultParams(),
          glitchIntensity: 0.7,
          rgbOffset: 0.015,
          bloomIntensity: 1.5,
          saturation: 1.8,
          hueShift: 180,
          lfoSpeed: 5
        }
        break
      
      case 'vhs_nightmare':
        this.addLayer()
        this.layers[0].params = {
          ...this.getDefaultParams(),
          datamoshAmount: 0.8,
          scanlineIntensity: 0.9,
          glitchIntensity: 0.6,
          phosphorPersistence: 0.7,
          rgbOffset: 0.01,
          lfoSpeed: 2
        }
        break
      
      case 'circuit_bent':
        this.addLayer()
        this.layers[0].params = {
          ...this.getDefaultParams(),
          glitchIntensity: 0.9,
          datamoshAmount: 0.5,
          rgbOffset: 0.02,
          lfoSpeed: 8,
          lfoDepth: 0.8
        }
        break
      
      case 'phosphor_dreams':
        this.addLayer()
        this.layers[0].params = {
          ...this.getDefaultParams(),
          phosphorPersistence: 0.9,
          bloomIntensity: 1.2,
          crtCurvature: 0.3,
          scanlineIntensity: 0.4,
          saturation: 1.5
        }
        break
      
      case 'analog_chaos':
        this.addLayer()
        this.layers[0].params = {
          ...this.getDefaultParams(),
          glitchIntensity: 0.85,
          datamoshAmount: 0.6,
          crtCurvature: 0.5,
          scanlineIntensity: 0.7,
          rgbOffset: 0.012,
          bloomIntensity: 1.0,
          lfoSpeed: 6,
          lfoDepth: 0.7
        }
        break
      
      default:
        this.addLayer()
    }
  }

  randomize() {
    if (this.layers.length === 0) this.addLayer()
    
    const layer = this.layers[0]
    layer.params = {
      crtCurvature: Math.random() * 0.8,
      scanlineIntensity: Math.random(),
      phosphorPersistence: Math.random(),
      rgbOffset: Math.random() * 0.03,
      glitchIntensity: Math.random(),
      datamoshAmount: Math.random(),
      bloomIntensity: Math.random() * 2,
      lfoSpeed: Math.random() * 10,
      lfoDepth: Math.random(),
      hueShift: Math.random() * 360,
      saturation: 0.5 + Math.random() * 1.5,
      lfoValue: 0,
      audioBass: 0,
      audioMid: 0,
      audioHigh: 0
    }
  }

  private getDefaultParams(): LayerParams {
    return {
      crtCurvature: 0.2,
      scanlineIntensity: 0.3,
      phosphorPersistence: 0.2,
      rgbOffset: 0.005,
      glitchIntensity: 0.1,
      datamoshAmount: 0.0,
      bloomIntensity: 0.3,
      lfoSpeed: 1.0,
      lfoDepth: 0.3,
      hueShift: 0,
      saturation: 1.0,
      lfoValue: 0,
      audioBass: 0,
      audioMid: 0,
      audioHigh: 0
    }
  }

  dispose() {
    this.layers = []
  }
}
