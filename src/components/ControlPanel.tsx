import React, { useState, useEffect } from 'react'
import { PatchManager } from '../core/PatchManager'
import { AudioEngine } from '../core/AudioEngine'
import LayerControls from './LayerControls'
import EffectControls from './EffectControls'
import PresetSelector from './PresetSelector'
import '../styles/ControlPanel.css'

interface ControlPanelProps {
  patchManager: PatchManager
  audioEngine: AudioEngine
}

const ControlPanel: React.FC<ControlPanelProps> = ({ patchManager, audioEngine }) => {
  const [selectedLayer, setSelectedLayer] = useState(0)
  const [audioReactive, setAudioReactive] = useState(false)

  useEffect(() => {
    audioEngine.setReactive(audioReactive)
  }, [audioReactive, audioEngine])

  return (
    <div className="control-panel">
      <div className="panel-header">
        <h1>veejaY</h1>
        <p className="subtitle">Analog Video Synth Simulator</p>
      </div>

      <div className="panel-section">
        <h3>⚡ Audio Reactivity</h3>
        <label className="toggle">
          <input
            type="checkbox"
            checked={audioReactive}
            onChange={(e) => setAudioReactive(e.target.checked)}
          />
          <span>Audio Input {audioReactive ? 'ON' : 'OFF'}</span>
        </label>
      </div>

      <PresetSelector patchManager={patchManager} />

      <LayerControls
        patchManager={patchManager}
        selectedLayer={selectedLayer}
        onLayerSelect={setSelectedLayer}
      />

      <EffectControls
        patchManager={patchManager}
        layerIndex={selectedLayer}
      />
    </div>
  )
}

export default ControlPanel
