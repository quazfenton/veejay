# veejaY - Analog Video Synth Simulator

A state-of-the-art web-based VJ/video machine simulator with analog hardware imperfections, 80s/90s neon glitch aesthetics, and organic artifacts.

## Features

- 🎛️ **Multi-parameter effects control**
  - CRT curvature & phosphor bloom
  - Scanline flicker & RGB fringing
  - Circuit-bent glitch simulations
  - Datamosh effects
  - Neon bloom & glow

- 🎵 **Audio Reactivity**
  - Real-time microphone input analysis
  - FFT-based frequency mapping to visual parameters
  - Bass, mid, and high frequency reactive modulation

- 🎨 **Modular Layer System**
  - Multiple compositable layers
  - Independent parameter control per layer
  - Blend modes and feedback loops

- 〰️ **LFO Modulation**
  - Low-frequency oscillators for organic animation
  - Adjustable speed and depth
  - Per-layer modulation routing

- 💾 **Preset System**
  - Pre-programmed aesthetic presets
  - Random patch generator
  - Retro CRT, Neon Glitch, VHS Nightmare, and more

- 🎥 **Recording**
  - Real-time canvas capture to WebM
  - Export for further processing

## Quick Start

```bash
cd veejay
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Tech Stack

- **Frontend**: React + TypeScript
- **Rendering**: WebGL with custom GLSL shaders
- **Audio**: Web Audio API
- **Build**: Vite

## Architecture

### Core Components

- **WebGLRenderer**: GPU-accelerated shader-based rendering engine
- **PatchManager**: Layer and parameter management system
- **AudioEngine**: Real-time audio analysis and processing
- **Shader Pipeline**: CRT, glitch, bloom, and color grading effects

### Effects Pipeline

1. Source generation (procedural patterns)
2. LFO modulation
3. Audio-reactive parameters
4. CRT distortion & curvature
5. RGB fringing / chromatic aberration
6. Glitch & circuit-bent effects
7. Scanlines & phosphor persistence
8. Datamosh simulation
9. Bloom & neon glow
10. Color grading (hue shift, saturation)

## Keyboard Shortcuts

- **Space**: Toggle recording
- **F**: Toggle fullscreen

## Upcoming Features

- [ ] Video/image upload as sources
- [ ] Webcam input
- [ ] MIDI controller support
- [ ] Custom shader editor
- [ ] Preset save/load to localStorage
- [ ] FFmpeg-based high-quality export (server-side)
- [ ] WebRTC streaming

## Server-Side Rendering (Optional)

For high-quality offline renders:

```bash
cd veejay/server
npm install
npm start
```

Uses Node.js + Express + Bull queue + Redis + FFmpeg in Docker for scalable video processing.

## License

MIT

## Inspired By

- Hydra video synth
- LZX Visual Cortex
- Roland CG-8
- Circuit-bent analog mixers
- 90s VJ culture
