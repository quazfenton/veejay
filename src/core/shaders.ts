export const vertexShaderSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

export const fragmentShaderSource = `
  precision highp float;
  
  varying vec2 v_uv;
  
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform sampler2D u_persistenceTexture;
  
  // CRT parameters
  uniform float u_crtCurvature;
  uniform float u_scanlineIntensity;
  uniform float u_phosphorPersistence;
  
  // RGB fringing
  uniform float u_rgbOffset;
  
  // Glitch
  uniform float u_glitchIntensity;
  uniform float u_datamoshAmount;
  
  // Bloom
  uniform float u_bloomIntensity;
  
  // LFO
  uniform float u_lfoValue;
  
  // Color grading
  uniform float u_hueShift;
  uniform float u_saturation;
  
  // Audio reactivity
  uniform float u_audioBass;
  uniform float u_audioMid;
  uniform float u_audioHigh;
  
  // Noise function
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  
  // CRT barrel distortion
  vec2 crtCurve(vec2 uv, float amount) {
    uv = uv * 2.0 - 1.0;
    vec2 offset = abs(uv.yx) / vec2(6.0, 4.0);
    uv = uv + uv * offset * offset * amount;
    uv = uv * 0.5 + 0.5;
    return uv;
  }
  
  // RGB to HSV conversion
  vec3 rgb2hsv(vec3 c) {
    vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
    vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
    float d = q.x - min(q.w, q.y);
    float e = 1.0e-10;
    return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
  }
  
  // HSV to RGB conversion
  vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }
  
  void main() {
    vec2 uv = v_uv;
    
    // Apply CRT curvature
    uv = crtCurve(uv, u_crtCurvature);
    
    // Glitch displacement
    float glitchLine = floor(uv.y * 100.0);
    float glitchNoise = hash(vec2(glitchLine, floor(u_time * 10.0)));
    
    if (u_glitchIntensity > 0.0 && glitchNoise > (1.0 - u_glitchIntensity * 0.3)) {
      uv.x += (glitchNoise - 0.5) * u_glitchIntensity * 0.1;
    }
    
    // Add audio-reactive displacement
    uv.x += u_audioBass * 0.02 * sin(uv.y * 20.0 + u_time);
    
    // Check bounds
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }
    
    // Generate base procedural pattern
    vec2 p = uv * 10.0 + u_time * 0.1;
    float pattern = 0.0;
    
    // Layer multiple noise octaves with LFO modulation
    pattern += noise(p * 1.0) * (1.0 + u_lfoValue);
    pattern += noise(p * 2.0 + u_time * 0.5) * 0.5;
    pattern += noise(p * 4.0) * 0.25;
    pattern /= 1.75;
    
    // Add audio-reactive elements
    pattern += u_audioMid * 0.3 * sin(uv.x * 20.0 + u_time * 2.0);
    pattern += u_audioHigh * 0.2 * cos(uv.y * 30.0 + u_time * 3.0);
    
    // Create neon colors
    vec3 color1 = vec3(0.0, 1.0, 1.0); // Cyan
    vec3 color2 = vec3(1.0, 0.0, 1.0); // Magenta
    vec3 color3 = vec3(1.0, 1.0, 0.0); // Yellow
    
    vec3 col = mix(color1, color2, sin(pattern * 3.14159 + u_time) * 0.5 + 0.5);
    col = mix(col, color3, cos(pattern * 6.28318) * 0.5 + 0.5);
    col *= pattern;
    
    // RGB fringing (chromatic aberration)
    if (u_rgbOffset > 0.0) {
      float r = pattern;
      float g = noise(p * 1.0 + vec2(u_rgbOffset * 10.0, 0.0));
      float b = noise(p * 1.0 - vec2(u_rgbOffset * 10.0, 0.0));
      col = vec3(r, g, b) * 0.5;
    }
    
    // Phosphor persistence (feedback)
    vec3 previous = texture2D(u_persistenceTexture, uv).rgb;
    col = mix(col, previous, u_phosphorPersistence * 0.9);
    
    // Datamosh effect
    if (u_datamoshAmount > 0.0) {
      vec2 datamoshUV = uv + vec2(
        noise(vec2(uv.y * 50.0, u_time * 5.0)) * u_datamoshAmount * 0.05,
        0.0
      );
      vec3 datamoshed = texture2D(u_persistenceTexture, datamoshUV).rgb;
      col = mix(col, datamoshed, u_datamoshAmount * 0.7);
    }
    
    // Scanlines
    float scanline = sin(uv.y * u_resolution.y * 2.0) * 0.5 + 0.5;
    scanline = mix(1.0, scanline, u_scanlineIntensity);
    col *= scanline;
    
    // Scanline flicker
    float flicker = noise(vec2(u_time * 10.0, uv.y * 5.0));
    col *= 1.0 - u_scanlineIntensity * flicker * 0.1;
    
    // Apply hue shift
    if (u_hueShift > 0.0) {
      vec3 hsv = rgb2hsv(col);
      hsv.x = fract(hsv.x + u_hueShift);
      col = hsv2rgb(hsv);
    }
    
    // Apply saturation
    float gray = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(gray), col, u_saturation);
    
    // Bloom / Glow
    if (u_bloomIntensity > 0.0) {
      float brightness = dot(col, vec3(0.2126, 0.7152, 0.0722));
      if (brightness > 0.5) {
        col += vec3(brightness - 0.5) * u_bloomIntensity;
      }
    }
    
    // Vignette effect
    float vignette = smoothstep(0.5, 0.3, length(uv - 0.5));
    col *= 0.5 + 0.5 * vignette;
    
    // Add CRT static/noise
    col += (hash(uv + u_time) - 0.5) * 0.05 * u_glitchIntensity;
    
    gl_FragColor = vec4(col, 1.0);
  }
`
