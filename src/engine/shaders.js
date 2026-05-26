/* ----------------------------------------------------
   OAK & OLIVE — CUSTOM GLSL SHADERS & TEXTURES
   Procedural Noise & Real-time WebGL Material Bakes
   ---------------------------------------------------- */

// 1. Volumetric Coffee/Espresso Steam Shader (Simplex Noise Vertices)
export const SteamShader = {
  vertexShader: `
    varying vec2 vUv;
    varying float vNoise;
    uniform float uTime;
    
    // Simple 3D Noise Helper
    float hash(float n) { return fract(sin(n) * 753.5453123); }
    float noise(vec3 x) {
      vec3 p = floor(x);
      vec3 f = fract(x);
      f = f*f*(3.0-2.0*f);
      float n = p.x + p.y*157.0 + 113.0*p.z;
      return mix(mix(mix(hash(n+0.0), hash(n+1.0),f.x),
                     mix(hash(n+157.0), hash(n+158.0),f.x),f.y),
                 mix(mix(hash(n+113.0), hash(n+114.0),f.x),
                     mix(hash(n+270.0), hash(n+271.0),f.x),f.y),f.z);
    }
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Calculate noise based on vertical height and time progress
      float noiseVal = noise(vec3(pos.x * 3.5, pos.y * 1.5 - uTime * 2.2, pos.z * 3.5));
      vNoise = noiseVal;
      
      // Warp outward coordinates relative to height
      float radiusScale = pos.y * 0.48;
      pos.x += sin(uTime * 1.8 + pos.y * 3.0) * 0.12 * radiusScale * noiseVal;
      pos.z += cos(uTime * 1.5 + pos.y * 2.5) * 0.12 * radiusScale * noiseVal;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying float vNoise;
    uniform vec3 uColor;
    
    void main() {
      // Fade edges and caps beautifully
      float alpha = sin(vUv.x * 3.14159) * sin(vUv.y * 3.14159);
      
      // Inject high density noise variations for wispy steam effect
      alpha *= (0.28 + vNoise * 0.72) * 0.18;
      
      gl_FragColor = vec4(uColor, alpha);
    }
  `
};

// 2. Torching Speckled Marshmallows Shader (Spot-roasting color heat transitions)
export const ToastingShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    uniform float uTorchIntensity; // morphs 0.0 (raw white) to 1.0 (crispy toasted brown/black)
    uniform vec3 uLightPos;
    
    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      
      // Speckled marshmallow surface spots using sin/cos noise coordinates
      float spots = sin(vUv.x * 64.0) * cos(vUv.y * 64.0) * 0.5 + 0.5;
      spots += sin(vUv.x * 128.0) * cos(vUv.y * 128.0) * 0.25;
      
      // Thermal spot-roast intensity gradient
      float thermalSpot = smoothstep(0.1, 0.95, uTorchIntensity + spots * 0.15);
      
      // Material color interpolation
      vec3 rawCream = vec3(0.98, 0.96, 0.93);
      vec3 goldenToast = vec3(0.68, 0.44, 0.25);
      vec3 burntChar = vec3(0.12, 0.09, 0.07);
      
      vec3 baseColor = mix(rawCream, goldenToast, thermalSpot);
      baseColor = mix(baseColor, burntChar, smoothstep(0.68, 0.98, thermalSpot * uTorchIntensity));
      
      // Light shading addition
      float diffuse = max(dot(normal, normalize(uLightPos)), 0.0);
      vec3 finalColor = baseColor * (0.65 + diffuse * 0.35);
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

// 3. Concentric Courtyard Fountain Water Ripples Shader (Pool Reflection Derivatives)
export const WaterShader = {
  vertexShader: `
    varying vec2 vUv;
    varying float vRippleHeight;
    uniform float uTime;
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Compute multiple concentric wave derivatives from the fountain center core
      float dist = length(pos.xz);
      float waves = sin(dist * 28.0 - uTime * 4.5) * 0.012;
      waves += sin(dist * 12.0 - uTime * 2.8) * 0.008;
      
      pos.y += waves * smoothstep(2.5, 0.0, dist); // attenuate ripples near outer basin borders
      vRippleHeight = waves;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying float vRippleHeight;
    uniform vec3 uColor;
    
    void main() {
      // Soft reflective highlights on ripple peaks
      float highlight = smoothstep(0.005, 0.02, vRippleHeight);
      vec3 reflectiveTone = mix(uColor, vec3(0.98, 0.95, 0.88), highlight * 0.35);
      
      gl_FragColor = vec4(reflectiveTone, 0.88);
    }
  `
};

// 4. Carbonated Cranberry Bubbles Shader (GLSL rising particles)
export const CarbonationShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPos;
    void main() {
      vUv = uv;
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vPos;
    uniform float uTime;
    uniform vec3 uColor;
    
    // Pseudo-random helper
    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }
    
    void main() {
      // Cranberry deep liquid ruby base
      vec3 liquidBase = uColor;
      
      // Create infinite procedural rising carbonation bubbles
      vec2 bubbleCoords = vUv * vec2(12.0, 36.0); // grid tiling
      vec2 gridIndex = floor(bubbleCoords);
      vec2 localCoords = fract(bubbleCoords) - 0.5;
      
      // Offset bubble position by time and horizontal noise
      float yOffset = fract(uTime * 0.28 + rand(gridIndex) * 1.5) - 0.5;
      float xOffset = sin(uTime * 2.0 + rand(gridIndex + 1.0) * 6.28) * 0.2;
      
      vec2 bubbleCenter = vec2(xOffset, yOffset);
      float distToCenter = length(localCoords - bubbleCenter);
      
      // Bubble sizing
      float size = 0.045 + rand(gridIndex + 2.0) * 0.06;
      float bubbleMask = smoothstep(size, size - 0.015, distToCenter);
      
      // Glossy transparent bubble reflection
      vec3 bubbleColor = vec3(1.0, 0.88, 0.88);
      vec3 finalColor = mix(liquidBase, bubbleColor, bubbleMask * 0.72);
      
      // Cylindrical edge transparency falloff for glass depth look
      float edgeFade = 1.0 - pow(abs(vUv.x - 0.5) * 2.0, 4.0);
      
      gl_FragColor = vec4(finalColor, 0.42 + edgeFade * 0.48);
    }
  `
};

/* ----------------------------------------------------
   PROCEDURAL PBR TEXTURE GENERATORS
   Avoids loading megabytes of PNG bakes for fast load times
   ---------------------------------------------------- */

// 1. Limewash Micro-cement Wall Texture Bake
export const createLimewashTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#EBE5DA';
  ctx.fillRect(0, 0, 512, 512);
  
  // Layer multiple organic noise clouds
  for (let i = 0; i < 48; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 80 + Math.random() * 120;
    
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    const alpha = 0.03 + Math.random() * 0.04;
    const c = Math.random() > 0.5 ? 255 : 210;
    
    grad.addColorStop(0, `rgba(${c}, ${c-10}, ${c-20}, ${alpha})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
};

// 2. Dark Walnut Woodgrain Texture Bake
export const createWalnutWoodTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#3F2E25';
  ctx.fillRect(0, 0, 512, 512);
  
  // Draw parallel fibrous wood rings with natural frequency wobbles
  ctx.strokeStyle = '#2F1E16';
  ctx.lineWidth = 2.0;
  for (let y = 0; y < 512; y += 4 + Math.floor(Math.random() * 3)) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    
    let cy = y;
    for (let x = 0; x <= 512; x += 32) {
      // sinusoidal wave deformer
      const wobble = Math.sin(x * 0.02 + y * 0.05) * 4.5 + Math.cos(x * 0.05) * 2.0;
      ctx.lineTo(x, cy + wobble);
    }
    ctx.stroke();
  }
  return canvas;
};

// 3. Cane Webbing Weave Grid Texture Bake
export const createCaneWebbingTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#E5C185';
  ctx.fillRect(0, 0, 256, 256);
  
  // Grid coordinates
  ctx.strokeStyle = '#B38B4B';
  ctx.lineWidth = 4.0;
  for (let i = 0; i <= 256; i += 32) {
    // Horizontal rods
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
    
    // Vertical rods
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    
    // Diagonal rods
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256 - i, 256);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(256, 256 - i);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(i, 256);
    ctx.lineTo(256, i);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(0, 256 - i);
    ctx.lineTo(i, 0);
    ctx.stroke();
    ctx.lineWidth = 4.0;
  }
  return canvas;
};
