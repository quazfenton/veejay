# veejaY - Installation & Setup Guide

## 📋 Prerequisites

- **Node.js** 18+ (with npm)
- **Modern Browser** (Chrome, Firefox, Edge with WebGL support)
- **Optional**: Docker & Docker Compose (for backend)
- **Optional**: Redis (for job queue)

## 🚀 Quick Start (Frontend Only)

The simplest way to get started - just the web interface:

```bash
# Navigate to the veejaY directory
cd veejay

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to http://localhost:3000
```

That's it! You can now use all the real-time effects, audio reactivity, and recording features.

## 🏗️ Production Build

For deployment or better performance:

```bash
# Build for production
npm run build

# Preview the production build
npm run preview

# Open browser to http://localhost:4173
```

The build output will be in `veejay/dist/` directory.

## 🐳 Full Stack with Docker (Optional)

For server-side video processing with FFmpeg:

### Prerequisites
- Docker Desktop or Docker Engine
- Docker Compose

### Setup

```bash
# Start all services (Redis + App + Workers)
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

Services will be available at:
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001
- **Redis**: localhost:6379

### Scale Workers

For faster video processing, scale horizontally:

```bash
# Run 4 parallel workers
docker-compose up --scale veejay-worker=4
```

### Stop Services

```bash
# Stop all containers
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## 🛠️ Manual Backend Setup (Optional)

If you want to run the backend without Docker:

### 1. Install Redis

**macOS (Homebrew)**:
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian**:
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

**Windows**:
Download from https://github.com/microsoftarchive/redis/releases

### 2. Install FFmpeg

**macOS (Homebrew)**:
```bash
brew install ffmpeg
```

**Ubuntu/Debian**:
```bash
sudo apt-get install ffmpeg
```

**Windows**:
Download from https://ffmpeg.org/download.html

### 3. Start Backend Services

```bash
# Terminal 1: Start API server
cd veejay
npm run server

# Terminal 2: Start worker
npm run worker

# Terminal 3: Start frontend
npm run dev
```

## 📦 Dependencies

### Frontend
- **react** ^18.2.0 - UI framework
- **react-dom** ^18.2.0 - React DOM renderer
- **typescript** ^5.3.3 - Type safety
- **vite** ^5.0.8 - Build tool

### Backend (Optional)
- **express** ^4.18.2 - API server
- **bull** ^4.11.5 - Job queue
- **ioredis** ^5.3.2 - Redis client
- **redis** ^4.6.7 - Redis client
- **multer** ^1.4.5-lts.1 - File upload
- **cors** ^2.8.5 - CORS middleware

### External
- **FFmpeg** - Video processing (backend only)
- **Redis** - Job queue (backend only)

## 🔧 Configuration

### Frontend Port

Change dev server port in `vite.config.ts`:

```typescript
export default defineConfig({
  server: {
    port: 3000  // Change this
  }
})
```

### Backend Port

Change API port in `server/index.js`:

```javascript
const PORT = process.env.PORT || 3001  // Change this
```

### Redis Connection

Set via environment variables:

```bash
export REDIS_HOST=localhost
export REDIS_PORT=6379
```

Or in `docker-compose.yml` for containerized setup.

## 🧪 Verify Installation

### Test Frontend
```bash
cd veejay
npm run dev
# Open http://localhost:3000
# You should see the veejaY interface with canvas and controls
```

### Test WebGL Support
- Open browser console (F12)
- Look for any WebGL errors
- The canvas should show animated procedural patterns

### Test Audio Reactivity
- Click "Audio Input ON" in the control panel
- Grant microphone permissions
- Make noise - visuals should react

### Test Recording
- Click "⏺ Record" button
- Wait a few seconds
- Click "⏹ Stop Recording"
- A .webm file should download

### Test Backend (if installed)
```bash
# Check API health
curl http://localhost:3001/api/health

# Should return: {"status":"ok","service":"veejaY API"}
```

## ⚠️ Troubleshooting

### "Cannot find module" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### WebGL not working
- Update graphics drivers
- Try a different browser (Chrome recommended)
- Check if hardware acceleration is enabled in browser settings

### Port already in use
```bash
# Find process using port 3000
lsof -ti:3000

# Kill the process
kill -9 <PID>

# Or change port in vite.config.ts
```

### Redis connection failed (backend)
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# If not, start Redis
redis-server
```

### FFmpeg not found (backend)
```bash
# Verify FFmpeg installation
ffmpeg -version

# If not installed, install via package manager
```

### Audio not working
- Grant microphone permissions in browser
- Check system audio settings
- Try refreshing the page

### Poor performance
- Close other tabs/applications
- Reduce effect intensities
- Use fullscreen mode
- Check GPU usage in browser task manager

## 🌐 Browser Compatibility

### Fully Supported ✅
- Chrome 90+
- Edge 90+
- Firefox 88+

### Partially Supported ⚠️
- Safari 14+ (may have WebGL limitations)
- Mobile browsers (performance constraints)

### Not Supported ❌
- Internet Explorer
- Very old browsers without WebGL

## 📱 Mobile Installation

While optimized for desktop, you can run on mobile:

1. Deploy to a hosting service (Vercel, Netlify, etc.)
2. Access via mobile browser
3. Expect reduced performance
4. Use lower effect intensities

## 🚢 Deployment Options

### Static Hosting (Frontend Only)

**Vercel**:
```bash
npm install -g vercel
cd veejay
vercel
```

**Netlify**:
```bash
npm run build
# Upload dist/ folder to Netlify
```

**GitHub Pages**:
```bash
npm run build
# Deploy dist/ folder to gh-pages branch
```

### Full Stack Deployment

**Docker on VPS**:
```bash
# SSH to server
ssh user@your-server.com

# Clone repo
git clone <repo-url>
cd veejay

# Run with docker-compose
docker-compose up -d --build
```

**Kubernetes**:
- Use provided Dockerfile
- Create Kubernetes manifests
- Deploy to cluster

## 📈 Performance Tuning

### Frontend Optimization
- Build for production (`npm run build`)
- Enable gzip compression on server
- Use CDN for static assets
- Minimize effect stack

### Backend Optimization
- Scale workers based on CPU cores
- Use Redis persistence for job recovery
- Tune FFmpeg encoding settings
- Add caching layer

## 🔐 Security Notes

### Frontend
- No authentication required (client-side only)
- All processing happens in browser
- No data sent to server (unless backend is used)

### Backend
- **Add authentication** before production use
- **Limit file uploads** (size, type)
- **Rate limit** API endpoints
- **Validate inputs** thoroughly
- **Use HTTPS** in production

## 📞 Support

### Common Issues
- Check browser console for errors
- Verify all dependencies installed
- Ensure ports are not blocked
- Test with minimal effect settings

### Getting Help
- Read DEMO.md for usage guide
- Read ARCHITECTURE.md for technical details
- Check GitHub issues (if available)

---

**Installation complete! Time to create some glitch art! 🎨✨**

Next steps:
1. Read DEMO.md for usage guide
2. Explore the 6 included presets
3. Enable audio reactivity
4. Start creating!
