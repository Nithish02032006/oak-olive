/* ----------------------------------------------------
   OAK & OLIVE — GLASSMORPHIC PRELOADER COMPONENT
   Typographic countdown filled with sand-grain textures
   ---------------------------------------------------- */

import React, { useEffect, useState, useRef } from 'react';
import { gsap } from 'gsap';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(1);
  const containerRef = useRef(null);

  useEffect(() => {
    let currentVal = 1;
    const targetDuration = 1000; // Ultra-fast cinematic length (1 second)
    const intervalTime = 20;
    const totalSteps = targetDuration / intervalTime;
    const increment = 100 / totalSteps;

    const interval = setInterval(() => {
      currentVal += increment + Math.random() * 0.85; // organic speed fluctuations
      
      if (currentVal >= 100) {
        currentVal = 100;
        clearInterval(interval);
        
        // Initiate cinematic GSAP scale and fade out
        setTimeout(() => {
          gsap.to(containerRef.current, {
            opacity: 0,
            scale: 1.05,
            duration: 1.2,
            ease: 'power3.inOut',
            onComplete: () => {
              if (onComplete) onComplete();
            }
          });
        }, 200);
      }
      setProgress(Math.floor(currentVal));
    }, intervalTime);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div ref={containerRef} id="loader" className="loader-container">
      <div className="loader-bg-grain"></div>
      <div className="loader-content">
        <div className="loader-canvas-container">
          {/* Transparent spacer placeholder. The Three.js canvas in WebGLCanvas renders under this */}
        </div>
        <div className="loader-typography">
          <h2 className="loader-brand-title">OAK & OLIVE</h2>
          <p className="loader-subtitle">MEDITERRANEAN-DECCANI CAFE ENVIRONMENT</p>
        </div>
        
        <div className="loader-progress-bar">
          <div 
            className="loader-progress-fill" 
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <div className="loader-counter-wrap">
          <span id="loader-counter">{String(progress).padStart(3, '0')}</span>
        </div>
      </div>
    </div>
  );
}
