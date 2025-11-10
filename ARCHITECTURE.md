# veejaY Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
├─────────────────────────────────────────────────────────────┤
│  App.tsx                                                     │
│    ├─ VideoCanvas (WebGL Renderer)                          │
│    ├─ ControlPanel                                           │
│    │   ├─ PresetSelector                                    │
│    │   ├─ LayerControls                                     │
│    │   └─ EffectControls                                    │
│    └─ Toolbar                                                │
├─────────────────────────────────────────────────────────────┤
│                      Core Engine                             │
├─────────────────────────────────────────────────────────────┤
│  PatchManager        AudioEngine        WebGLRenderer        │
│  (State/Params)      (FFT Analysis)     (Shader Pipeline)    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend (Optional)                         │
├─────────────────────────────────────────────────────────────┤
│  Express API Server (Node.js)                                │
│    ├─ Upload endpoints                                       │
│    ├─ Job status tracking                                    │
│    └─ Result download                                        │
├─────────────────────────────────────────────────────────────┤
│  Bull Queue (Redis)                                          │
│    └─ Job scheduling and distribution                        │
├─────────────────────────────────────────────────────────────┤
│  Workers (Horizontal Scaling)                                │
│    └─ FFmpeg video processing                                │
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### Frontend Architecture

#### 1. **App.tsx** (Main Container)
- Initializes `PatchManager` and `AudioEngine`
- Manages global state (fullscreen, recording)
- Renders canvas and control panel

#### 2. **VideoCanvas.tsx** (Rendering Component)
- Creates and manages `WebGLRenderer`
- Runs animation loop at 60fps
- Handles MediaRecorder for video capture
- Feeds audio data to patch manager

#### 3. **ControlPanel.tsx** (UI Controller)
- Houses all control sub-components
- Manages audio reactivity toggle
- Coordinate layer/preset selection

#### 4. **LayerControls.tsx**
- Add/remove/toggle layers
- Layer selection for editing

#### 5. **EffectControls.tsx**
- Parameter sliders for all effects
- Real-time updates to selected layer

#### 6. **PresetSelector.tsx**
- Preset buttons
- Randomize function

### Core Engine

#### 1. **PatchManager.ts**
```typescript
class PatchManager {
  - layers: Layer[]              // Layer stack
  - renderer: WebGLRenderer      // Rendering engine
  
  + addLayer()                   // Create new layer
  + removeLayer(index)           // Delete layer
  + update(time, audioData)      // Animation frame update
  + loadPreset(id)               // Load preset configuration
  + randomize()                  // Random parameters
}
```

**Responsibilities:**
- Layer management
- Parameter storage
- Preset system
- LFO calculations
- Audio data distribution

#### 2. **AudioEngine.ts**
```typescript
class AudioEngine {
  - audioContext: AudioContext
  - analyser: AnalyserNode
  - microphone: MediaStreamSource
  
  + init()                       // Setup Web Audio API
  + setReactive(enabled)         // Enable/disable input
  + getAnalysisData()            // FFT frequency data
}
```

**Responsibilities:**
- Microphone access
- FFT analysis
- Frequency band extraction (bass/mid/high)
- Real-time audio buffer processing

#### 3. **WebGLRenderer.ts**
```typescript
class WebGLRenderer {
  - gl: WebGLRenderingContext
  - program: WebGLProgram
  - persistenceTexture: WebGLTexture
  
  + render(layers)               // Draw frame
  + setUniform(name, value)      // Pass params to shader
  + resize(width, height)        // Handle canvas resize
}
```

**Responsibilities:**
- WebGL context management
- Shader compilation and linking
- Uniform parameter passing
- Feedback texture handling (for persistence effects)
- Frame buffer operations

### Shader Pipeline

#### Vertex Shader
- Simple fullscreen quad
- Passes UV coordinates to fragment shader

#### Fragment Shader (GLSL)
```glsl
// Input uniforms
u_time, u_resolution
u_crtCurvature, u_scanlineIntensity, u_phosphorPersistence
u_rgbOffset, u_glitchIntensity, u_datamoshAmount
u_bloomIntensity, u_lfoValue
u_hueShift, u_saturation
u_audioBass, u_audioMid, u_audioHigh
u_persistenceTexture

// Processing stages:
1. CRT barrel distortion
2. Glitch line displacement
3. Audio-reactive displacement
4. Procedural pattern generation
5. RGB chromatic aberration
6. Phosphor persistence (feedback)
7. Datamosh effect
8. Scanlines
9. Hue shift & saturation
10. Bloom/glow
11. Vignette
12. Noise/static
```

**Key Shader Functions:**
- `hash()` - Pseudo-random noise
- `noise()` - Perlin-style noise
- `crtCurve()` - Barrel distortion
- `rgb2hsv()` / `hsv2rgb()` - Color space conversion

### Data Flow

```
User Interaction
      ↓
Control Panel (React)
      ↓
PatchManager.updateLayerParam()
      ↓
Layer.params object
      ↓
PatchManager.update() [each frame]
      ↓
AudioEngine.getAnalysisData()
      ↓
WebGLRenderer.render(layers)
      ↓
Set GLSL uniforms
      ↓
Fragment Shader Processing
      ↓
Canvas Output
```

### Effect Parameter Ranges

| Parameter | Range | Type | Description |
|-----------|-------|------|-------------|
| crtCurvature | 0-1 | float | Barrel distortion amount |
| scanlineIntensity | 0-1 | float | Scanline visibility |
| phosphorPersistence | 0-1 | float | Afterglow/feedback amount |
| rgbOffset | 0-0.05 | float | Chromatic aberration |
| glitchIntensity | 0-1 | float | Line displacement |
| datamoshAmount | 0-1 | float | Frame corruption |
| bloomIntensity | 0-2 | float | Neon glow strength |
| lfoSpeed | 0-10 | float | Modulation frequency |
| lfoDepth | 0-1 | float | Modulation amount |
| hueShift | 0-360 | int | Color rotation |
| saturation | 0-2 | float | Color intensity |

### Backend Architecture (Optional)

#### API Server (Express)
```
POST /api/upload        - Upload video + effects config
GET  /api/job/:jobId    - Check processing status
GET  /api/render/:file  - Download processed video
GET  /api/jobs          - List all jobs
```

#### Job Queue (Bull + Redis)
- Distributes jobs to workers
- Tracks job state (waiting, active, completed, failed)
- Provides progress updates

#### Worker Process
```javascript
videoQueue.process(async (job) => {
  1. Read input video
  2. Build FFmpeg filter chain
  3. Apply effects (CRT, glitch, color grading)
  4. Encode output
  5. Save to renders/ directory
  6. Return result
})
```

#### FFmpeg Filter Examples
```bash
# CRT curvature
lenscorrection=k1=0.5:k2=0.3

# Scanlines
drawgrid=width=1:height=2:thickness=1:color=black@0.5

# Chromatic aberration (RGB split)
split=3[r][g][b]
[r]lutrgb=g=0:b=0,crop=iw-10:ih:10:0[r2]
[g]lutrgb=r=0:b=0[g2]
[b]lutrgb=r=0:g=0,crop=iw-10:ih:0:0[b2]
[r2][g2]blend=all_mode=addition[rg]
[rg][b2]blend=all_mode=addition

# Noise/grain
noise=alls=20:allf=t

# Color adjustments
eq=saturation=1.5
hue=h=180

# Bloom/glow
gblur=sigma=5
```

### Scaling Strategy

#### Horizontal Worker Scaling
```yaml
# docker-compose.yml
veejay-worker:
  deploy:
    replicas: 4  # Scale to 4 workers
```

Benefits:
- Parallel video processing
- Faster queue throughput
- Load distribution across CPU cores

#### Optimization Techniques
1. **WebGL Rendering**: GPU-accelerated for real-time performance
2. **Shader Optimization**: Minimize texture lookups, use built-ins
3. **Feedback Texture**: Single texture for persistence (not full history)
4. **FFT Smoothing**: `smoothingTimeConstant = 0.8` for stable audio
5. **Request Animation Frame**: Browser-optimized 60fps loop
6. **Worker Isolation**: Each FFmpeg process independent

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + TypeScript | UI framework |
| Build | Vite | Fast dev server & bundling |
| Rendering | WebGL + GLSL | GPU-accelerated graphics |
| Audio | Web Audio API | Real-time FFT analysis |
| Recording | MediaRecorder API | In-browser video capture |
| Backend | Node.js + Express | API server |
| Queue | Bull + Redis | Job management |
| Processing | FFmpeg | Video effects processing |
| Container | Docker + Compose | Deployment & scaling |

## Performance Characteristics

### Frontend (Real-time)
- **FPS**: 60fps target (browser-dependent)
- **Latency**: <16ms per frame
- **Audio Lag**: ~50ms (FFT analysis)

### Backend (Offline Rendering)
- **Throughput**: 1-2x realtime (depends on effects)
- **Queue Capacity**: Unlimited (Redis-backed)
- **Worker Scaling**: Linear up to CPU cores

## Future Enhancements

1. **WebGPU Migration**: Next-gen graphics API
2. **Custom Shader Editor**: Live GLSL coding
3. **MIDI Controller Support**: Hardware knobs/faders
4. **Webcam Input**: Live camera feed as source
5. **Image/Video Upload**: User-provided media
6. **Preset Save/Load**: LocalStorage persistence
7. **WebRTC Streaming**: Live broadcast capability
8. **Timeline Editor**: Keyframe automation
9. **Multi-layer Blending**: Compositing modes
10. **LUT Support**: Professional color grading

---

Built with ❤️ for the VJ community
