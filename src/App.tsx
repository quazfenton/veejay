import React, { useState, useEffect } from 'react'
import VideoCanvas from './components/VideoCanvas'
import ControlPanel from './components/ControlPanel'
import CompatibilityCheck from './components/CompatibilityCheck'
import PerformanceMonitor from './components/PerformanceMonitor'
import DiagnosticsPanel from './components/DiagnosticsPanel'
import { PatchManager } from './core/PatchManager'
import { AudioEngine } from './core/AudioEngine'
import { printWebGLDiagnostics } from './utils/webgl-diagnostics'
import { logPerformanceMetrics } from './utils/performance'
import './styles/App.css'

const App: React.FC = () => {
  const [patchManager] = useState(() => new PatchManager())
  const [audioEngine] = useState(() => new AudioEngine())
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [showPerf, setShowPerf] = useState(false)
  const [showDiagnostics, setShowDiagnostics] = useState(false)

  useEffect(() => {
    // Initialize audio engine
    audioEngine.init()
    
    // Log diagnostics on startup
    console.log('🎨 veejaY - Analog Video Synth Simulator')
    printWebGLDiagnostics()
    logPerformanceMetrics()
    
    // Cleanup on unmount
    return () => {
      audioEngine.dispose()
      patchManager.dispose()
    }
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const toggleRecording = () => {
    setIsRecording(!isRecording)
    // Recording logic handled in VideoCanvas
  }

  return (
    <>
      <CompatibilityCheck onClose={() => {}} />
      
      <div className="app">
        <div className={`canvas-container ${isFullscreen ? 'fullscreen' : ''}`}>
          <VideoCanvas 
            patchManager={patchManager}
            audioEngine={audioEngine}
            isRecording={isRecording}
          />
        </div>
        
        {!isFullscreen && (
          <ControlPanel 
            patchManager={patchManager}
            audioEngine={audioEngine}
          />
        )}

        <div className="toolbar">
          <button onClick={toggleFullscreen}>
            {isFullscreen ? '⊡ Exit Fullscreen' : '⊠ Fullscreen'}
          </button>
          <button 
            onClick={toggleRecording}
            className={isRecording ? 'recording' : ''}
          >
            {isRecording ? '⏹ Stop Recording' : '⏺ Record'}
          </button>
          <button onClick={() => setShowPerf(!showPerf)}>
            {showPerf ? '📊 Hide Stats' : '📊 Show Stats'}
          </button>
          <button onClick={() => setShowDiagnostics(true)}>
            🔧 Diagnostics
          </button>
        </div>

        <PerformanceMonitor enabled={showPerf} />
        <DiagnosticsPanel 
          isOpen={showDiagnostics} 
          onClose={() => setShowDiagnostics(false)} 
        />
      </div>
    </>
  )
}

export default App
