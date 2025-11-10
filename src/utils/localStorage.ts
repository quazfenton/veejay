/**
 * Safe localStorage utilities with error handling
 */

export class SafeLocalStorage {
  static isAvailable(): boolean {
    try {
      const test = '__storage_test__'
      localStorage.setItem(test, test)
      localStorage.removeItem(test)
      return true
    } catch (e) {
      return false
    }
  }

  static getItem<T>(key: string, defaultValue: T): T {
    if (!this.isAvailable()) {
      console.warn('localStorage not available')
      return defaultValue
    }

    try {
      const item = localStorage.getItem(key)
      if (item === null) return defaultValue
      return JSON.parse(item) as T
    } catch (error) {
      console.error(`Failed to get localStorage item "${key}":`, error)
      return defaultValue
    }
  }

  static setItem<T>(key: string, value: T): boolean {
    if (!this.isAvailable()) {
      console.warn('localStorage not available')
      return false
    }

    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`Failed to set localStorage item "${key}":`, error)
      
      // Handle quota exceeded error
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded, clearing old data')
        this.clearOldData()
        
        // Try again after clearing
        try {
          localStorage.setItem(key, JSON.stringify(value))
          return true
        } catch (retryError) {
          console.error('Failed to set item even after clearing:', retryError)
        }
      }
      
      return false
    }
  }

  static removeItem(key: string): boolean {
    if (!this.isAvailable()) return false

    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error(`Failed to remove localStorage item "${key}":`, error)
      return false
    }
  }

  static clear(): boolean {
    if (!this.isAvailable()) return false

    try {
      localStorage.clear()
      return true
    } catch (error) {
      console.error('Failed to clear localStorage:', error)
      return false
    }
  }

  static getSize(): number {
    if (!this.isAvailable()) return 0

    let total = 0
    try {
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += localStorage[key].length + key.length
        }
      }
    } catch (error) {
      console.error('Failed to calculate localStorage size:', error)
    }
    
    return total
  }

  private static clearOldData(): void {
    // Clear items with timestamp-based keys older than 7 days
    const now = Date.now()
    const weekMs = 7 * 24 * 60 * 60 * 1000

    try {
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          // If key contains a timestamp
          const match = key.match(/(\d{13})/)
          if (match) {
            const timestamp = parseInt(match[1], 10)
            if (now - timestamp > weekMs) {
              localStorage.removeItem(key)
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to clear old localStorage data:', error)
    }
  }
}

// Preset management
export class PresetStorage {
  private static readonly PRESET_KEY = 'veejay_user_presets'
  private static readonly MAX_PRESETS = 50

  static savePreset(name: string, params: any): boolean {
    const presets = this.getPresets()
    
    // Check if we're at max capacity
    if (presets.length >= this.MAX_PRESETS) {
      console.warn(`Maximum number of presets (${this.MAX_PRESETS}) reached`)
      return false
    }

    // Check if preset name already exists
    const existingIndex = presets.findIndex(p => p.name === name)
    if (existingIndex >= 0) {
      presets[existingIndex] = {
        name,
        params,
        timestamp: Date.now()
      }
    } else {
      presets.push({
        name,
        params,
        timestamp: Date.now()
      })
    }

    return SafeLocalStorage.setItem(this.PRESET_KEY, presets)
  }

  static getPresets(): Array<{ name: string; params: any; timestamp: number }> {
    return SafeLocalStorage.getItem(this.PRESET_KEY, [])
  }

  static deletePreset(name: string): boolean {
    const presets = this.getPresets()
    const filtered = presets.filter(p => p.name !== name)
    return SafeLocalStorage.setItem(this.PRESET_KEY, filtered)
  }

  static clearAllPresets(): boolean {
    return SafeLocalStorage.removeItem(this.PRESET_KEY)
  }
}

// Settings management
export class SettingsStorage {
  private static readonly SETTINGS_KEY = 'veejay_settings'

  static getSettings(): {
    showPerformanceMonitor: boolean
    audioReactiveDefault: boolean
    dismissedCompatWarning: boolean
  } {
    return SafeLocalStorage.getItem(this.SETTINGS_KEY, {
      showPerformanceMonitor: false,
      audioReactiveDefault: false,
      dismissedCompatWarning: false
    })
  }

  static updateSettings(settings: Partial<ReturnType<typeof this.getSettings>>): boolean {
    const current = this.getSettings()
    const updated = { ...current, ...settings }
    return SafeLocalStorage.setItem(this.SETTINGS_KEY, updated)
  }

  static resetSettings(): boolean {
    return SafeLocalStorage.removeItem(this.SETTINGS_KEY)
  }
}
