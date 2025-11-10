export class AudioEngine {
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private microphone: MediaStreamAudioSourceNode | null = null
  private dataArray: Float32Array = new Float32Array(128)
  private isReactive: boolean = false

  async init() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.fftSize = 256
      this.analyser.smoothingTimeConstant = 0.8
      
      const bufferLength = this.analyser.frequencyBinCount
      const buffer = new ArrayBuffer(bufferLength * 4)
      this.dataArray = new Float32Array(buffer)
    } catch (error) {
      console.error('Failed to initialize audio context:', error)
    }
  }

  async setReactive(enabled: boolean) {
    this.isReactive = enabled

    if (enabled && !this.microphone) {
      try {
        // Check if mediaDevices API is available
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('MediaDevices API not supported in this browser')
        }

        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        })
        
        if (this.audioContext && this.analyser) {
          // Resume audio context if suspended (browser autoplay policy)
          if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume()
          }
          
          this.microphone = this.audioContext.createMediaStreamSource(stream)
          this.microphone.connect(this.analyser)
          console.log('Audio input connected successfully')
        }
      } catch (error) {
        console.error('Failed to access microphone:', error)
        this.isReactive = false
        
        // Provide user-friendly error messages
        if ((error as Error).name === 'NotAllowedError') {
          alert('Microphone access denied. Please grant permission in your browser settings.')
        } else if ((error as Error).name === 'NotFoundError') {
          alert('No microphone found. Please connect a microphone and try again.')
        } else {
          alert('Failed to access microphone: ' + (error as Error).message)
        }
      }
    } else if (!enabled && this.microphone) {
      try {
        this.microphone.disconnect()
        this.microphone = null
        console.log('Audio input disconnected')
      } catch (error) {
        console.error('Failed to disconnect microphone:', error)
      }
    }
  }

  getAnalysisData(): Float32Array {
    if (!this.isReactive || !this.analyser) {
      return new Float32Array(0)
    }

    // @ts-ignore - TypeScript strict type checking issue with Float32Array
    this.analyser.getFloatFrequencyData(this.dataArray)
    
    // Normalize the data from dB to 0-1 range
    const buffer = new ArrayBuffer(this.dataArray.length * 4)
    const normalized = new Float32Array(buffer)
    for (let i = 0; i < this.dataArray.length; i++) {
      normalized[i] = (this.dataArray[i] + 100) / 100 // Assuming -100 to 0 dB range
      normalized[i] = Math.max(0, Math.min(1, normalized[i]))
    }
    
    return normalized
  }

  dispose() {
    if (this.microphone) {
      this.microphone.disconnect()
    }
    if (this.audioContext) {
      this.audioContext.close()
    }
  }
}
