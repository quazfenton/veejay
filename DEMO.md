# veejaY - Live Demo Guide

## 🚀 Quick Start

The veejaY web app is now running at **http://localhost:3000**

## 🎛️ Interface Overview

### Main Canvas
- **Left Side**: Real-time video output with all effects applied
- **Right Side**: Control panel with all parameters

### Top Toolbar
- **⊠ Fullscreen**: Toggle fullscreen mode for performance/VJ mode
- **⏺ Record**: Start/stop recording the output to WebM video file

## 🎨 Using the Controls

### 1. Audio Reactivity
- Toggle **Audio Input ON/OFF** to enable microphone-based reactivity
- When enabled, bass/mid/high frequencies modulate visual parameters
- Make noise or play music to see reactive effects!

### 2. Presets
Choose from 6 pre-programmed aesthetic presets:
- **Retro CRT**: Classic CRT monitor with scanlines and curvature
- **Neon Glitch**: High-energy glitch with neon colors
- **VHS Nightmare**: Heavy datamosh and VHS degradation
- **Circuit Bent**: Chaotic circuit-bent analog feel
- **Phosphor Dreams**: Smooth phosphor trails and bloom
- **Analog Chaos**: Everything cranked up

Click **🎲 Randomize** for random parameter combinations!

### 3. Layer System
- **Add Layer**: Create multiple composited layers
- **👁 Toggle**: Show/hide individual layers
- **✕ Remove**: Delete a layer
- Click on a layer to select it for editing

### 4. Effect Parameters

#### 📺 CRT Effects
- **Curvature**: Barrel distortion (0.0 = flat, 1.0 = curved)
- **Scanline Intensity**: Horizontal line visibility
- **Phosphor Persistence**: Afterglow/motion blur trails

#### 🌈 RGB Fringing
- **Offset**: Chromatic aberration amount (RGB separation)

#### ⚡ Glitch
- **Circuit Bend**: Random line displacement and noise
- **Datamosh**: Frame buffer corruption effects

#### ✨ Bloom
- **Intensity**: Neon glow around bright areas

#### 〰️ LFO (Low Frequency Oscillator)
- **Speed**: How fast the modulation cycles
- **Depth**: How much effect the LFO has

#### 🎨 Color
- **Hue Shift**: Rotate through color spectrum (0-360°)
- **Saturation**: Color intensity (0 = grayscale, 2 = hyper-saturated)

## 🎥 Recording Workflow

1. Adjust parameters to your liking
2. Click **⏺ Record** to start capturing
3. Perform your visual set
4. Click **⏹ Stop Recording** when done
5. Video automatically downloads as `veejay-[timestamp].webm`

## 🎹 Tips & Tricks

### For Live VJ Performance
1. Use **Fullscreen mode** for maximum impact
2. Enable **Audio Reactivity** and connect to music
3. Load presets during transitions
4. Use **LFO** for organic movement
5. Layer multiple effects for complex visuals

### For Creating Content
1. Disable audio reactivity for consistent output
2. Use lower LFO speeds for smoother animations
3. Record in fullscreen for best quality
4. Adjust bloom and saturation for social media vibrancy

### Audio Reactive Tips
- **Bass frequencies** → displacement/movement
- **Mid frequencies** → color/pattern modulation  
- **High frequencies** → glitch intensity

### Creating Unique Looks
- Combine high **phosphor persistence** with **datamosh** for dreamy trails
- Mix **high RGB offset** with **glitch** for broken TV aesthetic
- Use **low saturation** + **high bloom** for ethereal glow
- Crank **scanlines** + **curvature** for authentic CRT feel

## 🐛 Troubleshooting

### No visual output?
- Check browser console for WebGL errors
- Try refreshing the page
- Ensure WebGL is supported in your browser

### Audio reactivity not working?
- Grant microphone permissions when prompted
- Check system audio settings
- Try playing audio directly (music, test tone, etc.)

### Performance issues?
- Close other browser tabs
- Reduce effect intensities
- Use fullscreen mode
- Disable recording when not needed

### Recording produces large files?
- Videos are high quality by default
- Use external tools to compress afterward
- Consider shorter recording sessions

## 🔧 Advanced Usage

### Server-Side Rendering (Optional)
For high-quality offline renders with FFmpeg:

```bash
# Start Redis
docker-compose up redis -d

# Start API server
cd veejay
npm run server

# Start worker
npm run worker
```

Then upload videos via API at `http://localhost:3001/api/upload`

### Docker Deployment
```bash
# Build and run everything
docker-compose up --build

# Scale workers
docker-compose up --scale veejay-worker=4
```

## 🎯 Next Steps

1. **Explore presets** - Try all 6 presets to understand different styles
2. **Enable audio** - Connect music and watch it come alive
3. **Experiment** - Randomize and tweak to discover new combinations
4. **Record** - Capture your favorite moments
5. **Share** - Post your creations online with #veejaY

## 🌐 Browser Compatibility

- **Chrome/Edge**: ✅ Full support
- **Firefox**: ✅ Full support
- **Safari**: ⚠️ May have WebGL limitations
- **Mobile**: ⚠️ Limited (performance constraints)

---

**Enjoy creating analog-style video art! 🎨✨**
