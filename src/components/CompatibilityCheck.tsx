import React, { useEffect, useState } from 'react'
import { checkBrowserCompatibility } from '../utils/validation'
import '../styles/CompatibilityCheck.css'

const CompatibilityCheck: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [compat] = useState(checkBrowserCompatibility())
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Check localStorage to see if user already dismissed
    const wasDismissed = localStorage.getItem('veejay_compat_dismissed')
    if (wasDismissed) {
      setDismissed(true)
    }
  }, [])

  const handleDismiss = () => {
    localStorage.setItem('veejay_compat_dismissed', 'true')
    setDismissed(true)
    onClose()
  }

  if (dismissed || (compat.compatible && compat.warnings.length === 0)) {
    return null
  }

  return (
    <div className="compat-overlay">
      <div className="compat-modal">
        <h2>
          {compat.compatible ? '⚠️ Compatibility Warnings' : '❌ Compatibility Issues'}
        </h2>
        
        {!compat.compatible && (
          <div className="compat-error">
            <p>
              <strong>veejaY may not work properly in this browser.</strong>
            </p>
            <p>
              For the best experience, please use:
            </p>
            <ul>
              <li>Chrome 90+</li>
              <li>Firefox 88+</li>
              <li>Edge 90+</li>
            </ul>
          </div>
        )}

        {compat.warnings.length > 0 && (
          <div className="compat-warnings">
            <h3>Warnings:</h3>
            <ul>
              {compat.warnings.map((warning, i) => (
                <li key={i}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        {compat.info.length > 0 && (
          <div className="compat-info">
            <h3>System Info:</h3>
            <ul>
              {compat.info.map((info, i) => (
                <li key={i}>{info}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="compat-actions">
          <button onClick={handleDismiss}>
            {compat.compatible ? "I Understand - Continue Anyway" : "Dismiss"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CompatibilityCheck
