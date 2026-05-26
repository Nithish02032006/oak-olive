/* ----------------------------------------------------
   OAK & OLIVE — WEBGL CANVAS RENDER COMPONENT
   Isolates direct WebGL operations from React renders
   ---------------------------------------------------- */

import React, { useEffect, useRef } from 'react';
import { GraphicsEngine } from '../engine/scene.js';
import { InteractionSystem } from '../engine/interaction.js';
import { SpatialAudio } from '../engine/audio.js';

export default function WebGLCanvas({ preloaderComplete }) {
  const canvasRef = useRef(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (initializedRef.current) return;

    // 1. Boot up procedural WebGL scene environments
    GraphicsEngine.init(canvasRef.current);
    
    // 2. Build preloader mug focal node
    GraphicsEngine.buildCeramicCoffeeMug();

    initializedRef.current = true;

    // 3. Register window resize hooks
    const handleResize = () => {
      GraphicsEngine.resize();
    };
    window.addEventListener('resize', handleResize);

    // 4. Central High-Performance 60 FPS Render Ticker
    let activeFrameId;
    const tick = () => {
      activeFrameId = requestAnimationFrame(tick);
      
      const elapsed = GraphicsEngine.clock.getElapsedTime();
      
      // Update Three.js frame render
      GraphicsEngine.render();
      
      // Update mouse parallax camera offsets
      InteractionSystem.updateParallax(elapsed);
      
      // Update spatial acoustic soundscape coordinates
      SpatialAudio.updateListenerPosition();
    };
    
    activeFrameId = requestAnimationFrame(tick);

    // Clean up WebGL context, sound intervals, and triggers on unmount
    return () => {
      cancelAnimationFrame(activeFrameId);
      window.removeEventListener('resize', handleResize);
      SpatialAudio.cleanup();
    };
  }, []);

  // Initialize ScrollTrigger only when preloaderComplete is true and .app-container exists
  useEffect(() => {
    if (preloaderComplete) {
      // Let React complete paint of .app-container first
      const t = setTimeout(() => {
        InteractionSystem.init();
      }, 50);
      return () => clearTimeout(t);
    }
  }, [preloaderComplete]);

  return (
    <canvas 
      ref={canvasRef} 
      id="webgl-canvas" 
      className="webgl-backdrop"
    />
  );
}
