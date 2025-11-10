import React from 'react'
import { PatchManager } from '../core/PatchManager'
import '../styles/LayerControls.css'

interface LayerControlsProps {
  patchManager: PatchManager
  selectedLayer: number
  onLayerSelect: (index: number) => void
}

const LayerControls: React.FC<LayerControlsProps> = ({
  patchManager,
  selectedLayer,
  onLayerSelect
}) => {
  const layers = patchManager.getLayers()

  const addLayer = () => {
    patchManager.addLayer()
  }

  const removeLayer = (index: number) => {
    patchManager.removeLayer(index)
  }

  const toggleLayer = (index: number) => {
    patchManager.toggleLayer(index)
  }

  return (
    <div className="panel-section">
      <h3>🎚️ Layers</h3>
      <div className="layer-list">
        {layers.map((layer, index) => (
          <div
            key={index}
            className={`layer-item ${selectedLayer === index ? 'selected' : ''} ${layer.enabled ? '' : 'disabled'}`}
            onClick={() => onLayerSelect(index)}
          >
            <span className="layer-name">Layer {index + 1}</span>
            <div className="layer-actions">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleLayer(index)
                }}
                style={{ width: 'auto', padding: '5px 10px', marginBottom: 0 }}
              >
                {layer.enabled ? '👁' : '🚫'}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  removeLayer(index)
                }}
                style={{ width: 'auto', padding: '5px 10px', marginBottom: 0 }}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={addLayer}>+ Add Layer</button>
    </div>
  )
}

export default LayerControls
