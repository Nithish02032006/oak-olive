/* ----------------------------------------------------
   OAK & OLIVE — INTERACTION & GSAP SCROLL SYSTEM
   Orchestrates 8-Phase Cinematic Camera Paths
   ---------------------------------------------------- */

import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GraphicsEngine } from './scene.js';

gsap.registerPlugin(ScrollTrigger);

class InteractionSystemManager {
  constructor() {
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.scrollTimeline = null;
    
    // Exact 8-Phase camera coordinates and look-at target mapping values
    this.phases = [
      // Phase 0: Preloader close-up on the ceramic mug
      { 
        cam: { x: 0, y: 1.1, z: -1.0 }, 
        look: { x: 0, y: 0.8, z: -1.8 } 
      },
      // Phase 1: Pullback through sandstone arch, courtyard overview
      { 
        cam: { x: 0, y: 1.8, z: 2.2 }, 
        look: { x: 0, y: 0.9, z: -3.0 } 
      },
      // Phase 2: Shift to left pour-over precision brewing
      { 
        cam: { x: -1.4, y: 1.05, z: -0.6 }, 
        look: { x: -1.8, y: 0.72, z: -1.8 } 
      },
      // Phase 3: Courtyard stone water fountain pool (spatial sound pan center)
      { 
        cam: { x: 0.0, y: 0.9, z: -2.8 }, 
        look: { x: 0.0, y: 0.5, z: -5.2 } 
      },
      // Phase 4: Focus left espresso machine bar and right glass pastry croissant display
      { 
        cam: { x: -2.8, y: 1.0, z: -2.4 }, 
        look: { x: -4.0, y: 0.72, z: -3.5 } 
      },
      // Phase 5: Swing right to floating horizontaltimeline sourcing sprout icons
      { 
        cam: { x: 2.6, y: -0.2, z: -7.5 }, 
        look: { x: 4.0, y: -0.6, z: -9.0 } 
      },
      // Phase 6: Deep coordinate plunge into Map of India outlet coordinate plinth
      { 
        cam: { x: 0, y: 2.2, z: -9.8 }, 
        look: { x: 0, y: -0.6, z: -11.5 } 
      },
      // Phase 7: Fly left into E-Commerce product bags shelf
      { 
        cam: { x: -3.2, y: -0.15, z: -7.4 }, 
        look: { x: -4.2, y: -0.6, z: -8.5 } 
      },
      // Phase 7.5: Symmetrical center pullback framing reservation and press outlines
      { 
        cam: { x: 0, y: 1.5, z: 1.8 }, 
        look: { x: 0, y: 0.2, z: -6.0 } 
      }
    ];
  }

  // Initialize GSAP ScrollTrigger timelines mapping to HTML content plate sections
  init() {
    const engine = GraphicsEngine;
    if (!engine.camera || !engine.scene) return;

    // Direct object to proxy camera position and look-at target coordinate steps
    this.cameraProxy = {
      px: this.phases[0].cam.x,
      py: this.phases[0].cam.y,
      pz: this.phases[0].cam.z,
      tx: this.phases[0].look.x,
      ty: this.phases[0].look.y,
      tz: this.phases[0].look.z
    };

    // Proxy for background color shifts (smoothly mapping scroll section moods)
    const colorProxy = { hex: "#F2ECE1" };
    const phaseColors = [
      "#F2ECE1", // Phase 0 (Loader / Mug)
      "#FBF8F3", // Phase 1 (Sandstone Courtyard Overview)
      "#FAF5EC", // Phase 2 (Pour-over Stand)
      "#E9EFE5", // Phase 3 (Acoustic Fountain Pool)
      "#DFD8CB", // Phase 4 (Espresso Counter / Bakery)
      "#D1DDD1", // Phase 5 (Forest Bean Sourcing Timeline)
      "#F7EDEA", // Phase 6 (Terracotta India Map Plinth)
      "#FAF6EF", // Phase 7 (E-Commerce Bags Shelf)
      "#F5EEDF"  // Phase 7.5 (Reservation Calendar)
    ];

    // Create the master scroll-timeline mapped across all viewport scroll section markers
    this.scrollTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".app-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.6, // buttery smooth scrub interpolation lag
        invalidateOnRefresh: true
      }
    });

    // Wire continuous camera coordinate phase transitions and background color shifts
    for (let p = 1; p < this.phases.length; p++) {
      const targetPhase = this.phases[p];
      const targetColor = phaseColors[p];
      const positionOffset = (p - 1) * 1.0;
      
      this.scrollTimeline.to(this.cameraProxy, {
        px: targetPhase.cam.x,
        py: targetPhase.cam.y,
        pz: targetPhase.cam.z,
        tx: targetPhase.look.x,
        ty: targetPhase.look.y,
        tz: targetPhase.look.z,
        duration: 1.0,
        ease: "power2.inOut"
      }, positionOffset);

      this.scrollTimeline.to(colorProxy, {
        hex: targetColor,
        duration: 1.0,
        ease: "power2.inOut",
        onUpdate: () => {
          // Increase fog density slightly in deep foliage phase 5 for atmospheric mood!
          const targetDensity = (p === 5) ? 0.024 : 0.012;
          engine.updateAtmosphereColor(colorProxy.hex, targetDensity);
        }
      }, positionOffset);
    }

    // Set up viewport-entry scroll reveals for all section content panels
    gsap.utils.toArray('.scroll-section').forEach((section, idx) => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 76%",
        onEnter: () => section.classList.add('revealed'),
        onLeaveBack: () => section.classList.remove('revealed'),
        once: false
      });
    });

    // Set initial position
    this.updateCameraCoordinates();

    // Set up viewport mouse move tracking
    window.addEventListener('mousemove', (e) => {
      this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2.0;
      this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2.0;
    });
  }

  // Live updates camera positions + look-at targets applying mouse parallax offsets on render tick
  updateParallax(elapsed) {
    const engine = GraphicsEngine;
    if (!engine.camera) return;

    // Linear interpolation for mouse lags
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.14;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.14;

    // Direct pipe coordinates to GraphicsEngine to avoid circular import loops
    engine.mouse.x = this.mouse.x;
    engine.mouse.y = this.mouse.y;

    this.updateCameraCoordinates();

    // Elevated mouse parallax weights for a massive layered 3D depth effect
    engine.camera.position.x += this.mouse.x * 0.65;
    engine.camera.position.y += -this.mouse.y * 0.38;
  }

  updateCameraCoordinates() {
    const engine = GraphicsEngine;
    if (!engine.camera) return;

    engine.camera.position.set(this.cameraProxy.px, this.cameraProxy.py, this.cameraProxy.pz);
    engine.camera.lookAt(new THREE.Vector3(this.cameraProxy.tx, this.cameraProxy.ty, this.cameraProxy.tz));
  }

  /* ----------------------------------------------------
     INTERACTIVE 3D ANIMATION ACTUATOR METHODS
     Triggered when clicking or hovering 2D overlay buttons
     ---------------------------------------------------- */

  // 1. Torches the Speckled Marshmallow dome cap inside coffee cup (Phase 4 Signature hover)
  actuateMarshmallowTorch(active) {
    const engine = GraphicsEngine;
    if (!engine.marshmallowCap) return;
    
    if (active) {
      engine.marshmallowCap.visible = true;
      gsap.to(engine.toastUniforms.uTorchIntensity, {
        value: 1.0,
        duration: 1.8,
        ease: "power2.out"
      });
    } else {
      gsap.to(engine.toastUniforms.uTorchIntensity, {
        value: 0.0,
        duration: 1.2,
        ease: "power1.inOut",
        onComplete: () => {
          engine.marshmallowCap.visible = false;
        }
      });
    }
  }

  // 2. Starts volumetric steam vent on Espresso wands (Phase 4 Espresso hover)
  actuateEspressoSteam(active) {
    const engine = GraphicsEngine;
    if (!engine.espressoSteamNode) return;
    
    if (active) {
      engine.espressoSteamNode.visible = true;
      engine.espressoSteamNode.scale.set(0.01, 0.01, 0.01);
      gsap.to(engine.espressoSteamNode.scale, {
        x: 1.0, y: 1.0, z: 1.0,
        duration: 0.8,
        ease: "back.out(1.5)"
      });
    } else {
      gsap.to(engine.espressoSteamNode.scale, {
        x: 0.01, y: 0.01, z: 0.01,
        duration: 0.6,
        ease: "power2.inIn",
        onComplete: () => {
          engine.espressoSteamNode.visible = false;
        }
      });
    }
  }

  // 3. Activates spotlight and spins croissant (Phase 4 Bakehouse hover)
  actuateCroissantBake(active) {
    const engine = GraphicsEngine;
    if (!engine.pastrySpot || !engine.croissantMesh) return;
    
    if (active) {
      gsap.to(engine.pastrySpot, { intensity: 4.8, duration: 0.8 });
      gsap.to(engine.croissantMesh.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 0.6, ease: "back.out" });
    } else {
      gsap.to(engine.pastrySpot, { intensity: 0.0, duration: 0.6 });
      gsap.to(engine.croissantMesh.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.6 });
    }
  }

  // 4. Activates carbonation fluid glass beaker (Phase 4 Cold Brew hover)
  actuateCranberryFluid(active) {
    const engine = GraphicsEngine;
    if (!engine.cranberryGlassGroup) return;
    
    if (active) {
      engine.cranberryGlassGroup.visible = true;
      engine.cranberryGlassGroup.scale.set(0.01, 0.01, 0.01);
      gsap.to(engine.cranberryGlassGroup.scale, {
        x: 1.0, y: 1.0, z: 1.0,
        duration: 0.8,
        ease: "back.out"
      });
    } else {
      gsap.to(engine.cranberryGlassGroup.scale, {
        x: 0.01, y: 0.01, z: 0.01,
        duration: 0.6,
        onComplete: () => {
          engine.cranberryGlassGroup.visible = false;
        }
      });
    }
  }

  // 5. India Map City Selection Scale-zooms Mini-outlet facade model (Phase 6 Clicks)
  actuateCitySelection(cityName) {
    const engine = GraphicsEngine;
    if (!engine.miniFacade || !engine.mapPins) return;
    
    // Zoom out mini-facade, shift coordinates to the active pin, and scale up!
    const citiesPinsCoords = {
      'hyderabad': { x: 0.1, z: 0.8 },
      'kolkata': { x: 1.3, z: 0.2 },
      'delhi': { x: -0.2, z: -0.8 },
      'bangalore': { x: -0.15, z: 1.3 },
      'mumbai': { x: -1.2, z: 0.7 },
      'jaipur': { x: -0.7, z: -0.4 },
      'pune': { x: -1.0, z: 0.9 }
    };
    
    const coord = citiesPinsCoords[cityName] || { x: 0, z: 0 };
    
    gsap.timeline()
      .to(engine.miniFacade.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.3 })
      .call(() => {
        engine.miniFacade.position.set(coord.x, 0.15, coord.z);
      })
      .to(engine.miniFacade.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.8, ease: "back.out(1.2)" });
  }

  // 6. E-Commerce Roasted bean bag add to cart jump spring (Phase 7 triggers)
  actuateProductBagSpring(bagId) {
    const engine = GraphicsEngine;
    const bagMesh = engine.storeBags[bagId];
    if (!bagMesh) return;
    
    // Spring action along vertical axis and rotational bounce
    gsap.timeline()
      .to(bagMesh.position, { y: 0.52, duration: 0.28, ease: "power2.out" })
      .to(bagMesh.rotation, { y: Math.PI * 2, duration: 0.55, ease: "power1.out" })
      .to(bagMesh.position, { y: 0.28, duration: 0.42, ease: "bounce.out" })
      .call(() => {
        bagMesh.rotation.y = 0; // reset
      });
  }
}

export const InteractionSystem = new InteractionSystemManager();
