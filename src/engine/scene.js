/* ----------------------------------------------------
   OAK & OLIVE — PROCEDURAL GRAPHICS ENGINE
   Three.js Render Loop & 8-Phase Architectural Cafe World
   ---------------------------------------------------- */

import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

import * as THREE from 'three';
import { 
  SteamShader, 
  ToastingShader, 
  WaterShader, 
  CarbonationShader,
  createLimewashTexture, 
  createWalnutWoodTexture, 
  createCaneWebbingTexture 
} from './shaders.js';

class PremiumGraphicsEngine {
  constructor() {
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    
    // Core PBR materials registry
    this.materials = {};
    
    // Interactive 3D elements references
    this.rotatingMug = null;
    this.marshmallowCap = null;
    this.waterRippleMesh = null;
    this.croissantMesh = null;
    this.espressoSteamNode = null;
    this.arecaPalmsGroup = null;
    this.cranberryCoffeeMesh = null;
    this.cranberryGlassGroup = null;
    this.loaderSteamNode = null;
    
    // 3D Pour-Over Assembly (Phase 2)
    this.dripParticles = [];
    this.rotatingBagPhase2 = null;
    
    // 3D Horizontal Timeline Icons (Phase 5)
    this.timelineIcons = [];
    
    // 3D Map of India & pins (Phase 6)
    this.indiaMapGroup = null;
    this.mapPins = [];
    this.miniFacade = null;
    
    // E-Commerce Store Bags (Phase 7)
    this.storeBags = {};
    
    // Shaders uniforms
    this.clock = {
      startTime: performance.now(),
      getElapsedTime() {
        return (performance.now() - this.startTime) / 1000;
      }
    };
    this.steamUniforms = null;
    this.toastUniforms = null;
    this.waterUniforms = null;
    this.carbonationUniforms = null;
    
    // Directional light for shadow-shifting
    this.sunLight = null;
    this.sunBasePos = new THREE.Vector3(12, 10, 8);

    // Atmospheric Particle System
    this.particleSystem = null;
    this.particleCount = 250;
    this.particleSpeeds = null;
    this.particleSways = null;

    // Atmospheric dynamic color shifts
    this.targetBgColor = new THREE.Color(0xF2ECE1);
    this.targetFogDensity = 0.012;
    
    // Mouse coords updated from interaction system to prevent circular imports
    this.mouse = { x: 0, y: 0 };
  }

  // Pre-bakes canvas PBR textures and initializes shared custom GLSL material uniforms
  initMaterials() {
    const limewashCanvas = createLimewashTexture();
    const walnutCanvas = createWalnutWoodTexture();
    const caneCanvas = createCaneWebbingTexture();
    
    const limewashTex = new THREE.CanvasTexture(limewashCanvas);
    limewashTex.wrapS = THREE.RepeatWrapping;
    limewashTex.wrapT = THREE.RepeatWrapping;
    limewashTex.repeat.set(3, 3);
    
    const walnutTex = new THREE.CanvasTexture(walnutCanvas);
    walnutTex.wrapS = THREE.RepeatWrapping;
    walnutTex.wrapT = THREE.RepeatWrapping;
    walnutTex.repeat.set(2, 4);
    
    const caneTex = new THREE.CanvasTexture(caneCanvas);
    caneTex.wrapS = THREE.RepeatWrapping;
    caneTex.wrapT = THREE.RepeatWrapping;
    caneTex.repeat.set(5, 5);

    // High-Resolution Texture Anisotropy filtering
    const maxAnisotropy = this.renderer ? this.renderer.capabilities.getMaxAnisotropy() : 8;
    limewashTex.anisotropy = maxAnisotropy;
    walnutTex.anisotropy = maxAnisotropy;
    caneTex.anisotropy = maxAnisotropy;

    // 1. Limewash Porous wall
    this.materials.limewash = new THREE.MeshStandardMaterial({
      color: 0xEBE5DA,
      map: limewashTex,
      bumpMap: limewashTex,
      bumpScale: 0.025,
      roughness: 0.95,
      metalness: 0.05
    });

    // 2. Dark Walnut panels
    this.materials.walnut = new THREE.MeshStandardMaterial({
      color: 0x3F2E25,
      map: walnutTex,
      bumpMap: walnutTex,
      bumpScale: 0.015,
      roughness: 0.55,
      metalness: 0.1
    });

    // 3. Matte Charcoal Slate Countertop
    this.materials.slate = new THREE.MeshStandardMaterial({
      color: 0x1F2120,
      roughness: 0.85,
      metalness: 0.25,
      bumpMap: limewashTex,
      bumpScale: 0.01
    });

    // 4. Sandstone cobblestone paved floor
    const floorTex = limewashTex.clone();
    floorTex.repeat.set(8, 8);
    this.materials.sandstonePaving = new THREE.MeshStandardMaterial({
      color: 0xDED6C7,
      map: floorTex,
      bumpMap: floorTex,
      bumpScale: 0.04,
      roughness: 0.9,
      metalness: 0.0
    });

    // 5. Cane webbing weave
    this.materials.rattan = new THREE.MeshStandardMaterial({
      color: 0xE5C185,
      bumpMap: caneTex,
      bumpScale: 0.03,
      roughness: 0.75,
      alphaMap: caneTex,
      transparent: true,
      side: THREE.DoubleSide
    });

    // 6. Polished Brass accents
    this.materials.polishedBrass = new THREE.MeshStandardMaterial({
      color: 0xE1BA7C,
      roughness: 0.18,
      metalness: 0.9
    });

    // 7. Organic Terracotta Planters
    this.materials.terracotta = new THREE.MeshStandardMaterial({
      color: 0xC85C43,
      roughness: 0.82,
      metalness: 0.1,
      bumpMap: limewashTex,
      bumpScale: 0.015
    });

    // 7.5. Physical Glass Material
    this.materials.glass = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.24,
      roughness: 0.05,
      metalness: 0.1,
      transmission: 0.96,
      ior: 1.5,
      thickness: 0.05,
      depthWrite: false
    });

    // 8. Custom Shaders Uniform Sets
    this.steamUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xF2ECE1) }
    };
    
    this.toastUniforms = {
      uTorchIntensity: { value: 0.0 },
      uLightPos: { value: new THREE.Vector3(5, 5, 5) }
    };

    this.waterUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x3B4636) } // dark deep stone fountain water
    };

    this.carbonationUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xB31919) } // Crimson red cranberry
    };
  }

  // Engine bootstrapper
  init(canvasElement) {
    this.canvas = canvasElement;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xF2ECE1); // Warm sand background
    this.scene.fog = new THREE.FogExp2(0xF2ECE1, 0.012);
    
    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 0.8, 1.2); // Start tight on the coffee mug at Phase 0
    
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3)); // Ultra-sharp 3x Retina/4K cap
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; // soft shadows simulation
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    // Load PBR materials and uniforms
    this.initMaterials();
    
    // Build all 8-Phase 3D Environments
    this.buildLightingRig();
    this.buildCourtyardArchitecture();
    
    this.buildPourOverAssembly();      // Phase 2
    this.buildEspressoLounge();        // Phase 3 & 4
    this.buildSourcingTimelineIcons();  // Phase 5
    this.buildIndiaMapDirectory();     // Phase 6
    this.buildECommerceStorefront();   // Phase 7
    this.buildFoliagePlants();         // Foliage
    this.buildAtmosphericParticles();  // Gold dust atmospheric particles

    // Unreal Bloom post-processing configuration for high-end cinematic dream glows!
    const renderPass = new RenderPass(this.scene, this.camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.5,   // bloom strength
      0.35,  // radius
      0.82   // threshold
    );

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(renderPass);
    this.composer.addPass(bloomPass);
  }

  // 1. LIGHTING ENVIRONMENT RIG & PCSS SOFT SHADOWS
  buildLightingRig() {
    const ambientLight = new THREE.AmbientLight(0xFDFBF7, 0.72);
    this.scene.add(ambientLight);
    
    // Golden-hour Directional light filtering in at 45 degrees
    this.sunLight = new THREE.DirectionalLight(0xFFEAA7, 2.6);
    this.sunLight.position.copy(this.sunBasePos);
    this.sunLight.castShadow = true;
    
    this.sunLight.shadow.mapSize.width = 2048; // Crisp high-definition soft shadows
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 40;
    
    const d = 16;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    
    this.scene.add(this.sunLight);
    
    // Clustered rattan pendant lighting arrays hanging from structural ceiling beams
    this.pendantLights = [];
    const lightCoords = [
      { x: -4.0, z: -3.0 }, { x: 4.0, z: -3.0 },
      { x: 0.0, z: -7.0 }, { x: 0.0, z: -11.0 }
    ];
    
    const coneGeo = new THREE.CylinderGeometry(0.1, 0.45, 0.35, 16, 1, true);
    
    lightCoords.forEach(coords => {
      const shade = new THREE.Mesh(coneGeo, this.materials.rattan);
      shade.position.set(coords.x, 3.2, coords.z);
      shade.castShadow = true;
      this.scene.add(shade);
      
      const bulb = new THREE.PointLight(0xFFD39B, 1.8, 8, 1.8);
      bulb.position.set(coords.x, 2.9, coords.z);
      this.scene.add(bulb);
    });
  }

  // 2. COURTYARD LIMEWASH WALLS & ARCHITECTURAL STRUCTURES (PHASE 1)
  buildCourtyardArchitecture() {
    // Ground Sandstone cobblestones
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(35, 35), this.materials.sandstonePaving);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    
    // Massive Sandstone Archways enclosing the courtyard
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, -4.5);
    
    // Side Pillars
    const pillarGeo = new THREE.BoxGeometry(0.9, 4.5, 0.9);
    const leftPillar = new THREE.Mesh(pillarGeo, this.materials.limewash);
    leftPillar.position.set(-2.5, 2.25, 0);
    leftPillar.castShadow = true;
    leftPillar.receiveShadow = true;
    
    const rightPillar = leftPillar.clone();
    rightPillar.position.x = 2.5;
    
    archGroup.add(leftPillar);
    archGroup.add(rightPillar);
    
    // Curved Arch lintel
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.9, 0.9), this.materials.limewash);
    archTop.position.set(0, 4.5, 0);
    archTop.castShadow = true;
    archTop.receiveShadow = true;
    archGroup.add(archTop);
    
    this.scene.add(archGroup);
  }

  // 3. 3D PRECISION POUR-OVER ASSEMBLAGES (PHASE 2)
  buildPourOverAssembly() {
    const dripGroup = new THREE.Group();
    dripGroup.position.set(-1.8, 0.72, -1.8); // Layered next to Phase 1-2 interface
    
    // Polished Brass Dripper stand rig
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8), this.materials.polishedBrass);
    rod.position.set(-0.25, 0.4, 0.0);
    rod.castShadow = true;
    dripGroup.add(rod);
    
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 8, 24), this.materials.polishedBrass);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.0, 0.76, 0.0);
    ring.castShadow = true;
    dripGroup.add(ring);
    
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.4), this.materials.slate);
    base.position.set(0.0, 0.02, 0.0);
    base.receiveShadow = true;
    dripGroup.add(base);
    
    // Glass decanter carafe base
    const carafeGeo = new THREE.CylinderGeometry(0.09, 0.14, 0.28, 24);
    const carafe = new THREE.Mesh(carafeGeo, this.materials.glass);
    carafe.position.set(0.0, 0.16, 0.0);
    carafe.castShadow = true;
    dripGroup.add(carafe);
    
    // Dark brown brewed liquid layer inside carafe
    const brewLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.11, 24), new THREE.MeshStandardMaterial({
      color: 0x3A2111,
      roughness: 0.12
    }));
    brewLiquid.position.set(0.0, 0.1, 0.0);
    dripGroup.add(brewLiquid);
    
    // Ceramic Terracotta precision dripper cone
    const dripper = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.04, 0.18, 16, 1, true), this.materials.terracotta);
    dripper.position.set(0.0, 0.85, 0.0);
    dripper.castShadow = true;
    dripGroup.add(dripper);
    
    // Generate coffee paper filter
    const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.038, 0.17, 16, 1, true), this.materials.limewash);
    filter.position.set(0.0, 0.86, 0.0);
    dripGroup.add(filter);
    
    // Interactive Falling Brew Droplet Particles (Physics Simulation)
    const dripCount = 5;
    const dropGeo = new THREE.SphereGeometry(0.012, 8, 8);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0x4E2A15 }); // specialty honey single-origin tone
    
    for (let i = 0; i < dripCount; i++) {
      const drop = new THREE.Mesh(dropGeo, dropMat);
      drop.position.set(0.0, 0.6 - i * 0.14, 0.0);
      dripGroup.add(drop);
      this.dripParticles.push(drop);
    }
    
    // 3D Specialty roasted bean bag (rotating model)
    const bagGroup = new THREE.Group();
    bagGroup.position.set(0.48, 0.28, 0.2);
    
    const bagMat = new THREE.MeshStandardMaterial({
      color: 0xC85C43, // Chikmagalur Terracotta Roast
      roughness: 0.72,
      bumpMap: this.materials.limewash.bumpMap,
      bumpScale: 0.008
    });
    
    const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.15), bagMat);
    bagBody.castShadow = true;
    bagGroup.add(bagBody);
    
    // label plaque
    const bagLabel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.16), this.materials.limewash);
    bagLabel.position.z = 0.005;
    bagGroup.add(bagLabel);
    
    dripGroup.add(bagGroup);
    this.rotatingBagPhase2 = bagGroup;
    
    this.scene.add(dripGroup);
  }

  // 4. WALNUT WOOD counters, COMMERCIAL ESPRESSO Lounge (PHASE 3 & 4)
  buildEspressoLounge() {
    // Main Courtyard Stone Water Fountain Pool (Phase 3)
    const poolGroup = new THREE.Group();
    poolGroup.position.set(0.0, 0.08, -5.2);
    
    // Circular heavy sandstone fountain bowl
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.0, 0.35, 32), this.materials.limewash);
    bowl.receiveShadow = true;
    bowl.castShadow = true;
    poolGroup.add(bowl);
    
    // Water surface plane using custom Concentric Ripples Shader
    const waterGeo = new THREE.PlaneGeometry(4.0, 4.0, 64, 64);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.ShaderMaterial({
      vertexShader: WaterShader.vertexShader,
      fragmentShader: WaterShader.fragmentShader,
      uniforms: this.waterUniforms,
      transparent: true
    });
    this.waterRippleMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterRippleMesh.position.y = 0.14;
    poolGroup.add(this.waterRippleMesh);
    
    // Symmetrical terracotta mini-urn fountain cores
    const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.18, 0.52, 12), this.materials.terracotta);
    urn.position.set(0.0, 0.35, 0.0);
    urn.castShadow = true;
    poolGroup.add(urn);
    
    this.scene.add(poolGroup);

    // High-End Walnut Bar Espresso Service Counter (Phase 4)
    const espressoGroup = new THREE.Group();
    espressoGroup.position.set(-4.0, 0.72, -3.5); // Placed to the left in deep courtyard lounge
    
    // Solid wood block panel
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 0.9), this.materials.walnut);
    bar.position.y = -0.36;
    bar.castShadow = true;
    bar.receiveShadow = true;
    espressoGroup.add(bar);
    
    // Slate countertop slab overlay
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.06, 0.96), this.materials.slate);
    counterTop.receiveShadow = true;
    espressoGroup.add(counterTop);
    
    // Commercial 3-Grouphead espresso machine
    const bodyGeo = new THREE.BoxGeometry(1.2, 0.52, 0.68);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x222222,
      roughness: 0.1,
      metalness: 0.8
    });
    const machineBody = new THREE.Mesh(bodyGeo, bodyMat);
    machineBody.position.y = 0.28;
    machineBody.castShadow = true;
    espressoGroup.add(machineBody);
    
    const trimPlate = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.58, 0.03), this.materials.polishedBrass);
    trimPlate.position.set(0, 0.28, 0.35);
    espressoGroup.add(trimPlate);
    
    // Triple portafilters & groupheads
    const groupHeadGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.15, 12);
    const portafilterGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8);
    portafilterGeo.rotateX(Math.PI / 2);
    
    for (let g = -1; g <= 1; g++) {
      const gGroup = new THREE.Group();
      gGroup.position.set(g * 0.32, 0.15, 0.38);
      
      const head = new THREE.Mesh(groupHeadGeo, this.materials.slate);
      const handle = new THREE.Mesh(portafilterGeo, this.materials.walnut);
      handle.position.set(0.04, -0.06, 0.12);
      
      gGroup.add(head);
      gGroup.add(handle);
      espressoGroup.add(gGroup);
    }
    
    // Active steam wands
    const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 8), this.materials.polishedBrass);
    wand.rotation.z = Math.PI / 4;
    wand.position.set(-0.52, 0.2, 0.38);
    espressoGroup.add(wand);
    
    // Volumetric Steam Shader mesh
    const steamGeo = new THREE.CylinderGeometry(0.02, 0.15, 0.9, 16, 8, true);
    const steamMat = new THREE.ShaderMaterial({
      vertexShader: SteamShader.vertexShader,
      fragmentShader: SteamShader.fragmentShader,
      uniforms: this.steamUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this.espressoSteamNode = new THREE.Mesh(steamGeo, steamMat);
    this.espressoSteamNode.position.set(-0.62, -0.1, 0.52);
    this.espressoSteamNode.visible = false;
    espressoGroup.add(this.espressoSteamNode);
    
    this.scene.add(espressoGroup);

    // GLASS PASTRY DISPLAY CABINET
    const bakeryGroup = new THREE.Group();
    bakeryGroup.position.set(4.3, 0.02, -3.5);
    
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.8), this.materials.slate);
    bakeryGroup.add(basePlate);
    
    // support pins
    const pinGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8);
    for (let cx = -1; cx <= 1; cx += 2) {
      for (let cz = -1; cz <= 1; cz += 2) {
        const pin = new THREE.Mesh(pinGeo, this.materials.polishedBrass);
        pin.position.set(cx * 0.37, 0.25, cz * 0.37);
        bakeryGroup.add(pin);
      }
    }
    
    // Physical transparent glass casing
    const glassCaseGeo = new THREE.BoxGeometry(0.76, 0.48, 0.76);
    const glassCase = new THREE.Mesh(glassCaseGeo, this.materials.glass);
    glassCase.position.y = 0.26;
    glassCase.castShadow = true;
    bakeryGroup.add(glassCase);
    
    // spotlight inside
    this.pastrySpot = new THREE.PointLight(0xFFE5A3, 0.0, 3, 2);
    this.pastrySpot.position.set(0, 0.45, 0);
    bakeryGroup.add(this.pastrySpot);

    // Rotating crispy croissant model (procedural segmentation)
    const croissantGroup = new THREE.Group();
    croissantGroup.position.set(0, 0.16, 0);
    
    const segmentCount = 9;
    const croissantMat = new THREE.MeshStandardMaterial({
      color: 0xD39050,
      roughness: 0.42,
      bumpMap: this.materials.limewash.bumpMap,
      bumpScale: 0.008
    });
    
    for (let s = 0; s < segmentCount; s++) {
      const progress = s / (segmentCount - 1);
      const angle = (progress - 0.5) * Math.PI * 0.72;
      const radius = 0.09 * Math.sin(progress * Math.PI) + 0.01; // never zero!
      const tube = 0.025 * Math.sin(progress * Math.PI) + 0.006; // never zero!
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, 32), croissantMat);
      ring.rotation.y = angle;
      ring.position.set(Math.sin(angle) * 0.16, 0, Math.cos(angle) * 0.14 - 0.12);
      ring.castShadow = true;
      croissantGroup.add(ring);
    }
    this.croissantMesh = croissantGroup;
    bakeryGroup.add(this.croissantMesh);
    
    this.scene.add(bakeryGroup);
  }

  // 5. FLOATING 3D HORIZONTAL TIMELINE ICONS (BEAN TO BREW) (PHASE 5)
  buildSourcingTimelineIcons() {
    const timelineGroup = new THREE.Group();
    // Positioned horizontally in deep courtyard space
    timelineGroup.position.set(4.0, -0.6, -9.0);
    
    // Icon 1: Sprout (Origin sprout)
    const sprout = new THREE.Group();
    sprout.position.set(-2.0, 0, 0);
    
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.18, 12), this.materials.terracotta);
    pot.castShadow = true;
    sprout.add(pot);
    
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.35, 6), this.materials.walnut);
    stem.position.y = 0.22;
    stem.rotation.z = Math.PI / 12;
    sprout.add(stem);
    
    const leafGeo = new THREE.BoxGeometry(0.08, 0.02, 0.16);
    const leaf1 = new THREE.Mesh(leafGeo, this.materials.limewash);
    leaf1.position.set(0.05, 0.35, 0.05);
    leaf1.rotation.set(Math.PI/6, 0, -Math.PI/6);
    sprout.add(leaf1);
    
    timelineGroup.add(sprout);
    this.timelineIcons.push(sprout);

    // Icon 2: Giesen drum (Roaster drum cylinder)
    const drum = new THREE.Group();
    drum.position.set(-0.6, 0, 0);
    
    const drumCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.35, 16), this.materials.slate);
    drumCyl.rotation.x = Math.PI / 2;
    drumCyl.castShadow = true;
    drum.add(drumCyl);
    
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), this.materials.polishedBrass);
    axis.rotation.x = Math.PI / 2;
    drum.add(axis);
    
    timelineGroup.add(drum);
    this.timelineIcons.push(drum);

    // Icon 3: Dripper cone (Precision brewing)
    const drip = new THREE.Group();
    drip.position.set(0.8, 0, 0);
    
    const dripperCone = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.04, 0.22, 16, 1, true), this.materials.terracotta);
    dripperCone.castShadow = true;
    drip.add(dripperCone);
    
    const dripStand = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.02, 0.35), this.materials.polishedBrass);
    dripStand.position.y = -0.11;
    drip.add(dripStand);
    
    timelineGroup.add(drip);
    this.timelineIcons.push(drip);

    // Icon 4: Steaming Cup (Final Cup)
    const cup = new THREE.Group();
    cup.position.set(2.2, 0, 0);
    
    const finalCup = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.26, 16), this.materials.limewash);
    finalCup.castShadow = true;
    cup.add(finalCup);
    
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16, Math.PI), this.materials.limewash);
    handle.position.set(0.14, 0, 0);
    cup.add(handle);
    
    timelineGroup.add(cup);
    this.timelineIcons.push(cup);

    this.scene.add(timelineGroup);
  }

  // 6. INTERACTIVE GLOWING 3D MAP OF INDIA WITH PULSING CITY PINS (PHASE 6)
  buildIndiaMapDirectory() {
    this.indiaMapGroup = new THREE.Group();
    this.indiaMapGroup.position.set(0, -0.6, -11.5); // Floating circular plinth
    
    // Dark slate circular coordinate plinth base
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.6, 0.12, 32), this.materials.slate);
    plinth.receiveShadow = true;
    this.indiaMapGroup.add(plinth);

    // Procedural Glowing wireframe map grid representing India
    const dotGeo = new THREE.SphereGeometry(0.025, 4, 4);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xD2A257 }); // Glowing gold dots
    
    const indiaShapeCoords = [
      { x: 0, z: -1.2 }, { x: -0.3, z: -0.9 }, { x: 0.3, z: -0.9 },
      { x: -0.5, z: -0.5 }, { x: 0.5, z: -0.5 }, { x: 0, z: -0.4 },
      { x: -0.8, z: -0.1 }, { x: 0.8, z: -0.1 }, { x: -0.2, z: 0.0 }, { x: 0.2, z: 0.0 },
      { x: -0.9, z: 0.3 }, { x: 0.9, z: 0.3 }, { x: -0.3, z: 0.4 }, { x: 0.3, z: 0.4 },
      { x: -0.6, z: 0.7 }, { x: 0.6, z: 0.7 }, { x: -0.1, z: 0.8 }, { x: 0.1, z: 0.8 },
      { x: -0.3, z: 1.1 }, { x: 0.3, z: 1.1 }, { x: 0, z: 1.2 },
      { x: -0.2, z: 1.5 }, { x: 0.2, z: 1.5 }, { x: 0, z: 1.6 },
      { x: -0.1, z: 2.0 }, { x: 0.1, z: 2.0 }, { x: 0, z: 2.2 }, // South tips
      { x: 0, z: 2.5 }
    ];

    indiaShapeCoords.forEach(coord => {
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(coord.x * 2.2, 0.08, coord.z * 1.1 - 0.5); // shift center
      this.indiaMapGroup.add(dot);
    });

    // Pulse glowing pins for the 7 major signature cafe cities
    const citiesPinsCoords = {
      'hyderabad': { x: 0.1, z: 0.8 },
      'kolkata': { x: 1.3, z: 0.2 },
      'delhi': { x: -0.2, z: -0.8 },
      'bangalore': { x: -0.15, z: 1.3 },
      'mumbai': { x: -1.2, z: 0.7 },
      'jaipur': { x: -0.7, z: -0.4 },
      'pune': { x: -1.0, z: 0.9 }
    };

    const pinBallGeo = new THREE.SphereGeometry(0.07, 8, 8);
    const pinRingGeo = new THREE.TorusGeometry(0.14, 0.015, 4, 16);
    pinRingGeo.rotateX(Math.PI / 2); // lay flat circular
    
    Object.entries(citiesPinsCoords).forEach(([name, coord]) => {
      const pinGroup = new THREE.Group();
      pinGroup.position.set(coord.x, 0.1, coord.z);
      
      const ballMat = new THREE.MeshBasicMaterial({ color: 0xC85C43 }); // terracotta pin
      const ball = new THREE.Mesh(pinBallGeo, ballMat);
      pinGroup.add(ball);
      
      const ringMat = new THREE.MeshBasicMaterial({ 
        color: 0xC85C43, 
        transparent: true,
        opacity: 0.8
      });
      const ring = new THREE.Mesh(pinRingGeo, ringMat);
      pinGroup.add(ring);
      
      this.indiaMapGroup.add(pinGroup);
      this.mapPins.push({ name, group: pinGroup, ring });
    });

    // 3D MINI FACADE MODEL above the Map (scales up on click triggers!)
    const facade = new THREE.Group();
    facade.position.set(0, 0.15, 0);
    facade.scale.set(0.001, 0.001, 0.001); // invisible at start
    
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.4), this.materials.limewash);
    wall.castShadow = true;
    facade.add(wall);
    
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.48), this.materials.terracotta);
    roof.position.y = 0.28;
    roof.castShadow = true;
    facade.add(roof);
    
    const archEntry = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 12, 1, false, 0, Math.PI), this.materials.slate);
    archEntry.position.set(0, -0.12, 0.201);
    archEntry.rotation.x = Math.PI / 2;
    facade.add(archEntry);
    
    this.indiaMapGroup.add(facade);
    this.miniFacade = facade;

    this.scene.add(this.indiaMapGroup);
  }

  // 7. E-COMMERCE PRODUCTS SHELF (PHASE 7)
  buildECommerceStorefront() {
    const storeGroup = new THREE.Group();
    storeGroup.position.set(-4.2, -0.6, -8.5); // deep left coordinate
    
    // Limewash floating shelving displays
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.6), this.materials.limewash);
    board.receiveShadow = true;
    storeGroup.add(board);

    // Define three e-commerce bags
    const productBags = [
      { id: 'chikmagalur', x: -0.48, color: 0xC85C43 },
      { id: 'yirgacheffe', x: 0.0, color: 0x3F2E25 },
      { id: 'honey_sun_dried', x: 0.48, color: 0xDFB15B }
    ];

    productBags.forEach(bagObj => {
      const bag = new THREE.Group();
      bag.position.set(bagObj.x, 0.28, 0);
      
      const bagMat = new THREE.MeshStandardMaterial({
        color: bagObj.color,
        roughness: 0.65,
        bumpMap: this.materials.limewash.bumpMap,
        bumpScale: 0.008
      });
      
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.45, 0.16), bagMat);
      body.castShadow = true;
      bag.add(body);
      
      const label = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.17), this.materials.limewash);
      label.position.z = 0.005;
      bag.add(label);
      
      storeGroup.add(bag);
      this.storeBags[bagObj.id] = bag;
    });

    this.scene.add(storeGroup);
  }

  // 8. COFFEE MUG & CRANBERRY GLASS (PHASE 0 LOADER & MENU TARGETS)
  buildCeramicCoffeeMug() {
    const points = [];
    for (let i = 0; i < 20; i++) {
      const x = Math.sin(i * 0.12) * 0.35 + 0.15;
      const y = (i - 10) * 0.08;
      points.push(new THREE.Vector2(x, y));
    }
    const mugGeo = new THREE.LatheGeometry(points, 32);
    const mugMat = new THREE.MeshStandardMaterial({
      color: 0xF2ECE1,
      roughness: 0.45,
      bumpMap: this.materials.limewash.bumpMap,
      bumpScale: 0.005
    });
    
    this.rotatingMug = new THREE.Mesh(mugGeo, mugMat);
    this.rotatingMug.castShadow = true;
    this.rotatingMug.receiveShadow = true;
    this.rotatingMug.position.set(0, 0.8, -1.8);
    this.scene.add(this.rotatingMug);
    
    // Volumetric steam wisp
    const loadSteamGeo = new THREE.CylinderGeometry(0.04, 0.28, 1.4, 16, 8, true);
    const loadSteamMat = new THREE.ShaderMaterial({
      vertexShader: SteamShader.vertexShader,
      fragmentShader: SteamShader.fragmentShader,
      uniforms: this.steamUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this.loaderSteamNode = new THREE.Mesh(loadSteamGeo, loadSteamMat);
    this.loaderSteamNode.position.set(0, 1.8, -1.8);
    this.scene.add(this.loaderSteamNode);

    // Speckled Marshmallow dome cap (torching highlights)
    const marshGeo = new THREE.SphereGeometry(0.38, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const marshMat = new THREE.ShaderMaterial({
      vertexShader: ToastingShader.vertexShader,
      fragmentShader: ToastingShader.fragmentShader,
      uniforms: this.toastUniforms
    });
    this.marshmallowCap = new THREE.Mesh(marshGeo, marshMat);
    this.marshmallowCap.position.set(0, 0.65, -1.8);
    this.marshmallowCap.scale.set(1.0, 0.4, 1.0);
    this.marshmallowCap.visible = false;
    this.scene.add(this.marshmallowCap);

    // SIGNATURE STAR GLASS (Cranberry Coffee carbonated bubbles)
    const starGroup = new THREE.Group();
    starGroup.position.set(0.0, 0.72, -1.6); // layered coordinates
    
    // transparent crystal physical glass beaker
    const glassBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.48, 24, 1, true), 
      this.materials.glass // reuse PHYSICAL high transmission glass case
    );
    glassBody.castShadow = true;
    starGroup.add(glassBody);
    
    // Carbonation bubble fluid cylinder
    const bubblesMat = new THREE.ShaderMaterial({
      vertexShader: CarbonationShader.vertexShader,
      fragmentShader: CarbonationShader.fragmentShader,
      uniforms: this.carbonationUniforms,
      transparent: true
    });
    this.cranberryCoffeeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.44, 24), bubblesMat);
    this.cranberryCoffeeMesh.position.y = -0.01;
    starGroup.add(this.cranberryCoffeeMesh);
    
    starGroup.visible = false; // toggled on star menu hovers
    this.scene.add(starGroup);
    this.cranberryGlassGroup = starGroup;
  }

  // 9. HIGH-FIDELITY ARECA PLANTERS & WIND-SWAY SYSTEMS
  buildFoliagePlants() {
    this.arecaPalmsGroup = new THREE.Group();
    this.arecaPalmsGroup.position.set(-2.8, -1.45, -4.5);
    
    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.55, 1.2, 16), this.materials.terracotta);
    planter.castShadow = true;
    planter.receiveShadow = true;
    this.arecaPalmsGroup.add(planter);
    
    const leafCanvas = document.createElement('canvas');
    leafCanvas.width = 128;
    leafCanvas.height = 512;
    const lCtx = leafCanvas.getContext('2d');
    
    // draw procedural organic areca palm leaves frond textures
    lCtx.fillStyle = '#54624D';
    lCtx.fillRect(0, 0, 128, 512);
    
    // draw yellow/olive midrib highlight
    lCtx.strokeStyle = '#dfb15b';
    lCtx.lineWidth = 4.0;
    lCtx.beginPath();
    lCtx.moveTo(64, 0);
    lCtx.lineTo(64, 512);
    lCtx.stroke();
    
    const leafTexture = new THREE.CanvasTexture(leafCanvas);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x54624D,
      map: leafTexture,
      roughness: 0.65,
      side: THREE.DoubleSide
    });
    
    const frondGeo = new THREE.PlaneGeometry(0.25, 1.8, 1, 8);
    const frondCount = 12;
    for (let f = 0; f < frondCount; f++) {
      const frond = new THREE.Mesh(frondGeo, leafMat);
      const angle = (f / frondCount) * Math.PI * 2;
      frond.position.set(0, 0.8, 0);
      frond.rotation.y = angle;
      frond.rotation.z = 0.5 + Math.random() * 0.4;
      frond.rotation.x = Math.random() * 0.15;
      frond.scale.set(1, 1 + Math.random()*0.5, 1);
      this.arecaPalmsGroup.add(frond);
    }
    
    this.scene.add(this.arecaPalmsGroup);
  }

  // Create procedural soft circular glow texture for atmospheric particles
  createParticleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255, 235, 180, 1)');
    grad.addColorStop(1, 'rgba(255, 235, 180, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);
    return new THREE.CanvasTexture(canvas);
  }

  // Spawns 250 warm gold points floating and swaying organically in 3D space
  buildAtmosphericParticles() {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);
    const speeds = new Float32Array(this.particleCount);
    const sways = new Float32Array(this.particleCount);
    
    for (let i = 0; i < this.particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12; // X
      positions[i * 3 + 1] = Math.random() * 5;      // Y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 4.5; // Z centered around courtyard
      
      speeds[i] = 0.0015 + Math.random() * 0.0025;
      sways[i] = Math.random() * 6.28;
    }
    
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const mat = new THREE.PointsMaterial({
      color: 0xdfb15b,
      size: 0.08,
      map: this.createParticleTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.72
    });
    
    this.particleSystem = new THREE.Points(geo, mat);
    this.scene.add(this.particleSystem);
    
    this.particleSpeeds = speeds;
    this.particleSways = sways;
  }

  // Set target atmosphere background color and fog parameters dynamically
  updateAtmosphereColor(colorHex, fogDensity = 0.012) {
    this.targetBgColor.set(colorHex);
    this.targetFogDensity = fogDensity;
  }

  // Unified Central Tick Updater called synchronous on every requestAnimationFrame frame
  render() {
    if (!this.renderer || !this.scene || !this.camera) return;
    
    const elapsed = this.clock.getElapsedTime();
    
    // Smoothly interpolate background color and fog density
    if (this.scene && this.scene.background) {
      this.scene.background.lerp(this.targetBgColor, 0.035);
      if (this.scene.fog) {
        this.scene.fog.color.lerp(this.targetBgColor, 0.035);
        this.scene.fog.density += (this.targetFogDensity - this.scene.fog.density) * 0.035;
      }
    }

    // Continuously rotate sunlight slowly to drift shadows organically
    if (this.sunLight) {
      const orbitAngle = elapsed * 0.02; // slow organic time drift
      const baseRadius = Math.sqrt(this.sunBasePos.x * this.sunBasePos.x + this.sunBasePos.z * this.sunBasePos.z);
      
      const targetSunX = Math.cos(orbitAngle) * baseRadius;
      const targetSunZ = Math.sin(orbitAngle) * baseRadius;
      
      this.sunLight.position.x = targetSunX + this.mouse.x * 2.2;
      this.sunLight.position.z = targetSunZ + this.mouse.y * 2.2;
    }

    // Animate atmospheric golden particles
    if (this.particleSystem) {
      const positions = this.particleSystem.geometry.attributes.position.array;
      for (let i = 0; i < this.particleCount; i++) {
        // Rise
        positions[i * 3 + 1] += this.particleSpeeds[i];
        
        // Loop back once they rise past ceiling
        if (positions[i * 3 + 1] > 5) {
          positions[i * 3 + 1] = 0;
          positions[i * 3] = (Math.random() - 0.5) * 12;
        }
        
        // Sway gently using sine wave
        this.particleSways[i] += 0.01;
        positions[i * 3] += Math.sin(this.particleSways[i]) * 0.0015;
        positions[i * 3 + 2] += Math.cos(this.particleSways[i]) * 0.0015;
      }
      this.particleSystem.geometry.attributes.position.needsUpdate = true;
    }
    
    // 1. Advance custom material shader uniforms
    if (this.steamUniforms) this.steamUniforms.uTime.value = elapsed;
    if (this.waterUniforms) this.waterUniforms.uTime.value = elapsed;
    if (this.carbonationUniforms) this.carbonationUniforms.uTime.value = elapsed;
    
    // 2. Animate physics dripping coffee droplet gravity falls (Phase 2)
    if (this.dripParticles.length > 0) {
      this.dripParticles.forEach((drop, idx) => {
        drop.position.y -= 0.008;
        
        // Loop boundary reset once drop falls into Decanter decanter base
        if (drop.position.y < 0.2) {
          drop.position.y = 0.68; // reset peak
        }
      });
    }

    // Slowly rotate Phase 0 ceramic loading mug
    if (this.rotatingMug) {
      this.rotatingMug.rotation.y = elapsed * 0.65;
    }

    // Slowly rotate Phase 2 Coffee bag
    if (this.rotatingBagPhase2) {
      this.rotatingBagPhase2.rotation.y = elapsed * 0.45;
    }

    // Rotate Phase 5 horizontal timeline icons
    if (this.timelineIcons.length > 0) {
      this.timelineIcons.forEach((icon, index) => {
        icon.position.y = Math.sin(elapsed * 1.2 + index * 1.5) * 0.08;
        icon.rotation.y = Math.cos(elapsed * 0.6 + index) * 0.18;
      });
    }

    // Pulse 3D Map pin rings coordinate dimensions
    if (this.mapPins.length > 0) {
      this.mapPins.forEach(pin => {
        const pulse = 1.0 + Math.abs(Math.sin(elapsed * 2.8 + pin.name.charCodeAt(0))) * 0.8;
        pin.ring.scale.set(pulse, 1, pulse);
        pin.ring.material.opacity = mix(0.8, 0.0, (pulse - 1.0) / 0.8);
      });
    }
    
    // Gently sway Areca Palms simulating courtyard breezes
    if (this.arecaPalmsGroup) {
      this.arecaPalmsGroup.children.forEach((frond, idx) => {
        if (idx > 0) {
          frond.rotation.z = Math.sin(elapsed * 0.85 + idx) * 0.032;
          frond.rotation.x = Math.cos(elapsed * 0.62 + idx) * 0.018;
        }
      });
    }

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  resize() {
    if (!this.camera || !this.renderer) return;
    
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    if (this.composer) {
      this.composer.setSize(window.innerWidth, window.innerHeight);
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));
  }
}

// Math mix helper
function mix(a, b, t) {
  return a * (1 - t) + b * t;
}

export const GraphicsEngine = new PremiumGraphicsEngine();
