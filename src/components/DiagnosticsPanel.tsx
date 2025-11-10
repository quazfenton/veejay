import React, { useState, useEffect } from 'react'
import { getWebGLDiagnostics, copyDiagnosticsToClipboard, WebGLDiagnostics } from '../utils/webgl-diagnostics'
import { getBrowserInfo } from '../utils/validation'
import '../styles/DiagnosticsPanel.css'

interface DiagnosticsPanelProps {
  isOpen: boolean
  onClose: () => void
}

const DiagnosticsPanel: React.FC<DiagnosticsPanelProps> = ({ isOpen, onClose }) => {
  const [diagnostics, setDiagnostics] = useState<WebGLDiagnostics | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isOpen && !diagnostics) {
      setDiagnostics(getWebGLDiagnostics())
    }
  }, [isOpen, diagnostics])

  const handleCopy = () => {
    if (copyDiagnosticsToClipboard()) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!isOpen) return null

  const browser = getBrowserInfo()

  return (
    <div className="diagnostics-overlay" onClick={onClose}>
      <div className="diagnostics-panel" onClick={(e) => e.stopPropagation()}>
        <div className="diagnostics-header">
          <h2>🔧 System Diagnostics</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="diagnostics-content">
          {/* Browser Info */}
          <section className="diag-section">
            <h3>Browser</h3>
            <div className="diag-item">
              <span className="diag-label">Name:</span>
              <span className="diag-value">{browser.name}</span>
            </div>
            <div className="diag-item">
              <span className="diag-label">Version:</span>
              <span className="diag-value">{browser.version}</span>
            </div>
            <div className="diag-item">
              <span className="diag-label">Platform:</span>
              <span className="diag-value">{browser.platform}</span>
            </div>
          </section>

          {/* WebGL Info */}
          {diagnostics && (
            <>
              <section className="diag-section">
                <h3>WebGL</h3>
                <div className="diag-item">
                  <span className="diag-label">Supported:</span>
                  <span className={`diag-value ${diagnostics.supported ? 'success' : 'error'}`}>
                    {diagnostics.supported ? '✓ Yes' : '✗ No'}
                  </span>
                </div>
                <div className="diag-item">
                  <span className="diag-label">Version:</span>
                  <span className="diag-value">{diagnostics.version}</span>
                </div>
                <div className="diag-item">
                  <span className="diag-label">Vendor:</span>
                  <span className="diag-value">{diagnostics.vendor}</span>
                </div>
                <div className="diag-item">
                  <span className="diag-label">Renderer:</span>
                  <span className="diag-value">{diagnostics.renderer}</span>
                </div>
              </section>

              <section className="diag-section">
                <h3>Limits</h3>
                <div className="diag-item">
                  <span className="diag-label">Max Texture Size:</span>
                  <span className="diag-value">{diagnostics.maxTextureSize}px</span>
                </div>
                <div className="diag-item">
                  <span className="diag-label">Max Vertex Attribs:</span>
                  <span className="diag-value">{diagnostics.maxVertexAttribs}</span>
                </div>
                <div className="diag-item">
                  <span className="diag-label">Extensions:</span>
                  <span className="diag-value">{diagnostics.extensions.length}</span>
                </div>
              </section>

              {diagnostics.issues.length > 0 && (
                <section className="diag-section issues">
                  <h3>⚠️ Issues</h3>
                  <ul>
                    {diagnostics.issues.map((issue, i) => (
                      <li key={i}>{issue}</li>
                    ))}
                  </ul>
                </section>
              )}

              {diagnostics.recommendations.length > 0 && (
                <section className="diag-section recommendations">
                  <h3>💡 Recommendations</h3>
                  <ul>
                    {diagnostics.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>

        <div className="diagnostics-actions">
          <button onClick={handleCopy} className="copy-btn">
            {copied ? '✓ Copied!' : '📋 Copy Report'}
          </button>
          <button onClick={onClose} className="close-action-btn">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default DiagnosticsPanel
