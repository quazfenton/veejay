import React from 'react'
import { PatchManager } from '../core/PatchManager'

interface PresetSelectorProps {
  patchManager: PatchManager
}

const PRESETS = [
  { name: 'Retro CRT', id: 'retro_crt' },
  { name: 'Neon Glitch', id: 'neon_glitch' },
  { name: 'VHS Nightmare', id: 'vhs_nightmare' },
  { name: 'Circuit Bent', id: 'circuit_bent' },
  { name: 'Phosphor Dreams', id: 'phosphor_dreams' },
  { name: 'Analog Chaos', id: 'analog_chaos' }
]

const PresetSelector: React.FC<PresetSelectorProps> = ({ patchManager }) => {
  const loadPreset = (presetId: string) => {
    patchManager.loadPreset(presetId)
  }

  const randomize = () => {
    patchManager.randomize()
  }

  return (
    <div className="panel-section">
      <h3>💾 Presets</h3>
      <div className="preset-grid">
        {PRESETS.map(preset => (
          <button
            key={preset.id}
            onClick={() => loadPreset(preset.id)}
            style={{ fontSize: '10px', padding: '8px' }}
          >
            {preset.name}
          </button>
        ))}
      </div>
      <button onClick={randomize} style={{ marginTop: '10px' }}>
        🎲 Randomize
      </button>
    </div>
  )
}

export default PresetSelector
