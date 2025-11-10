import React, { useState, useEffect } from 'react'
import { PatchManager } from '../core/PatchManager'
import '../styles/LayerControls.css'

interface EffectControlsProps {
  patchManager: PatchManager
  layerIndex: number
}

const EffectControls: React.FC<EffectControlsProps> = ({ patchManager, layerIndex }) => {
  const [params, setParams] = useState(patchManager.getLayerParams(layerIndex))

  useEffect(() => {
    setParams(patchManager.getLayerParams(layerIndex))
  }, [layerIndex, patchManager])

  const updateParam = (key: string, value: number) => {
    patchManager.updateLayerParam(layerIndex, key, value)
    setParams({ ...params, [key]: value })
  }

  return (
    <div className="panel-section">
      <h3>🎛️ Effects - Layer {layerIndex + 1}</h3>

      {/* CRT Effects */}
      <div className="effect-group">
        <h4>📺 CRT</h4>
        <div className="slider-control">
          <label>
            Curvature
            <span className="slider-value">{params.crtCurvature.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={params.crtCurvature}
            onChange={(e) => updateParam('crtCurvature', parseFloat(e.target.value))}
          />
        </div>

        <div className="slider-control">
          <label>
            Scanline Intensity
            <span className="slider-value">{params.scanlineIntensity.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={params.scanlineIntensity}
            onChange={(e) => updateParam('scanlineIntensity', parseFloat(e.target.value))}
          />
        </div>

        <div className="slider-control">
          <label>
            Phosphor Persistence
            <span className="slider-value">{params.phosphorPersistence.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={params.phosphorPersistence}
            onChange={(e) => updateParam('phosphorPersistence', parseFloat(e.target.value))}
          />
        </div>
      </div>

      {/* RGB Fringing */}
      <div className="effect-group">
        <h4>🌈 RGB Fringing</h4>
        <div className="slider-control">
          <label>
            Offset
            <span className="slider-value">{params.rgbOffset.toFixed(3)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="0.05"
            step="0.001"
            value={params.rgbOffset}
            onChange={(e) => updateParam('rgbOffset', parseFloat(e.target.value))}
          />
        </div>
      </div>

      {/* Glitch Effects */}
      <div className="effect-group">
        <h4>⚡ Glitch</h4>
        <div className="slider-control">
          <label>
            Circuit Bend
            <span className="slider-value">{params.glitchIntensity.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={params.glitchIntensity}
            onChange={(e) => updateParam('glitchIntensity', parseFloat(e.target.value))}
          />
        </div>

        <div className="slider-control">
          <label>
            Datamosh
            <span className="slider-value">{params.datamoshAmount.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={params.datamoshAmount}
            onChange={(e) => updateParam('datamoshAmount', parseFloat(e.target.value))}
          />
        </div>
      </div>

      {/* Bloom & Glow */}
      <div className="effect-group">
        <h4>✨ Bloom</h4>
        <div className="slider-control">
          <label>
            Intensity
            <span className="slider-value">{params.bloomIntensity.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.01"
            value={params.bloomIntensity}
            onChange={(e) => updateParam('bloomIntensity', parseFloat(e.target.value))}
          />
        </div>
      </div>

      {/* LFO Modulation */}
      <div className="effect-group">
        <h4>〰️ LFO</h4>
        <div className="slider-control">
          <label>
            Speed
            <span className="slider-value">{params.lfoSpeed.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="10"
            step="0.1"
            value={params.lfoSpeed}
            onChange={(e) => updateParam('lfoSpeed', parseFloat(e.target.value))}
          />
        </div>

        <div className="slider-control">
          <label>
            Depth
            <span className="slider-value">{params.lfoDepth.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={params.lfoDepth}
            onChange={(e) => updateParam('lfoDepth', parseFloat(e.target.value))}
          />
        </div>
      </div>

      {/* Color Grading */}
      <div className="effect-group">
        <h4>🎨 Color</h4>
        <div className="slider-control">
          <label>
            Hue Shift
            <span className="slider-value">{params.hueShift.toFixed(1)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="360"
            step="1"
            value={params.hueShift}
            onChange={(e) => updateParam('hueShift', parseFloat(e.target.value))}
          />
        </div>

        <div className="slider-control">
          <label>
            Saturation
            <span className="slider-value">{params.saturation.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.01"
            value={params.saturation}
            onChange={(e) => updateParam('saturation', parseFloat(e.target.value))}
          />
        </div>
      </div>
    </div>
  )
}

export default EffectControls
