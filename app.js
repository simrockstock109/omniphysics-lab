/**
 * OmniPhysics Lab — Application Controller, Interactive Tools & Multi-Layer Renderer
 */

const isNativeApp = Boolean(typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.());
const isCoarsePointerDevice = () => Boolean(
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches
);

const TOOL_DESCRIPTIONS = {
  grab: 'Grab & Fling — Left-click & drag any particle, cloth, or structure; Right-click for instant shockwave.',
  shockwave: 'Shockwave — Detonate high-pressure acoustic blast wave that shatters brittle bonds & launches matter.',
  heat_laser: 'Heat Laser — Focus 2500°C thermal energy beam (melts ice, boils water, expands balloons, ignites fuel).',
  cryo_beam: 'Cryo Freeze — Rapidly cool matter to -180°C (freezes water to ice, condenses steam, shrinks gas balloons).',
  vortex_gun: 'Vortex Swirl — Generate local aerodynamic tornado torque around cursor.',
  cutter: 'Bond Cutter — Swipe across springs, ropes, cloth, or pressurized balloons to slice structural bonds.',
  eraser: 'Eraser — Swipe to remove particles, walls, black holes, magnets, or wormholes inside brush radius.',
  water: 'SPH Liquid Water — Cohesive fluid with buoyancy; freezes <0°C and boils >100°C into steam.',
  lava: 'Magma / Lava — 1250°C viscous fluid; ignites flammables and quenches with water into solid basalt stone + steam!',
  ice: 'Crystalline Ice Block — Floats on water due to lower density; melts into SPH water when heated.',
  steam: 'Steam Gas — Hot buoyant gas; rises convectively and condenses back into liquid water droplets when cooled.',
  oil: 'Flammable Oil — Floats on top of water; ignites at 170°C into sustained exothermic fire.',
  sand: 'Granular Sand — High-friction granular particles that form natural sand piles.',
  soft_jelly: 'Soft Jelly Cube — Elastic spring-mass soft body that bounces, deforms, and tears under high shear.',
  gas_balloon: 'PV=nRT Gas Balloon — Closed membrane filled with ideal gas: expands when heated and bursts if over-pressurized!',
  cloth: 'Tearable Cloth — Verlet woven fabric sheet that billows in wind and tears under tensile load.',
  rope: 'Suspension Rope — Click & drag to string a high-strength conductive steel suspension cable.',
  wood_box: 'Wood Crate — Buoyant, flammable structural box that floats on water and burns at 240°C.',
  steel_girder: 'Steel Wall — Pinned conductive metallic barrier (conducts heat & electricity, dissolves in acid).',
  boulder: 'Heavy Boulder — Dense stone block with high momentum.',
  glass_pane: 'Brittle Glass — Transparent rigid lattice that shatters under shockwaves or thermal stress.',
  plasma_pos: '+Plasma Ion — Positively charged superheated ion stream (curls in magnetic fields via Lorentz force).',
  plasma_neg: '-Electron Beam — Negatively charged plasma stream (produces lightning arcs to conductors).',
  gunpowder: 'Explosive C4 — High-explosive block that detonates violently when heated or hit by a shockwave.',
  acid: 'Corrosive Acid — Reactive liquid that exothermically dissolves metal, stone, and organic matter.',
  uranium: 'Uranium-235 — Fissile heavy element; emits neutrons and triggers a nuclear chain reaction at critical mass!',
  black_hole: 'Black Hole Singularity — 1/r² gravitational attractor causing accretion heating & tidal spaghettification.',
  magnet_beacon: 'Magnet Dipole — Local magnetic field source that curls plasma and attracts steel.',
  wormhole: 'Wormhole Pair — Click once to place Entry portal, click again to place linked Exit portal.'
};

const TOUCH_TOOL_DESCRIPTIONS = {
  grab: 'Grab & Fling — Drag to grab & fling; Two-finger tap for instant radial shockwave.',
  shockwave: 'Shockwave — Tap to detonate a high-pressure blast wave that shatters brittle bonds & launches matter.',
  vortex_gun: 'Vortex Swirl — Drag to generate local aerodynamic tornado torque around your finger.',
  rope: 'Suspension Rope — Touch & drag to string a high-strength conductive steel suspension cable.',
  wormhole: 'Wormhole Pair — Tap once to place Entry portal, tap again to place linked Exit portal.'
};

function getToolDescription(toolKey) {
  if (isCoarsePointerDevice() && TOUCH_TOOL_DESCRIPTIONS[toolKey]) {
    return TOUCH_TOOL_DESCRIPTIONS[toolKey];
  }
  return TOOL_DESCRIPTIONS[toolKey] || toolKey;
}

class OmniPhysicsApp {
  constructor() {
    this.canvas = document.getElementById('sim-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.energyCanvas = document.getElementById('energy-chart');
    this.energyCtx = this.energyCanvas.getContext('2d');

    this.dpr = 1;
    this.viewWidth = 800;
    this.viewHeight = 600;
    this.resizeCanvas();
    this.world = new PhysicsWorld(this.viewWidth, this.viewHeight, (msg, col) => this.pushToast(msg, col));

    this.paused = false;
    this.activeTool = 'grab';
    this.brushRadius = 28;
    this.brushPower = 5;
    this.tiltGravityActive = false;
    this.deferredInstallPrompt = null;

    this.mouse = { x: 0, y: 0, px: 0, py: 0, down: false, rightDown: false, visible: false };
    this.grabbedParticles = [];
    this.ropeDragStart = null;
    this.pendingWormhole = null;

    this.overlays = {
      thermal: false,
      velocity: false,
      stress: true,
      fields: true,
      glow: true,
      trails: false
    };

    this.energyHistory = [];
    this.maxHistory = 120;
    this.lastTime = performance.now();
    this.fps = 60;
    this.frameCount = 0;
    this.lowFpsDurationMs = 0;
    this.highFpsDurationMs = 0;
    this.perfSafeguardActive = false;

    this.bindUI();
    this.bindCanvasEvents();
    this.bindTiltAndShare();
    this.updateToolHint();

    if (window.matchMedia) {
      const mq = window.matchMedia('(pointer: coarse)');
      mq.addEventListener?.('change', () => {
        this.updateToolHint();
        this.resizeCanvas();
      });
    }

    // Load default scenario
    SCENARIOS.kitchen_sink(this.world);
    this.syncSlidersFromWorld();

    window.addEventListener('resize', () => this.resizeCanvas());
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this.resizeCanvas());
      this._ro.observe(this.canvas.parentElement);
    }
    requestAnimationFrame((t) => this.loop(t));
  }

  updateToolHint() {
    const hintBox = document.getElementById('hud-tool-hint');
    if (!hintBox) return;
    hintBox.innerHTML = `<strong>Tool:</strong> ${getToolDescription(this.activeTool)}`;
  }

  resizeCanvas() {
    const stage = this.canvas.parentElement;
    const rect = stage.getBoundingClientRect();
    const nextViewW = Math.max(300, Math.floor(rect.width));
    const nextViewH = Math.max(240, Math.floor(rect.height));
    const maxDpr = isCoarsePointerDevice() ? 1.5 : 2;
    const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const targetW = Math.floor(nextViewW * nextDpr);
    const targetH = Math.floor(nextViewH * nextDpr);
    if (this.canvas.width === targetW && this.canvas.height === targetH) return;
    this.viewWidth = nextViewW;
    this.viewHeight = nextViewH;
    this.dpr = nextDpr;
    this.canvas.width = targetW;
    this.canvas.height = targetH;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.world) {
      this.world.width = this.viewWidth;
      this.world.height = this.viewHeight;
    }
  }
  pushToast(text, color = '#fb923c') {
    const feed = document.getElementById('event-feed');
    if (!feed) return;
    const div = document.createElement('div');
    div.className = 'event-toast';
    div.style.borderLeftColor = color;
    div.textContent = text;
    feed.appendChild(div);
    while (feed.children.length > 5) {
      feed.removeChild(feed.firstChild);
    }
    setTimeout(() => {
      if (div.parentElement) div.remove();
    }, 3500);
  }

  bindUI() {
    const leftPanel = document.querySelector('.left-panel');
    const rightPanel = document.querySelector('.right-panel');
    const backdrop = document.getElementById('mobile-backdrop');
    const closeDrawers = () => {
      if (leftPanel) leftPanel.classList.remove('open');
      if (rightPanel) rightPanel.classList.remove('open');
      if (backdrop) backdrop.classList.remove('open');
    };
    const btnToggleTools = document.getElementById('btn-toggle-tools');
    if (btnToggleTools) {
      btnToggleTools.addEventListener('click', () => {
        const opening = !leftPanel.classList.contains('open');
        closeDrawers();
        if (opening) {
          leftPanel.classList.add('open');
          backdrop.classList.add('open');
        }
      });
    }
    const btnToggleLaws = document.getElementById('btn-toggle-laws');
    if (btnToggleLaws) {
      btnToggleLaws.addEventListener('click', () => {
        const opening = !rightPanel.classList.contains('open');
        closeDrawers();
        if (opening) {
          rightPanel.classList.add('open');
          backdrop.classList.add('open');
        }
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', closeDrawers);
    }
    document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
      btn.addEventListener('click', closeDrawers);
    });

    const toolBtns = document.querySelectorAll('.tool-btn');
    const hintBox = document.getElementById('hud-tool-hint');
    toolBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        toolBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeTool = btn.dataset.tool;
        this.pendingWormhole = null;
        this.updateToolHint();
        if (window.innerWidth <= 960) closeDrawers();
      });
    });

    const sBrushSize = document.getElementById('slider-brush-size');
    const vBrushSize = document.getElementById('val-brush-size');
    sBrushSize.addEventListener('input', () => {
      this.brushRadius = parseFloat(sBrushSize.value);
      vBrushSize.textContent = this.brushRadius;
    });

    const sBrushPower = document.getElementById('slider-brush-power');
    const vBrushPower = document.getElementById('val-brush-power');
    sBrushPower.addEventListener('input', () => {
      this.brushPower = parseInt(sBrushPower.value, 10);
      vBrushPower.textContent = this.brushPower;
    });

    const resetPerfSafeguard = () => {
      this.perfSafeguardActive = false;
      this.lowFpsDurationMs = 0;
      this.highFpsDurationMs = 0;
      this.world.dynamicParticleCap = null;
    };

    const loadScenarioKey = (key) => {
      if (SCENARIOS[key]) {
        if (this.tiltGravityActive && this.toggleTiltGravity) this.toggleTiltGravity(false);
        resetPerfSafeguard();
        SCENARIOS[key](this.world);
        this.syncSlidersFromWorld();
      }
    };

    document.getElementById('btn-load-scenario').addEventListener('click', () => {
      loadScenarioKey(document.getElementById('scenario-select').value);
    });

    document.getElementById('scenario-select').addEventListener('change', (e) => {
      loadScenarioKey(e.target.value);
    });

    document.getElementById('btn-clear').addEventListener('click', () => {
      resetPerfSafeguard();
      this.world.clear();
      this.pushToast('World Cleared', '#94a3b8');
    });

    const btnPlayPause = document.getElementById('btn-play-pause');
    btnPlayPause.addEventListener('click', () => {
      this.paused = !this.paused;
      btnPlayPause.textContent = this.paused ? '▶ Resume' : '⏸ Pause';
    });

    document.getElementById('btn-step').addEventListener('click', () => {
      this.paused = true;
      btnPlayPause.textContent = '▶ Resume';
      this.world.step();
    });

    document.getElementById('btn-chaos-burst').addEventListener('click', () => {
      this.triggerAnomalyBurst();
    });

    const bindChk = (id, key) => {
      const el = document.getElementById(id);
      el.addEventListener('change', () => { this.overlays[key] = el.checked; });
    };
    bindChk('chk-thermal', 'thermal');
    bindChk('chk-velocity', 'velocity');
    bindChk('chk-stress', 'stress');
    bindChk('chk-fields', 'fields');
    bindChk('chk-glow', 'glow');
    bindChk('chk-trails', 'trails');

    const bindParam = (sliderId, valId, paramKey) => {
      const s = document.getElementById(sliderId);
      const v = document.getElementById(valId);
      s.addEventListener('input', () => {
        const num = parseFloat(s.value);
        this.world.params[paramKey] = num;
        v.textContent = num;
      });
    };
    bindParam('slider-grav-y', 'val-grav-y', 'gravityY');
    bindParam('slider-grav-x', 'val-grav-x', 'gravityX');
    bindParam('slider-mag-b', 'val-mag-b', 'magneticBz');
    bindParam('slider-coulomb', 'val-coulomb', 'coulombKe');
    bindParam('slider-heat-rate', 'val-heat-rate', 'heatRate');
    bindParam('slider-ambient-temp', 'val-ambient-temp', 'ambientTemp');
    bindParam('slider-sph', 'val-sph', 'sphMultiplier');
    bindParam('slider-wind', 'val-wind', 'windForce');
    bindParam('slider-timescale', 'val-timescale', 'timeScale');

    const selBoundary = document.getElementById('select-boundary');
    selBoundary.addEventListener('change', () => {
      this.world.params.boundaryMode = selBoundary.value;
    });

    const btnResetLaws = document.getElementById('btn-reset-laws');
    if (btnResetLaws) {
      btnResetLaws.addEventListener('click', () => {
        if (this.tiltGravityActive && this.toggleTiltGravity) this.toggleTiltGravity(false);
        this.world.resetParams();
        this.syncSlidersFromWorld();
        this.pushToast('↺ Physics Laws Reset to Earth Defaults', '#38bdf8');
      });
    }
  }

  bindTiltAndShare() {
    const btnTilt = document.getElementById('btn-tilt-gravity');
    this._onDeviceOrientation = (e) => {
      if (!this.tiltGravityActive || (e.beta === null && e.gamma === null)) return;
      const beta = Math.max(-90, Math.min(90, e.beta || 0));
      const gamma = Math.max(-90, Math.min(90, e.gamma || 0));
      const angle = (screen.orientation && typeof screen.orientation.angle === 'number')
        ? screen.orientation.angle
        : (typeof window.orientation === 'number' ? window.orientation : 0);

      let gx = (gamma / 45) * 12, gy = (beta / 45) * 12;
      if (angle === 90) { gx = (beta / 45) * 12; gy = (-gamma / 45) * 12; }
      else if (angle === -90 || angle === 270) { gx = (-beta / 45) * 12; gy = (gamma / 45) * 12; }
      else if (angle === 180) { gx = -gx; gy = -gy; }

      gx = Math.round(Math.max(-15, Math.min(15, gx)) * 2) / 2;
      gy = Math.round(Math.max(-15, Math.min(25, gy)) * 2) / 2;
      this.world.params.gravityX = gx;
      this.world.params.gravityY = gy;
      const sx = document.getElementById('slider-grav-x'), vx = document.getElementById('val-grav-x');
      const sy = document.getElementById('slider-grav-y'), vy = document.getElementById('val-grav-y');
      if (sx && vx) { sx.value = gx; vx.textContent = gx; }
      if (sy && vy) { sy.value = gy; vy.textContent = gy; }
    };

    this.toggleTiltGravity = async (forceState) => {
      const next = forceState !== undefined ? forceState : !this.tiltGravityActive;
      if (next) {
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try {
            if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') {
              this.pushToast('Tilt sensor permission was denied', '#f87171');
              return;
            }
          } catch (_) {
            this.pushToast('Tilt sensor requires HTTPS on iOS', '#f87171');
            return;
          }
        }
        window.addEventListener('deviceorientation', this._onDeviceOrientation);
        this.tiltGravityActive = true;
        if (btnTilt) btnTilt.classList.add('active-toggle');
        this.pushToast('📱 Tilt Gravity ON — Tilt device to slosh matter!', '#4ade80');
      } else {
        window.removeEventListener('deviceorientation', this._onDeviceOrientation);
        this.tiltGravityActive = false;
        if (btnTilt) btnTilt.classList.remove('active-toggle');
        this.world.params.gravityX = 0;
        this.world.params.gravityY = 9.8;
        this.syncSlidersFromWorld();
      }
    };
    if (btnTilt) btnTilt.addEventListener('click', () => this.toggleTiltGravity());

    const modal = document.getElementById('share-modal');
    const btnShare = document.getElementById('btn-share-app');
    const btnClose = document.getElementById('btn-close-share');
    const btnInstall = document.getElementById('btn-install-pwa');
    const btnNativeShare = document.getElementById('btn-native-share');
    const btnCopy = document.getElementById('btn-copy-link');
    const qrCanvas = document.getElementById('qr-canvas');
    const qrCaption = document.getElementById('qr-caption');
    const installSteps = document.getElementById('browser-install-steps');

    if (isNativeApp) {
      if (installSteps) installSteps.hidden = true;
      if (btnInstall) btnInstall.hidden = true;
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      if (isNativeApp) return;
      e.preventDefault();
      this.deferredInstallPrompt = e;
      if (btnInstall) btnInstall.hidden = false;
    });

    if (btnShare) {
      btnShare.addEventListener('click', () => {
        if (!modal) return;
        modal.hidden = false;
        const url = window.location.href;
        if (qrCanvas && typeof window.renderQRCode === 'function') {
          const isWeb = url.startsWith('http://') || url.startsWith('https://');
          const ok = window.renderQRCode(qrCanvas, isWeb ? url : 'https://github.com');
          if (qrCaption) {
            qrCaption.textContent = isWeb && ok
              ? 'Point any phone or iPad camera here to open!'
              : 'Once hosted on GitHub Pages, scan here to open!';
          }
        }
      });
    }
    if (btnClose) btnClose.addEventListener('click', () => { modal.hidden = true; });
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) modal.hidden = true; });

    if (btnInstall) {
      btnInstall.addEventListener('click', async () => {
        if (!this.deferredInstallPrompt) return;
        this.deferredInstallPrompt.prompt();
        await this.deferredInstallPrompt.userChoice;
        this.deferredInstallPrompt = null;
        btnInstall.hidden = true;
      });
    }
    const copyCurrentUrl = async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        this.pushToast('🔗 Link copied to clipboard!', '#4ade80');
      } catch (_) {
        this.pushToast('Copy URL from your browser address bar', '#fb923c');
      }
    };
    if (btnNativeShare) {
      btnNativeShare.addEventListener('click', async () => {
        if (navigator.share) {
          try { await navigator.share({ title: 'OmniPhysics Lab', text: 'Try OmniPhysics Lab — interactive physics sandbox!', url: window.location.href }); } catch (_) {}
        } else {
          await copyCurrentUrl();
        }
      });
    }
    if (btnCopy) btnCopy.addEventListener('click', copyCurrentUrl);
  }

  syncSlidersFromWorld() {
    const p = this.world.params;
    const setSlider = (sId, vId, val) => {
      const s = document.getElementById(sId);
      const v = document.getElementById(vId);
      if (s && v) { s.value = val; v.textContent = val; }
    };
    setSlider('slider-grav-y', 'val-grav-y', p.gravityY);
    setSlider('slider-grav-x', 'val-grav-x', p.gravityX);
    setSlider('slider-mag-b', 'val-mag-b', p.magneticBz);
    setSlider('slider-coulomb', 'val-coulomb', p.coulombKe);
    setSlider('slider-heat-rate', 'val-heat-rate', p.heatRate);
    setSlider('slider-ambient-temp', 'val-ambient-temp', p.ambientTemp);
    setSlider('slider-sph', 'val-sph', p.sphMultiplier);
    setSlider('slider-wind', 'val-wind', p.windForce);
    setSlider('slider-timescale', 'val-timescale', p.timeScale);
    document.getElementById('select-boundary').value = p.boundaryMode;
  }
  triggerAnomalyBurst() {
    const W = this.world.width;
    const H = this.world.height;
    const rx = W * (0.2 + Math.random() * 0.6);
    const ry = H * (0.2 + Math.random() * 0.45);
    const roll = Math.floor(Math.random() * 4);
    if (roll === 0) {
      this.world.spawnGasBalloon(rx, ry, 30, 16, 1.45);
      this.world.spawnFluidBlob(rx, ry - 55, 25, 'LAVA', 11);
      this.pushToast('⚡ Anomaly: Magma Bomb & Gas Balloon Spawned!', '#fb923c');
    } else if (roll === 1) {
      this.world.triggerShockwave(rx, ry, 180, 22, 350);
      this.pushToast('⚡ Anomaly: Thermobaric Shockwave Detonated!', '#f43f5e');
    } else if (roll === 2) {
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2;
        this.world.addParticle(rx + Math.cos(ang) * 20, ry + Math.sin(ang) * 20,
          i % 2 === 0 ? 'PLASMA_POS' : 'PLASMA_NEG',
          { vx: Math.cos(ang) * 5, vy: Math.sin(ang) * 5 });
      }
      this.pushToast('⚡ Anomaly: Charged Plasma Ring Injected!', '#c084fc');
    } else {
      this.world.spawnLatticeBlock(rx, ry, 4, 4, 11, 'ICE', { temp: -80 });
      this.world.spawnFluidBlob(rx + 40, ry, 30, 'ACID', 11);
      this.pushToast('⚡ Anomaly: Cryo Ice Block & Corrosive Acid Burst!', '#4ade80');
    }
  }

  bindCanvasEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (this.viewWidth / Math.max(1, rect.width)),
        y: (e.clientY - rect.top) * (this.viewHeight / Math.max(1, rect.height))
      };
    };

    this.activePointerId = null;
    this.lastStampPos = null;
    this.touchPointers = new Map();
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const pos = getPos(e);

      // Self-heal any stale pointer lock if no button/touch is currently active
      if (!this.mouse.down && !this.mouse.rightDown) {
        this.activePointerId = null;
        if (e.pointerType !== 'mouse') this.touchPointers.clear();
      }

      if (e.pointerType !== 'mouse') {
        this.touchPointers.set(e.pointerId, pos);
        // Two-finger tap triggers instant radial shockwave at the touch centroid!
        if (this.touchPointers.size === 2) {
          const pts = Array.from(this.touchPointers.values());
          const cx = (pts[0].x + pts[1].x) * 0.5;
          const cy = (pts[0].y + pts[1].y) * 0.5;
          this.mouse.down = false;
          this.grabbedParticles = [];
          this.ropeDragStart = null;
          this.world.triggerShockwave(cx, cy, this.brushRadius * 4.5, 18, 220);
          this.pushToast('💥 Two-Finger Shockwave!', '#fb923c');
          return;
        }
      }

      if (this.activePointerId !== null && this.activePointerId !== e.pointerId) return;
      this.activePointerId = e.pointerId;
      if (this.canvas.setPointerCapture) {
        try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }

      this.mouse.x = pos.x;
      this.mouse.y = pos.y;
      this.mouse.px = pos.x;
      this.mouse.py = pos.y;
      this.mouse.visible = true;

      if (e.button === 2) {
        this.mouse.rightDown = true;
        this.world.triggerShockwave(pos.x, pos.y, this.brushRadius * 4.5, 18, 220);
        return;
      }

      this.mouse.down = true;
      this.lastStampPos = { x: pos.x, y: pos.y };
      this.handleToolClick(pos.x, pos.y);
    });

    window.addEventListener('pointermove', (e) => {
      const pos = getPos(e);
      if (e.pointerType !== 'mouse' && this.touchPointers.has(e.pointerId)) {
        this.touchPointers.set(e.pointerId, pos);
      }
      if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
      if (e.pointerType === 'mouse') this.mouse.visible = true;
      this.mouse.px = this.mouse.x;
      this.mouse.py = this.mouse.y;
      this.mouse.x = pos.x;
      this.mouse.y = pos.y;
    });

    this.canvas.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && !this.mouse.down) {
        this.mouse.visible = false;
      }
    });

    const endPointer = (e) => {
      this.touchPointers.delete(e.pointerId);
      if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
      this.activePointerId = null;
      if (e.pointerType !== 'mouse') {
        this.mouse.visible = false;
      }
      if (this.activeTool === 'rope' && this.ropeDragStart) {
        const dist = Math.hypot(this.mouse.x - this.ropeDragStart.x, this.mouse.y - this.ropeDragStart.y);
        if (dist > 15) {
          const segs = Math.max(4, Math.min(35, Math.floor(dist / 12)));
          this.world.spawnRope(this.ropeDragStart.x, this.ropeDragStart.y, this.mouse.x, this.mouse.y, segs, 'STEEL', true, true);
        }
        this.ropeDragStart = null;
      }
      this.mouse.down = false;
      this.mouse.rightDown = false;
      this.lastStampPos = null;
      this.grabbedParticles = [];
    };

    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
    this.canvas.addEventListener('lostpointercapture', endPointer);
  }

  handleToolClick(x, y) {
    const t = this.activeTool;
    const W = this.world;

    if (t === 'grab') {
      this.grabbedParticles = [];
      const r2 = (this.brushRadius * 1.4) ** 2;
      for (let p of W.particles) {
        const d2 = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (d2 <= r2) {
          this.grabbedParticles.push({ p, ox: p.x - x, oy: p.y - y });
        }
      }
    } else if (t === 'shockwave') {
      W.triggerShockwave(x, y, this.brushRadius * 4.8, 20, 260);
    } else if (t === 'ice') {
      W.spawnLatticeBlock(x, y, 4, 4, 11, 'ICE', { stiffness: 0.85, maxStrain: 1.75 });
    } else if (t === 'soft_jelly') {
      W.spawnLatticeBlock(x, y, 4, 4, 11, 'JELLY', { stiffness: 0.52, maxStrain: 2.35 });
    } else if (t === 'gas_balloon') {
      W.spawnGasBalloon(x, y, Math.max(22, this.brushRadius), 16, 1.35);
    } else if (t === 'cloth') {
      W.spawnCloth(x, y, 9, 6, 12, true);
    } else if (t === 'rope') {
      this.ropeDragStart = { x, y };
    } else if (t === 'wood_box') {
      W.spawnLatticeBlock(x, y, 4, 4, 11, 'WOOD', { stiffness: 0.88, maxStrain: 1.9 });
    } else if (t === 'boulder') {
      W.spawnLatticeBlock(x, y, 4, 4, 11, 'STONE', { stiffness: 0.94, maxStrain: 1.85, rigidGroup: true });
    } else if (t === 'glass_pane') {
      W.spawnLatticeBlock(x, y, 6, 2, 11, 'GLASS', { stiffness: 0.92, maxStrain: 1.32 });
    } else if (t === 'gunpowder') {
      W.spawnLatticeBlock(x, y, 3, 3, 11, 'C4', { stiffness: 0.78, maxStrain: 1.7 });
    } else if (t === 'uranium') {
      W.spawnLatticeBlock(x, y, 4, 4, 12, 'URANIUM', { stiffness: 0.75, maxStrain: 2.0 });
      const ang = Math.random() * Math.PI * 2;
      W.addParticle(x + Math.cos(ang) * 10, y + Math.sin(ang) * 10, 'NEUTRON', {
        vx: -Math.cos(ang) * 3.8,
        vy: -Math.sin(ang) * 3.8
      });
    } else if (t === 'black_hole') {
      W.singularities.push({ x, y, type: 'black_hole', strength: 480, horizonRadius: 18 });
      this.pushToast('🕳 Gravitational Black Hole Singularity Spawned', '#c084fc');
    } else if (t === 'magnet_beacon') {
      const sign = W.singularities.filter(s => s.type === 'magnet').length % 2 === 0 ? 1 : -1;
      W.singularities.push({ x, y, type: 'magnet', strength: 85 * sign });
      this.pushToast('🧲 Magnetic Dipole Beacon Placed', '#38bdf8');
    } else if (t === 'wormhole') {
      if (!this.pendingWormhole) {
        this.pendingWormhole = { x, y };
        this.pushToast('🌀 Wormhole Entry Placed — Click again for Exit Portal', '#22d3ee');
      } else {
        W.wormholes.push({
          x1: this.pendingWormhole.x, y1: this.pendingWormhole.y,
          x2: x, y2: y,
          r: 28, color1: '#c084fc', color2: '#38bdf8'
        });
        this.pendingWormhole = null;
        this.pushToast('🌀 Linked Wormhole Portal Pair Activated!', '#c084fc');
      }
    }
  }
  applyContinuousTool() {
    if (!this.mouse.down) return;
    const x = this.mouse.x;
    const y = this.mouse.y;
    const r = this.brushRadius;
    const r2 = r * r;
    const t = this.activeTool;
    const W = this.world;

    if (t === 'grab') {
      for (let item of this.grabbedParticles) {
        const p = item.p;
        if (p.dead) continue;
        if (p.pinned) {
          p.x = x + item.ox;
          p.y = y + item.oy;
        } else {
          const tx = x + item.ox;
          const ty = y + item.oy;
          p.x += (tx - p.x) * 0.35;
          p.y += (ty - p.y) * 0.35;
          p.setVelocity((this.mouse.x - this.mouse.px) * 0.45, (this.mouse.y - this.mouse.py) * 0.45);
        }
      }
    } else if (t === 'heat_laser') {
      for (let p of W.particles) {
        const d2 = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (d2 < r2) {
          p.temp = Math.min(3200, p.temp + 28 * this.brushPower);
        }
      }
    } else if (t === 'cryo_beam') {
      for (let p of W.particles) {
        const d2 = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (d2 < r2) {
          p.temp = Math.max(-220, p.temp - 24 * this.brushPower);
        }
      }
    } else if (t === 'vortex_gun') {
      const vr2 = (r * 2.5) ** 2;
      for (let p of W.particles) {
        const dx = p.x - x;
        const dy = p.y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 < vr2 && d2 > 4) {
          const d = Math.sqrt(d2);
          const f = (1 - d / (r * 2.5)) * 0.35 * this.brushPower;
          p.addImpulse((-dy / d - (dx / d) * 0.3) * f, (dx / d - (dy / d) * 0.3) * f);
        }
      }
    } else if (t === 'cutter') {
      for (let s of W.springs) {
        const mx = (s.a.x + s.b.x) * 0.5;
        const my = (s.a.y + s.b.y) * 0.5;
        if ((mx - x) ** 2 + (my - y) ** 2 < (r * 0.75) ** 2) {
          s.dead = true;
        }
      }
    } else if (['water', 'lava', 'steam', 'oil', 'sand', 'acid', 'plasma_pos', 'plasma_neg'].includes(t)) {
      const matMap = {
        water: 'WATER', lava: 'LAVA', steam: 'STEAM', oil: 'OIL',
        sand: 'SAND', acid: 'ACID', plasma_pos: 'PLASMA_POS', plasma_neg: 'PLASMA_NEG'
      };
      const matKey = matMap[t];
      const count = this.perfSafeguardActive
        ? 1
        : Math.max(1, Math.floor(this.brushPower * 0.6));
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * r * 0.75;
        W.addParticle(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, matKey, {
          vx: (this.mouse.x - this.mouse.px) * 0.25 + (Math.random() - 0.5),
          vy: (this.mouse.y - this.mouse.py) * 0.25 + (Math.random() - 0.5)
        });
      }
    } else if (t === 'steel_girder') {
      // Paint pinned steel wall nodes if not overlapping too closely
      let tooClose = false;
      for (let p of W.particles) {
        if ((p.x - x) ** 2 + (p.y - y) ** 2 < 100) { tooClose = true; break; }
      }
      if (!tooClose) {
        W.addParticle(x, y, 'STEEL', { pinned: true, radius: 7 });
      }
    } else if (['ice', 'soft_jelly', 'gas_balloon', 'wood_box', 'boulder', 'glass_pane', 'gunpowder', 'uranium'].includes(t)) {
      // Allow dragging to stamp blocks smoothly every ~62px
      if (!this.lastStampPos || Math.hypot(x - this.lastStampPos.x, y - this.lastStampPos.y) >= 62) {
        this.lastStampPos = { x, y };
        this.handleToolClick(x, y);
      }
    } else if (t === 'eraser') {
      const er2 = (r * 1.15) ** 2;
      for (let p of W.particles) {
        if ((p.x - x) ** 2 + (p.y - y) ** 2 <= er2) p.dead = true;
      }
      for (let s of W.springs) {
        const mx = (s.a.x + s.b.x) * 0.5;
        const my = (s.a.y + s.b.y) * 0.5;
        if ((mx - x) ** 2 + (my - y) ** 2 <= er2) s.dead = true;
      }
      for (let i = W.singularities.length - 1; i >= 0; i--) {
        const sg = W.singularities[i];
        if ((sg.x - x) ** 2 + (sg.y - y) ** 2 <= Math.max(er2, 900)) {
          W.singularities.splice(i, 1);
        }
      }
      for (let i = W.wormholes.length - 1; i >= 0; i--) {
        const wh = W.wormholes[i];
        const hit1 = (wh.x1 - x) ** 2 + (wh.y1 - y) ** 2 <= Math.max(er2, 1100);
        const hit2 = (wh.x2 - x) ** 2 + (wh.y2 - y) ** 2 <= Math.max(er2, 1100);
        if (hit1 || hit2) W.wormholes.splice(i, 1);
      }
    }
  }

  tempToThermalColor(temp) {
    // Maps -150°C .. 1500°C to Deep Blue -> Cyan -> Green -> Yellow -> Red -> White
    const t = Math.max(0, Math.min(1, (temp + 120) / 1400));
    if (t < 0.2) {
      const k = t / 0.2;
      return `rgb(${Math.floor(20 * k)}, ${Math.floor(80 + 175 * k)}, 255)`;
    } else if (t < 0.45) {
      const k = (t - 0.2) / 0.25;
      return `rgb(${Math.floor(50 * k)}, 255, ${Math.floor(255 * (1 - k))})`;
    } else if (t < 0.75) {
      const k = (t - 0.45) / 0.3;
      return `rgb(255, ${Math.floor(255 * (1 - k * 0.75))}, 20)`;
    } else {
      const k = (t - 0.75) / 0.25;
      return `rgb(255, ${Math.floor(65 + 190 * k)}, ${Math.floor(20 + 235 * k)})`;
    }
  }
  render() {
    const ctx = this.ctx;
    const W = this.viewWidth;
    const H = this.viewHeight;
    const world = this.world;

    // 1. Background Clear / Motion Trails
    if (this.overlays.trails && !this.perfSafeguardActive) {
      ctx.fillStyle = 'rgba(7, 10, 18, 0.22)';
      ctx.fillRect(0, 0, W, H);
    } else if (this.overlays.trails && this.perfSafeguardActive) {
      ctx.fillStyle = 'rgba(7, 10, 18, 0.45)';
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.clearRect(0, 0, W, H);
    }

    // 2. Boundary Mode Visual Indicators
    if (world.params.boundaryMode === 'heated_floor') {
      const grad = ctx.createLinearGradient(0, H - 18, 0, H);
      grad.addColorStop(0, 'rgba(255, 68, 0, 0)');
      grad.addColorStop(1, 'rgba(255, 68, 0, 0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, H - 18, W, 18);
    } else if (world.params.boundaryMode === 'cryo_walls') {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, W - 8, H - 8);
    }

    // 3. Field Overlay (Magnetic Bz Grid, Gravity Vector & Singularity Field Rings)
    if (this.overlays.fields) {
      const Bz = world.params.magneticBz;
      if (Math.abs(Bz) > 0.05) {
        ctx.fillStyle = Bz > 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(192, 132, 252, 0.16)';
        ctx.font = '11px monospace';
        const step = 70;
        for (let gx = 45; gx < W; gx += step) {
          for (let gy = 45; gy < H; gy += step) {
            ctx.fillText(Bz > 0 ? '⊙' : '⊗', gx, gy);
          }
        }
      }
    }

    // 4. Wormhole Portals
    const timeSec = performance.now() * 0.003;
    for (let wh of world.wormholes) {
      // Link line
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wh.x1, wh.y1);
      ctx.lineTo(wh.x2, wh.y2);
      ctx.stroke();
      ctx.restore();

      const drawPortal = (px, py, col) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(timeSec);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, wh.r, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.rotate(-timeSec * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, wh.r * 0.6, 0, Math.PI * 1.3);
        ctx.stroke();
        ctx.restore();
      };
      drawPortal(wh.x1, wh.y1, wh.color1);
      drawPortal(wh.x2, wh.y2, wh.color2);
    }

    // 5. Singularities (Black Holes & Magnetic Dipoles)
    for (let sing of world.singularities) {
      if (sing.type === 'black_hole') {
        const grad = ctx.createRadialGradient(sing.x, sing.y, sing.horizonRadius * 0.5, sing.x, sing.y, 75);
        grad.addColorStop(0, '#000000');
        grad.addColorStop(0.3, 'rgba(168, 85, 247, 0.85)');
        grad.addColorStop(0.7, 'rgba(251, 146, 60, 0.25)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sing.x, sing.y, 75, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000000';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sing.x, sing.y, sing.horizonRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (sing.type === 'magnet') {
        ctx.strokeStyle = sing.strength > 0 ? '#38bdf8' : '#f43f5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sing.x, sing.y, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = sing.strength > 0 ? '#38bdf8' : '#f43f5e';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(sing.strength > 0 ? 'N' : 'S', sing.x - 4, sing.y + 4);
      }
    }

    // 6. Pressurized Gas Balloon Enclosures (Filled Semi-Transparent Gas Volume)
    for (let body of world.pressurizedBodies) {
      if (body.nodes.length < 3) continue;
      ctx.fillStyle = this.overlays.thermal
        ? 'rgba(251, 146, 60, 0.24)'
        : 'rgba(244, 63, 94, 0.18)';
      ctx.beginPath();
      ctx.moveTo(body.nodes[0].x, body.nodes[0].y);
      for (let i = 1; i < body.nodes.length; i++) {
        ctx.lineTo(body.nodes[i].x, body.nodes[i].y);
      }
      ctx.closePath();
      ctx.fill();
    }

    // 7. Structural Spring Bonds
    ctx.lineWidth = 2;
    for (let i = 0; i < world.springs.length; i++) {
      const s = world.springs[i];
      if (this.overlays.stress) {
        const ratio = Math.min(1, Math.max(0, (s.strain - 1) / (s.maxStrain - 1)));
        const r = Math.floor(80 + 175 * ratio);
        const g = Math.floor(210 * (1 - ratio));
        const b = Math.floor(240 * (1 - ratio));
        ctx.strokeStyle = `rgba(${r},${g},${b},0.85)`;
      } else {
        ctx.strokeStyle = s.a.mat.color;
      }
      ctx.beginPath();
      ctx.moveTo(s.a.x, s.a.y);
      ctx.lineTo(s.b.x, s.b.y);
      ctx.stroke();
    }
    // 8. Particles (Matter, SPH Fluids, Gases, Plasma, Neutrons)
    const thermalMode = this.overlays.thermal;
    const velMode = this.overlays.velocity;
    const glowMode = this.overlays.glow && !this.perfSafeguardActive;

    for (let i = 0; i < world.particles.length; i++) {
      const p = world.particles[i];
      if (p.dead) continue;

      let fill = thermalMode ? this.tempToThermalColor(p.temp) : p.mat.color;

      // Incandescent blackbody glow for superheated solids/liquids
      if (!thermalMode && p.temp > 450 && p.matKey !== 'LAVA' && p.matKey !== 'FIRE') {
        if (p.temp > 950) fill = '#fef08a';
        else fill = '#fb923c';
      }

      if (glowMode && (p.burning || p.matKey === 'LAVA' || p.matKey === 'FIRE' || p.matKey === 'PLASMA_POS' || p.matKey === 'PLASMA_NEG' || p.matKey === 'URANIUM')) {
        ctx.fillStyle = p.burning || p.matKey === 'FIRE' || p.matKey === 'LAVA'
          ? 'rgba(251, 146, 60, 0.22)'
          : (p.matKey === 'URANIUM' ? 'rgba(34, 197, 94, 0.22)' : 'rgba(56, 189, 248, 0.22)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      if (p.pinned) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (velMode) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 4, p.y + p.vy * 4);
        ctx.stroke();
      }
    }

    // 9. Electrical Lightning Discharges
    for (let arc of world.lightningArcs) {
      ctx.strokeStyle = `rgba(165, 243, 252, ${arc.alpha})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const mx = (arc.x1 + arc.x2) * 0.5 + (Math.random() - 0.5) * 14;
      const my = (arc.y1 + arc.y2) * 0.5 + (Math.random() - 0.5) * 14;
      ctx.lineTo(mx, my);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
    }

    // 10. Expanding Acoustic / Blast Shockwaves
    for (let sw of world.shockwaves) {
      ctx.strokeStyle = `rgba(251, 146, 60, ${Math.max(0, sw.alpha)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 11. Active Brush / Rope Preview Cursor
    if (this.ropeDragStart && this.activeTool === 'rope') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(this.ropeDragStart.x, this.ropeDragStart.y);
      ctx.lineTo(this.mouse.x, this.mouse.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (this.pendingWormhole && this.activeTool === 'wormhole') {
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.pendingWormhole.x, this.pendingWormhole.y, 26, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (this.mouse.visible) {
      ctx.strokeStyle = this.activeTool === 'heat_laser'
        ? 'rgba(251, 146, 60, 0.7)'
        : (this.activeTool === 'cryo_beam'
          ? 'rgba(56, 189, 248, 0.7)'
          : (this.activeTool === 'eraser' ? 'rgba(248, 113, 113, 0.75)' : 'rgba(226, 232, 240, 0.35)'));
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.mouse.x, this.mouse.y, this.brushRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  updateTelemetryAndChart() {
    const W = this.world;
    const count = W.particles.length;
    let avgTemp = W.params.ambientTemp;
    if (count > 0) {
      let sumT = 0;
      for (let i = 0; i < count; i++) sumT += W.particles[i].temp;
      avgTemp = Math.round(sumT / count);
    }

    document.getElementById('stat-fps').textContent = Math.round(this.fps);
    document.getElementById('stat-particles').textContent = count;
    document.getElementById('stat-springs').textContent = W.springs.length;
    document.getElementById('stat-temp').textContent = `${avgTemp}°C`;
    document.getElementById('stat-reactions').textContent = W.reactionCount;

    document.getElementById('phase-breakdown').innerHTML =
      `<span>Solid: ${W.phaseCounts.solid}</span>` +
      `<span>Liquid: ${W.phaseCounts.liquid}</span>` +
      `<span>Gas/Plasma: ${W.phaseCounts.gas}</span>`;

    // Record energy history
    this.energyHistory.push({
      ke: W.energyStats.kinetic,
      th: W.energyStats.thermal,
      pe: W.energyStats.potential
    });
    if (this.energyHistory.length > this.maxHistory) {
      this.energyHistory.shift();
    }

    // Draw real-time energy sparkline chart
    const ectx = this.energyCtx;
    const cw = this.energyCanvas.width;
    const ch = this.energyCanvas.height;
    ectx.clearRect(0, 0, cw, ch);

    let maxVal = 100;
    for (let pt of this.energyHistory) {
      maxVal = Math.max(maxVal, pt.ke, pt.th, pt.pe);
    }

    const drawCurve = (key, color) => {
      ectx.strokeStyle = color;
      ectx.lineWidth = 1.8;
      ectx.beginPath();
      for (let i = 0; i < this.energyHistory.length; i++) {
        const x = (i / (this.maxHistory - 1)) * cw;
        const y = ch - 4 - (this.energyHistory[i][key] / maxVal) * (ch - 10);
        if (i === 0) ectx.moveTo(x, y);
        else ectx.lineTo(x, y);
      }
      ectx.stroke();
    };

    drawCurve('th', '#fb923c');
    drawCurve('ke', '#38bdf8');
    drawCurve('pe', '#c084fc');
  }

  loop(now) {
    const dtMs = now - this.lastTime;
    this.lastTime = now;
    if (dtMs > 0 && dtMs < 500) {
      this.fps = this.fps * 0.9 + (1000 / dtMs) * 0.1;

      // Mobile low-FPS adaptive performance safeguard (< 30 FPS for > 2s)
      const isMobileDevice = isCoarsePointerDevice() || this.viewWidth <= 960;
      if (isMobileDevice && !this.paused) {
        if (this.fps < 30) {
          this.lowFpsDurationMs += dtMs;
          this.highFpsDurationMs = 0;
          if (!this.perfSafeguardActive && this.lowFpsDurationMs > 2000) {
            this.perfSafeguardActive = true;
            this.world.dynamicParticleCap = 1100;
            this.pushToast('⚡ Mobile Performance Safeguard: Reduced glow & capped particles', '#38bdf8');
          }
        } else {
          this.lowFpsDurationMs = Math.max(0, this.lowFpsDurationMs - dtMs * 0.5);
          if (this.perfSafeguardActive && this.fps > 48) {
            this.highFpsDurationMs += dtMs;
            if (this.highFpsDurationMs > 4000) {
              this.perfSafeguardActive = false;
              this.world.dynamicParticleCap = null;
              this.highFpsDurationMs = 0;
            }
          }
        }
      }
    }

    this.applyContinuousTool();
    if (!this.paused) {
      this.world.step();
    }
    this.render();

    this.frameCount++;
    if (this.frameCount % 4 === 0) {
      this.updateTelemetryAndChart();
    }

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.omniApp = new OmniPhysicsApp();
});





