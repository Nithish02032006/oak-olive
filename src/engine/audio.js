/* ----------------------------------------------------
   OAK & OLIVE — SPATIAL ACOUSTIC SOUNDSCAPE RIG
   Native Web Audio Synthesizer (No massive MP3 loads)
   ---------------------------------------------------- */

import { GraphicsEngine } from './scene.js';

class SpatialAudioRig {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.panner = null;
    this.isMuted = true;
    
    this.chordInterval = null;
    this.bassInterval = null;
    this.waterNode = null;
  }

  // Safely boots up AudioContext after direct user interaction to satisfy browser policies
  init() {
    if (this.ctx) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    // Create master volume node
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
    
    // Setup Spatial Panner representing the Courtyard Fountain coordinates
    // Fountain coordinates in WebGL Scene: (0, 0.08, -5.2)
    this.panner = this.ctx.createPanner();
    this.panner.panningModel = 'HRTF';
    this.panner.distanceModel = 'exponential';
    this.panner.refDistance = 1.0;
    this.panner.maxDistance = 10.0;
    this.panner.rolloffFactor = 1.5;
    this.panner.positionX.setValueAtTime(0.0, this.ctx.currentTime);
    this.panner.positionY.setValueAtTime(0.08, this.ctx.currentTime);
    this.panner.positionZ.setValueAtTime(-5.2, this.ctx.currentTime);
    this.panner.connect(this.masterGain);

    // Initialize procedural ambient loops
    this.synthesizeRhodesJazzLoop();
    this.synthesizeCourtyardWaterSplashes();
  }

  // Play/Pause mute toggle switch
  toggle() {
    this.init(); // lazy boot
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    if (this.isMuted) {
      // fade in
      this.masterGain.gain.exponentialRampToValueAtTime(0.48, this.ctx.currentTime + 1.2);
      this.isMuted = false;
    } else {
      // fade out
      this.masterGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);
      this.isMuted = true;
    }
    return !this.isMuted;
  }

  // 1. Procedural Rhodes Electric Piano Jazz Chords Loops
  synthesizeRhodesJazzLoop() {
    // Jazz chord progression: Amaj7 -> C#min7 -> Bmin7 -> E11
    const progressions = [
      [220, 277.18, 329.63, 415.3],  // Amaj7 (A3, C#4, E4, G#4)
      [277.18, 329.63, 392.0, 493.88], // C#min7 (C#4, E4, G4, B4)
      [246.94, 293.66, 349.23, 440.0], // Bmin7 (B3, D4, F4, A4)
      [164.81, 246.94, 293.66, 329.63]  // E11 (E3, B3, D4, E4)
    ];

    let chordIndex = 0;
    const playChord = () => {
      if (this.isMuted) return;
      const notes = progressions[chordIndex];
      const now = this.ctx.currentTime;
      
      notes.forEach((freq, idx) => {
        // create warm blend of triangle and sine wave oscillators for Rhodes tine tone
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const nodeGain = this.ctx.createGain();
        
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, now);
        
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 2.01, now); // subtle tine overtone detune
        
        nodeGain.gain.setValueAtTime(0.0, now);
        nodeGain.gain.linearRampToValueAtTime(0.045 - idx * 0.005, now + 0.15 + Math.random() * 0.08); // slow soft attack
        nodeGain.gain.exponentialRampToValueAtTime(0.001, now + 4.8); // elegant long ring decay
        
        // Lowpass filter for warm velvety jazz character
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(nodeGain);
        nodeGain.connect(this.masterGain);
        
        osc1.start(now);
        osc2.start(now);
        
        osc1.stop(now + 5.0);
        osc2.stop(now + 5.0);
      });

      chordIndex = (chordIndex + 1) % progressions.length;
    };

    // Synthesize Deep Sine double bass walks
    const bassLines = [55, 69.3, 61.74, 41.2]; // A1 -> C#2 -> B1 -> E1
    const playBassPluck = () => {
      if (this.isMuted) return;
      const freq = bassLines[chordIndex];
      const now = this.ctx.currentTime;
      
      const osc = this.ctx.createOscillator();
      const nodeGain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      
      nodeGain.gain.setValueAtTime(0.0, now);
      nodeGain.gain.linearRampToValueAtTime(0.12, now + 0.02);
      nodeGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8); // thumpy decay
      
      osc.connect(nodeGain);
      nodeGain.connect(this.masterGain);
      
      osc.start(now);
      osc.stop(now + 2.0);
    };

    // Cycle intervals
    this.chordInterval = setInterval(playChord, 5000);
    this.bassInterval = setInterval(playBassPluck, 2500);
    
    // First trigger immediately
    setTimeout(playChord, 500);
  }

  // 2. Synthesizes procedural courtyard splashing water pool fountain sounds
  synthesizeCourtyardWaterSplashes() {
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds of noise buffer
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Fill buffer with random White Noise values
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2.0 - 1.0;
    }
    
    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;
    
    // Filter noise to approximate running courtyard water splash waves
    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(680, this.ctx.currentTime);
    bandpass.Q.setValueAtTime(1.5, this.ctx.currentTime);
    
    // Modulate bandpass frequency using LFO for organic splashing dynamics
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.35, this.ctx.currentTime); // 0.35Hz slow wobble
    
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(120, this.ctx.currentTime); // +/- 120Hz sway
    
    lfo.connect(lfoGain);
    lfoGain.connect(bandpass.frequency);
    
    const waterGain = this.ctx.createGain();
    waterGain.gain.setValueAtTime(0.065, this.ctx.currentTime);
    
    noiseSource.connect(bandpass);
    bandpass.connect(waterGain);
    waterGain.connect(this.panner); // Connect to Spatial Panner node!
    
    noiseSource.start();
    lfo.start();
    
    this.waterNode = noiseSource;
  }

  // Sync listener position coordinates with Three.js camera transitions on every tick
  updateListenerPosition() {
    if (!this.ctx || !GraphicsEngine.camera || this.isMuted) return;
    
    const cam = GraphicsEngine.camera;
    const now = this.ctx.currentTime;
    
    // Map listener positions directly relative to Three.js camera coordinates
    if (this.ctx.listener.positionX) {
      this.ctx.listener.positionX.setValueAtTime(cam.position.x, now);
      this.ctx.listener.positionY.setValueAtTime(cam.position.y, now);
      this.ctx.listener.positionZ.setValueAtTime(cam.position.z, now);
    } else {
      // Fallback API for older browsers
      this.ctx.listener.setPosition(cam.position.x, cam.position.y, cam.position.z);
    }
  }

  // Cleanup loop intervals
  cleanup() {
    if (this.chordInterval) clearInterval(this.chordInterval);
    if (this.bassInterval) clearInterval(this.bassInterval);
    if (this.waterNode) {
      try { this.waterNode.stop(); } catch(e) {}
    }
  }
}

export const SpatialAudio = new SpatialAudioRig();
