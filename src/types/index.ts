export interface LayerParams {
  crtCurvature: number
  scanlineIntensity: number
  phosphorPersistence: number
  rgbOffset: number
  glitchIntensity: number
  datamoshAmount: number
  bloomIntensity: number
  lfoSpeed: number
  lfoDepth: number
  hueShift: number
  saturation: number
  lfoValue: number
  audioBass: number
  audioMid: number
  audioHigh: number
}

export interface Layer {
  enabled: boolean
  params: LayerParams
  sourceType: 'procedural' | 'image' | 'video' | 'webcam'
  blendMode: 'normal' | 'add' | 'multiply' | 'screen'
}

export interface AudioAnalysisData {
  frequencies: Float32Array
  waveform: Float32Array
  bass: number
  mid: number
  high: number
}
