/**
 * OmniPhysics Lab — Core Coupled Multi-Physics Engine
 * Integrates 10 interacting physical domains in a unified solver:
 *  1. Verlet Particle & Structural Constraint Dynamics (Springs, Ropes, Cloth, Breakable Trusses)
 *  2. Soft-Body & Ideal Gas Law (PV = nRT) Pressurized Enclosures
 *  3. Smoothed Particle Hydrodynamics (SPH) Fluids, Surface Tension & Archimedes Buoyancy
 *  4. Granular & Rigid/Compound Matter with Friction & Restitution
 *  5. Thermodynamics (Fourier Conduction, Convection, Blackbody Cooling & Phase Transitions)
 *  6. Combustion, Fire Propagation, Magma Quenching & Steam Explosions
 *  7. Electromagnetism (Coulomb Electrostatics, Lorentz Magnetic Force F = q(v x B), Conductive Lightning Arcs)
 *  8. Relativistic Gravity Singularities (Black Holes, Tidal Spaghettification, Accretion Heating)
 *  9. Chemical & Nuclear Chain Reactions (Acid Corrosion, C4 Detonation, U-235 Neutron Fission)
 * 10. Wormhole Portals (Momentum-Preserving Topological Teleporters) & Aerodynamic Shockwaves/Vortices
 */

const MAT = {
  WATER: {
    name: 'water', phase: 'liquid', mass: 1.0, radius: 5.5,
    restDensity: 1.0, stiffness: 1.1, viscosity: 0.04,
    heatCap: 4.2, conductivity: 0.08, baseTemp: 22,
    charge: 0, conductivityEM: 0.3, color: '#38bdf8'
  },
  ICE: {
    name: 'ice', phase: 'solid', mass: 0.88, radius: 6.0,
    heatCap: 2.1, conductivity: 0.06, baseTemp: -25,
    charge: 0, conductivityEM: 0.05, color: '#bae6fd', friction: 0.05
  },
  STEAM: {
    name: 'steam', phase: 'gas', mass: 0.25, radius: 6.5,
    heatCap: 2.0, conductivity: 0.04, baseTemp: 135,
    charge: 0, conductivityEM: 0.02, color: '#e2e8f0'
  },
  LAVA: {
    name: 'lava', phase: 'liquid', mass: 2.4, radius: 6.0,
    restDensity: 2.2, stiffness: 1.3, viscosity: 0.18,
    heatCap: 1.4, conductivity: 0.12, baseTemp: 1250,
    charge: 0, conductivityEM: 0.2, color: '#ff5500'
  },
  STONE: {
    name: 'stone', phase: 'solid', mass: 3.2, radius: 6.5,
    heatCap: 1.0, conductivity: 0.05, baseTemp: 25,
    charge: 0, conductivityEM: 0.02, color: '#64748b', friction: 0.6
  },
  SAND: {
    name: 'sand', phase: 'granular', mass: 1.7, radius: 4.8,
    heatCap: 0.8, conductivity: 0.04, baseTemp: 25,
    charge: 0, conductivityEM: 0.0, color: '#eab308', friction: 0.75
  },
  OIL: {
    name: 'oil', phase: 'liquid', mass: 0.72, radius: 5.5,
    restDensity: 0.72, stiffness: 0.9, viscosity: 0.07,
    heatCap: 1.8, conductivity: 0.05, baseTemp: 22,
    flammable: true, ignitionTemp: 170, fuel: 260,
    charge: 0, conductivityEM: 0.0, color: '#a16207'
  },
  WOOD: {
    name: 'wood', phase: 'solid', mass: 0.68, radius: 6.0,
    heatCap: 1.7, conductivity: 0.03, baseTemp: 22,
    flammable: true, ignitionTemp: 240, fuel: 420,
    charge: 0, conductivityEM: 0.02, color: '#b45309', friction: 0.5
  },
  STEEL: {
    name: 'steel', phase: 'solid', mass: 4.5, radius: 6.0,
    heatCap: 0.5, conductivity: 0.28, baseTemp: 22,
    charge: 0, conductivityEM: 1.0, color: '#94a3b8', friction: 0.35
  },
  GLASS: {
    name: 'glass', phase: 'solid', mass: 2.1, radius: 5.5,
    heatCap: 0.8, conductivity: 0.05, baseTemp: 22,
    brittle: true, charge: 0, conductivityEM: 0.0, color: '#a5f3fc', friction: 0.2
  },
  JELLY: {
    name: 'jelly', phase: 'solid', mass: 0.95, radius: 5.5,
    heatCap: 2.5, conductivity: 0.05, baseTemp: 22,
    flammable: true, ignitionTemp: 320, fuel: 150,
    charge: 0, conductivityEM: 0.1, color: '#4ade80', friction: 0.4
  },
  RUBBER: {
    name: 'rubber', phase: 'solid', mass: 0.85, radius: 5.0,
    heatCap: 1.6, conductivity: 0.04, baseTemp: 22,
    flammable: true, ignitionTemp: 350, fuel: 140,
    charge: 0, conductivityEM: 0.0, color: '#f43f5e', friction: 0.65
  },
  CLOTH: {
    name: 'cloth', phase: 'solid', mass: 0.45, radius: 4.5,
    heatCap: 1.3, conductivity: 0.04, baseTemp: 22,
    flammable: true, ignitionTemp: 210, fuel: 160,
    charge: 0, conductivityEM: 0.0, color: '#f8fafc', friction: 0.4
  },
  PLASMA_POS: {
    name: 'plasma_pos', phase: 'gas', mass: 0.35, radius: 5.2,
    heatCap: 1.2, conductivity: 0.2, baseTemp: 950,
    charge: 1.5, conductivityEM: 1.0, color: '#f43f5e'
  },
  PLASMA_NEG: {
    name: 'plasma_neg', phase: 'gas', mass: 0.30, radius: 4.8,
    heatCap: 1.2, conductivity: 0.2, baseTemp: 850,
    charge: -1.5, conductivityEM: 1.0, color: '#38bdf8'
  },
  C4: {
    name: 'c4', phase: 'solid', mass: 1.4, radius: 5.5,
    heatCap: 1.1, conductivity: 0.06, baseTemp: 22,
    explosive: true, detonationTemp: 195, blastPower: 18,
    charge: 0, conductivityEM: 0.0, color: '#ef4444', friction: 0.5
  },
  ACID: {
    name: 'acid', phase: 'liquid', mass: 1.15, radius: 5.4,
    restDensity: 1.15, stiffness: 1.0, viscosity: 0.05,
    heatCap: 3.2, conductivity: 0.09, baseTemp: 28,
    corrosive: true, potency: 4,
    charge: -0.2, conductivityEM: 0.7, color: '#84cc16'
  },
  URANIUM: {
    name: 'uranium', phase: 'solid', mass: 6.5, radius: 6.2,
    heatCap: 0.4, conductivity: 0.18, baseTemp: 95,
    fissile: true, charge: 0.3, conductivityEM: 0.8, color: '#22c55e', friction: 0.5
  },
  NEUTRON: {
    name: 'neutron', phase: 'gas', mass: 0.12, radius: 3.2,
    heatCap: 1.0, conductivity: 0.0, baseTemp: 400,
    charge: 0, conductivityEM: 0.0, color: '#fef08a', ttl: 210
  },
  FIRE: {
    name: 'fire', phase: 'gas', mass: 0.18, radius: 5.5,
    heatCap: 1.5, conductivity: 0.18, baseTemp: 900,
    charge: 0.1, conductivityEM: 0.4, color: '#fb923c', ttl: 70
  }
};
let NEXT_ID = 1;

class Particle {
  constructor(x, y, matKey, opts = {}) {
    this.id = NEXT_ID++;
    this.x = x;
    this.y = y;
    const vx = opts.vx || 0;
    const vy = opts.vy || 0;
    this.px = x - vx;
    this.py = y - vy;
    this.ax = 0;
    this.ay = 0;

    this.pinned = !!opts.pinned;
    this.bodyId = opts.bodyId || 0; // Grouping ID to skip self-collision within tight rigid lattices
    this.setMaterial(matKey, opts.temp);

    if (opts.radius) this.radius = opts.radius;
    if (opts.mass) this.mass = opts.mass;
    if (opts.charge !== undefined) this.charge = opts.charge;

    this.density = this.mat.restDensity || 1.0;
    this.pressure = 0;
    this.burning = false;
    this.fuel = this.mat.fuel || 0;
    this.potency = this.mat.potency || 0;
    this.ttl = opts.ttl !== undefined ? opts.ttl : (this.mat.ttl || -1);
    this.age = 0;
    this.dead = false;
    this.portalCooldown = 0;
    this.voltage = 0;
  }

  setMaterial(matKey, customTemp) {
    const m = MAT[matKey] || MAT.WATER;
    this.matKey = matKey;
    this.mat = m;
    this.mass = m.mass;
    this.radius = m.radius;
    this.temp = customTemp !== undefined ? customTemp : m.baseTemp;
    this.charge = m.charge;
    this.fuel = m.fuel || 0;
    this.potency = m.potency || 0;
    this.ttl = m.ttl || -1;
    this.burning = (matKey === 'FIRE');
  }

  get vx() { return this.x - this.px; }
  get vy() { return this.y - this.py; }
  setVelocity(vx, vy) {
    this.px = this.x - vx;
    this.py = this.y - vy;
  }
  addImpulse(ix, iy) {
    if (this.pinned) return;
    this.px -= ix / this.mass;
    this.py -= iy / this.mass;
  }
}

class SpringBond {
  constructor(a, b, opts = {}) {
    this.a = a;
    this.b = b;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    this.restLength = opts.restLength !== undefined ? opts.restLength : Math.hypot(dx, dy);
    this.stiffness = opts.stiffness !== undefined ? opts.stiffness : 0.65;
    this.maxStrain = opts.maxStrain !== undefined ? opts.maxStrain : 2.1; // Break threshold ratio
    this.breakable = opts.breakable !== undefined ? opts.breakable : true;
    this.conductive = opts.conductive !== undefined ? opts.conductive : true;
    this.color = opts.color || null;
    this.strain = 0;
    this.dead = false;
  }
}

/**
 * Pressurized Closed Gas Volume (Ideal Gas Law: P * V = n * R * T)
 * Applies outward normal pressure forces on the perimeter ring of spring-connected nodes.
 */
class PressurizedBody {
  constructor(nodes, ringsSprings, nMoles = 1.0) {
    this.nodes = nodes;
    this.springs = ringsSprings;
    this.nMoles = nMoles;
    this.baseArea = this.computeArea();
    this.pressure = 1.0;
    this.dead = false;
  }

  computeArea() {
    let area = 0;
    const n = this.nodes.length;
    for (let i = 0; i < n; i++) {
      const p1 = this.nodes[i];
      const p2 = this.nodes[(i + 1) % n];
      area += (p1.x * p2.y - p2.x * p1.y);
    }
    return Math.max(Math.abs(area) * 0.5, 40);
  }
}

class PhysicsWorld {
  constructor(width, height, onEvent) {
    this.width = width;
    this.height = height;
    this.onEvent = onEvent || (() => {});

    this.particles = [];
    this.springs = [];
    this.pressurizedBodies = [];
    this.singularities = []; // Black holes & Magnetic Dipoles
    this.wormholes = [];     // Linked Portal Pairs {x1,y1, x2,y2, r, color, angleOffset}
    this.shockwaves = [];    // Visual & physical expanding pressure rings
    this.lightningArcs = []; // Active electrical discharges

    this.defaultParams = {
      gravityX: 0.0,
      gravityY: 9.8,
      magneticBz: 0.0,
      coulombKe: 1.0,
      heatRate: 1.0,
      ambientTemp: 20,
      sphMultiplier: 1.0,
      windForce: 0.0,
      timeScale: 1.0,
      boundaryMode: 'solid'
    };
    this.params = { ...this.defaultParams };

    this.cellSize = 18;
    this.grid = new Map();
    this.reactionCount = 0;
    this.energyStats = { kinetic: 0, thermal: 0, potential: 0 };
    this.phaseCounts = { solid: 0, liquid: 0, gas: 0 };
    this.bondedParticles = new WeakSet();
    this.dynamicParticleCap = null;
    this.lastHapticTime = 0;
  }

  logEvent(text, color = '#fb923c') {
    this.reactionCount++;
    this.onEvent(text, color);
  }

  resetParams() {
    Object.assign(this.params, this.defaultParams);
  }

  clear() {
    this.particles = [];
    this.springs = [];
    this.bondedParticles = new WeakSet();
    this.pressurizedBodies = [];
    this.singularities = [];
    this.wormholes = [];
    this.shockwaves = [];
    this.lightningArcs = [];
    this.reactionCount = 0;
  }
  evictOldestParticle() {
    // 1st pass: prefer unpinned, unbonded short-lived / fluid / gas / granular particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.pinned && !this.bondedParticles.has(p) && p.matKey !== 'URANIUM' && p.matKey !== 'C4') {
        p.dead = true;
        this.particles.splice(i, 1);
        return true;
      }
    }
    // 2nd pass: any unpinned particle
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.pinned) {
        p.dead = true;
        this.particles.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  triggerHaptic(ms = 15) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastHapticTime < 65) return;
    this.lastHapticTime = now;
    try {
      if (typeof navigator !== 'undefined') navigator.vibrate?.(ms);
    } catch (_) {}
  }

  addParticle(x, y, matKey, opts = {}) {
    const defaultCap = this.width < 640 ? 1750 : 2500;
    const cap = this.dynamicParticleCap ? Math.min(defaultCap, this.dynamicParticleCap) : defaultCap;
    if (this.particles.length >= cap) {
      if (!this.evictOldestParticle()) return null;
    }
    const p = new Particle(x, y, matKey, opts);
    this.particles.push(p);
    return p;
  }

  addSpring(a, b, opts = {}) {
    if (!a || !b || a === b) return null;
    this.bondedParticles.add(a);
    this.bondedParticles.add(b);
    const s = new SpringBond(a, b, opts);
    this.springs.push(s);
    return s;
  }

  triggerShockwave(x, y, radius = 140, power = 16, heat = 180) {
    this.triggerHaptic(15);
    this.shockwaves.push({ x, y, r: 6, maxR: radius, power, alpha: 1.0 });
    const r2 = radius * radius;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const dx = p.x - x;
      const dy = p.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < r2 && d2 > 0.001) {
        const d = Math.sqrt(d2);
        const falloff = 1 - d / radius;
        const impulse = power * falloff;
        p.addImpulse((dx / d) * impulse, (dy / d) * impulse);
        p.temp += heat * falloff * 0.4;
      }
    }
    // Shatter nearby brittle springs
    for (let i = 0; i < this.springs.length; i++) {
      const s = this.springs[i];
      const mx = (s.a.x + s.b.x) * 0.5 - x;
      const my = (s.a.y + s.b.y) * 0.5 - y;
      const d = Math.hypot(mx, my);
      if (d < radius * 0.65 && s.breakable) {
        if (s.a.mat.brittle || d < radius * 0.35) {
          s.dead = true;
        }
      }
    }
  }

  spawnFluidBlob(cx, cy, radius, matKey, spacing = 10.5) {
    const count = Math.floor(radius / spacing);
    for (let ix = -count; ix <= count; ix++) {
      for (let iy = -count; iy <= count; iy++) {
        const dx = ix * spacing + (Math.random() - 0.5) * 2;
        const dy = iy * spacing + (Math.random() - 0.5) * 2;
        if (dx * dx + dy * dy <= radius * radius) {
          this.addParticle(cx + dx, cy + dy, matKey);
        }
      }
    }
  }

  spawnLatticeBlock(cx, cy, cols, rows, spacing, matKey, opts = {}) {
    const grid = [];
    const bodyId = opts.rigidGroup ? NEXT_ID++ : 0;
    const startX = cx - ((cols - 1) * spacing) / 2;
    const startY = cy - ((rows - 1) * spacing) / 2;
    const stiffness = opts.stiffness || 0.78;
    const maxStrain = opts.maxStrain || 1.9;

    for (let r = 0; r < rows; r++) {
      grid[r] = [];
      for (let c = 0; c < cols; c++) {
        const pinned = opts.pinTop && r === 0;
        const p = this.addParticle(startX + c * spacing, startY + r * spacing, matKey, {
          pinned,
          bodyId,
          temp: opts.temp,
          vx: opts.vx || 0,
          vy: opts.vy || 0
        });
        grid[r][c] = p;
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p = grid[r][c];
        if (!p) continue;
        if (c + 1 < cols && grid[r][c + 1]) {
          this.addSpring(p, grid[r][c + 1], { stiffness, maxStrain });
        }
        if (r + 1 < rows && grid[r + 1][c]) {
          this.addSpring(p, grid[r + 1][c], { stiffness, maxStrain });
        }
        if (!opts.noDiagonals) {
          if (r + 1 < rows && c + 1 < cols && grid[r + 1][c + 1]) {
            this.addSpring(p, grid[r + 1][c + 1], { stiffness: stiffness * 0.85, maxStrain });
          }
          if (r + 1 < rows && c - 1 >= 0 && grid[r + 1][c - 1]) {
            this.addSpring(p, grid[r + 1][c - 1], { stiffness: stiffness * 0.85, maxStrain });
          }
        }
      }
    }
    return grid;
  }

  spawnCloth(cx, cy, cols, rows, spacing = 13, pinTopCorners = true) {
    const grid = [];
    const startX = cx - ((cols - 1) * spacing) / 2;
    for (let r = 0; r < rows; r++) {
      grid[r] = [];
      for (let c = 0; c < cols; c++) {
        const pinned = pinTopCorners && r === 0 && (c === 0 || c === cols - 1 || c === Math.floor(cols / 2));
        grid[r][c] = this.addParticle(startX + c * spacing, cy + r * spacing, 'CLOTH', { pinned });
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p = grid[r][c];
        if (!p) continue;
        if (c + 1 < cols && grid[r][c + 1]) {
          this.addSpring(p, grid[r][c + 1], { stiffness: 0.72, maxStrain: 2.15 });
        }
        if (r + 1 < rows && grid[r + 1][c]) {
          this.addSpring(p, grid[r + 1][c], { stiffness: 0.72, maxStrain: 2.15 });
        }
      }
    }
    return grid;
  }

  spawnGasBalloon(cx, cy, radius = 34, segments = 18, nMoles = 1.25) {
    const nodes = [];
    const ringSprings = [];
    for (let i = 0; i < segments; i++) {
      const ang = (i / segments) * Math.PI * 2;
      const px = cx + Math.cos(ang) * radius;
      const py = cy + Math.sin(ang) * radius;
      const p = this.addParticle(px, py, 'RUBBER');
      if (p) nodes.push(p);
    }
    if (nodes.length < segments) return null;
    for (let i = 0; i < segments; i++) {
      const s = this.addSpring(nodes[i], nodes[(i + 1) % segments], {
        stiffness: 0.75,
        maxStrain: 2.35
      });
      ringSprings.push(s);
      // Cross-chord stabilization weak spring
      if (i % 3 === 0) {
        this.addSpring(nodes[i], nodes[(i + 2) % segments], {
          stiffness: 0.25,
          maxStrain: 2.5
        });
      }
    }
    const body = new PressurizedBody(nodes, ringSprings, nMoles);
    this.pressurizedBodies.push(body);
    return body;
  }

  spawnRope(x1, y1, x2, y2, segments = 14, matKey = 'STEEL', pinStart = true, pinEnd = false) {
    let prev = null;
    const nodes = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      const pinned = (i === 0 && pinStart) || (i === segments && pinEnd);
      const p = this.addParticle(x, y, matKey, { pinned });
      if (p) {
        nodes.push(p);
        if (prev) {
          this.addSpring(prev, p, { stiffness: 0.9, maxStrain: 2.3 });
        }
        prev = p;
      }
    }
    return nodes;
  }
  buildSpatialGrid() {
    this.grid.clear();
    const cs = this.cellSize;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.dead) continue;
      const gx = Math.floor(p.x / cs);
      const gy = Math.floor(p.y / cs);
      const key = (gx << 16) ^ (gy & 0xffff);
      let cell = this.grid.get(key);
      if (!cell) {
        cell = [];
        this.grid.set(key, cell);
      }
      cell.push(p);
    }
  }

  getNeighbors(p) {
    const cs = this.cellSize;
    const gx = Math.floor(p.x / cs);
    const gy = Math.floor(p.y / cs);
    const res = [];
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const key = ((gx + dx) << 16) ^ ((gy + dy) & 0xffff);
        const cell = this.grid.get(key);
        if (cell) {
          for (let i = 0; i < cell.length; i++) {
            const other = cell[i];
            if (other !== p && !other.dead) res.push(other);
          }
        }
      }
    }
    return res;
  }

  solvePressurizedBodies(dt) {
    for (let i = this.pressurizedBodies.length - 1; i >= 0; i--) {
      const body = this.pressurizedBodies[i];
      let ruptured = false;
      let avgTempC = 0;
      let cx = 0, cy = 0;
      for (let s of body.springs) {
        if (!s || s.dead) { ruptured = true; break; }
      }
      for (let n of body.nodes) {
        if (!n || n.dead) { ruptured = true; break; }
        avgTempC += n.temp;
        cx += n.x;
        cy += n.y;
      }
      const count = body.nodes.length;
      if (ruptured || count < 3) {
        cx /= Math.max(count, 1);
        cy /= Math.max(count, 1);
        this.triggerShockwave(cx, cy, 110, 12, 60);
        this.logEvent('🎈 Gas Balloon Ruptured! (PV=nRT Overpressure)', '#f43f5e');
        this.pressurizedBodies.splice(i, 1);
        continue;
      }

      avgTempC /= count;
      const tempKelvin = Math.max(80, avgTempC + 273.15);
      const area = body.computeArea();
      const R_const = 18.5;
      const internalP = (body.nMoles * R_const * tempKelvin) / area;
      const externalP = (1.0 * R_const * (this.params.ambientTemp + 273.15)) / body.baseArea;
      const rawPressure = (internalP - externalP * 0.65) * 0.045;
      const netPressure = Math.max(-2.0, Math.min(3.2, rawPressure));
      body.pressure = netPressure;

      const buoyancyLift = Math.max(-0.15, (avgTempC - this.params.ambientTemp) * 0.0022);
      for (let j = 0; j < count; j++) {
        const p1 = body.nodes[j];
        const p2 = body.nodes[(j + 1) % count];
        const ex = p2.x - p1.x;
        const ey = p2.y - p1.y;
        const len = Math.hypot(ex, ey) || 1;
        let nx = ey / len;
        let ny = -ex / len;
        const mx = (p1.x + p2.x) * 0.5 - (cx / count);
        const my = (p1.y + p2.y) * 0.5 - (cy / count);
        if (nx * mx + ny * my < 0) {
          nx = -nx;
          ny = -ny;
        }
        const force = netPressure * len * dt;
        p1.addImpulse(nx * force * 0.5, ny * force * 0.5 - buoyancyLift);
        p2.addImpulse(nx * force * 0.5, ny * force * 0.5 - buoyancyLift);
      }
    }
  }
  solveFieldsAndPortals(dt) {
    const Bz = this.params.magneticBz;
    const gx = this.params.gravityX * 0.028;
    const gy = this.params.gravityY * 0.028;
    const wind = this.params.windForce * 0.015;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.dead || p.pinned) continue;

      if (p.portalCooldown > 0) p.portalCooldown--;

      // 1. Gravity & Gas Convective Buoyancy
      let gravityScale = 1.0;
      if (p.mat.phase === 'gas') {
        gravityScale = -0.35 - Math.max(0, (p.temp - this.params.ambientTemp) * 0.0012);
      }
      p.addImpulse(
        (gx * gravityScale + wind) * p.mass * dt,
        (gy * gravityScale) * p.mass * dt
      );

      // 2. Uniform Lorentz Magnetic Force: F = q * (v x B)
      if (p.charge !== 0 && Math.abs(Bz) > 0.01) {
        const vx = p.vx;
        const vy = p.vy;
        const lorentzX = p.charge * vy * Bz * 0.085;
        const lorentzY = -p.charge * vx * Bz * 0.085;
        p.addImpulse(lorentzX * dt, lorentzY * dt);
      }

      // 3. Singularities (Black Holes & Local Magnetic Dipoles)
      for (let s = 0; s < this.singularities.length; s++) {
        const sing = this.singularities[s];
        const dx = sing.x - p.x;
        const dy = sing.y - p.y;
        const d2 = dx * dx + dy * dy + 60;
        const d = Math.sqrt(d2);

        if (sing.type === 'black_hole') {
          const f = (sing.strength * p.mass) / d2;
          p.addImpulse((dx / d) * f * dt, (dy / d) * f * dt);
          if (d < 85) {
            p.temp += (90 - d) * 0.35 * dt;
          }
          if (d < sing.horizonRadius && p.matKey !== 'NEUTRON') {
            if (Math.random() < 0.15) {
              p.setMaterial('PLASMA_POS', 1800);
              p.setVelocity((-dy / d) * 9, (dx / d) * 9);
            } else {
              p.dead = true;
            }
          }
        } else if (sing.type === 'magnet') {
          const localB = (sing.strength * 220) / (d2 + 200);
          if (p.charge !== 0) {
            p.addImpulse(p.charge * p.vy * localB * dt, -p.charge * p.vx * localB * dt);
          }
          if (p.matKey === 'STEEL' || p.matKey === 'URANIUM') {
            const fMag = (sing.strength * 18) / d2;
            p.addImpulse((dx / d) * fMag * dt, (dy / d) * fMag * dt);
          }
        }
      }

      // 4. Wormhole Portals
      if (p.portalCooldown <= 0) {
        for (let w = 0; w < this.wormholes.length; w++) {
          const wh = this.wormholes[w];
          const d1 = Math.hypot(p.x - wh.x1, p.y - wh.y1);
          const d2 = Math.hypot(p.x - wh.x2, p.y - wh.y2);
          if (d1 < wh.r) {
            const vx = p.vx, vy = p.vy;
            p.x = wh.x2 + (p.x - wh.x1) * 0.4;
            p.y = wh.y2 + (p.y - wh.y1) * 0.4;
            p.setVelocity(vx * 1.05, vy * 1.05);
            p.portalCooldown = 18;
            break;
          } else if (d2 < wh.r) {
            const vx = p.vx, vy = p.vy;
            p.x = wh.x1 + (p.x - wh.x2) * 0.4;
            p.y = wh.y1 + (p.y - wh.y2) * 0.4;
            p.setVelocity(vx * 1.05, vy * 1.05);
            p.portalCooldown = 18;
            break;
          }
        }
      }
    }
  }
  /**
   * Solve Pairwise Multi-Physics Couplings:
   * - SPH Fluid Density/Pressure & Viscosity
   * - Archimedes Buoyancy between fluids and solids
   * - Rigid/Granular/Soft Collision & Friction
   * - Fourier Heat Conduction
   * - Coulomb Electrostatics & Conductive Lightning Discharges
   * - Chemical & Nuclear Contact Reactions (Magma+Water -> Stone+Steam, Acid Corrosion, U-235 Fission)
   */
  solvePairwiseInteractions(dt) {
    const heatRate = this.params.heatRate * 0.045;
    const ke = this.params.coulombKe * 18.0;
    const sphMult = this.params.sphMultiplier;
    const h = 17.5; // SPH smoothing kernel radius

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.dead) continue;
      const neighbors = this.getNeighbors(p);

      for (let j = 0; j < neighbors.length; j++) {
        const q = neighbors[j];
        if (q.id <= p.id || q.dead) continue;

        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const d2 = dx * dx + dy * dy;
        const maxRange = h * 1.45;
        if (d2 > maxRange * maxRange || d2 < 1e-6) continue;

        const d = Math.sqrt(d2);
        const nx = dx / d;
        const ny = dy / d;

        // 1. Fourier Heat Conduction between nearby particles
        if (d < h && heatRate > 0) {
          const kCond = (p.mat.conductivity + q.mat.conductivity) * 0.5;
          const dT = (q.temp - p.temp) * kCond * heatRate * (1 - d / h) * dt;
          p.temp += dT / Math.max(0.3, p.mat.heatCap);
          q.temp -= dT / Math.max(0.3, q.mat.heatCap);
        }

        // 2. Coulomb Electrostatic Force & Lightning Discharge
        if (p.charge !== 0 && q.charge !== 0) {
          const fCoulomb = -(ke * p.charge * q.charge) / (d2 + 35);
          p.addImpulse(nx * fCoulomb * dt, ny * fCoulomb * dt);
          q.addImpulse(-nx * fCoulomb * dt, -ny * fCoulomb * dt);

          // Opposite high charges or charge-to-conductor arc discharge
          if (p.charge * q.charge < -0.4 && d < 24 && Math.random() < 0.08) {
            this.lightningArcs.push({ x1: p.x, y1: p.y, x2: q.x, y2: q.y, alpha: 1.0 });
            p.temp += 85;
            q.temp += 85;
          }
        } else if ((Math.abs(p.charge) > 0.8 && q.mat.conductivityEM >= 0.7) ||
                   (Math.abs(q.charge) > 0.8 && p.mat.conductivityEM >= 0.7)) {
          if (d < 25 && Math.random() < 0.06) {
            this.lightningArcs.push({ x1: p.x, y1: p.y, x2: q.x, y2: q.y, alpha: 1.0 });
            p.temp += 45;
            q.temp += 45;
          }
        }

        // 3. Cross-Material Chemical & Nuclear Reactions on Contact
        const minDist = p.radius + q.radius;
        if (d < minDist * 1.25) {
          this.handleContactReactions(p, q);
          if (p.dead || q.dead) continue;
        }

        // 4. SPH Fluid Kernel (Water, Lava, Oil, Acid)
        const pIsLiquid = p.mat.phase === 'liquid';
        const qIsLiquid = q.mat.phase === 'liquid';
        if (pIsLiquid && qIsLiquid && d < h) {
          const weight = 1 - d / h;
          // Repulsive core + weak cohesive surface tension tail
          let sphForce = 0;
          if (d < minDist * 0.95) {
            sphForce = -weight * weight * 1.45 * sphMult;
          } else if (p.matKey === q.matKey) {
            sphForce = weight * 0.14 * sphMult; // Surface tension cohesion
          }
          p.addImpulse(nx * sphForce * dt, ny * sphForce * dt);
          q.addImpulse(-nx * sphForce * dt, -ny * sphForce * dt);

          // Viscous velocity damping
          const visc = (p.mat.viscosity + q.mat.viscosity) * 0.5 * weight;
          const rvx = q.vx - p.vx;
          const rvy = q.vy - p.vy;
          p.addImpulse(rvx * visc * 0.25, rvy * visc * 0.25);
          q.addImpulse(-rvx * visc * 0.25, -rvy * visc * 0.25);

          // Immiscible fluid buoyancy (e.g., Oil floats on Water, Water floats on Lava)
          if (p.matKey !== q.matKey && Math.abs(p.mass - q.mass) > 0.15) {
            const lift = (q.mass - p.mass) * 0.06 * weight;
            p.addImpulse(0, -lift * dt);
            q.addImpulse(0, lift * dt);
          }
          continue;
        }

        // 5. Solid / Granular / Liquid-Solid Collision & Archimedes Buoyancy
        if (d < minDist) {
          // Skip collision between nodes of the same rigid group
          if (p.bodyId !== 0 && p.bodyId === q.bodyId) continue;

          const overlap = minDist - d;
          const totalMass = p.mass + q.mass;
          const pRatio = q.pinned ? 1.0 : (q.mass / totalMass);
          const qRatio = p.pinned ? 1.0 : (p.mass / totalMass);

          // Liquid-Solid Archimedes Buoyancy & Drag
          if (pIsLiquid !== qIsLiquid) {
            const liq = pIsLiquid ? p : q;
            const sol = pIsLiquid ? q : p;
            if (sol.mass < liq.mass * 1.15 && !sol.pinned) {
              // Buoyant upward force on lighter solid (Ice, Wood, Jelly, Oil)
              const buoy = (liq.mass * 1.25 - sol.mass) * 0.12;
              sol.addImpulse(0, -buoy * dt);
              liq.addImpulse(0, buoy * 0.4 * dt);
            }
          }

          // Positional Penetration Resolution
          const push = overlap * 0.48;
          if (!p.pinned) {
            p.x -= nx * push * pRatio;
            p.y -= ny * push * pRatio;
          }
          if (!q.pinned) {
            q.x += nx * push * qRatio;
            q.y += ny * push * qRatio;
          }

          // Tangential Friction for Solids & Granular Sand
          const friction = ((p.mat.friction || 0.1) + (q.mat.friction || 0.1)) * 0.5;
          if (friction > 0.05) {
            const tx = -ny;
            const ty = nx;
            const relVt = (q.vx - p.vx) * tx + (q.vy - p.vy) * ty;
            const fImp = relVt * friction * 0.18;
            p.addImpulse(tx * fImp, ty * fImp);
            q.addImpulse(-tx * fImp, -ty * fImp);
          }
        }
      }
    }
  }
  handleContactReactions(p, q) {
    // 1. LAVA + WATER -> Quenches into solid STONE + explosive STEAM
    if ((p.matKey === 'LAVA' && q.matKey === 'WATER') || (p.matKey === 'WATER' && q.matKey === 'LAVA')) {
      const lava = p.matKey === 'LAVA' ? p : q;
      const water = p.matKey === 'WATER' ? p : q;
      lava.setMaterial('STONE', 260);
      water.setMaterial('STEAM', 210);
      water.addImpulse((Math.random() - 0.5) * 2.5, -2.8);
      if (Math.random() < 0.08) {
        this.logEvent('🌋 Magma Quenched by Water → Basalt Stone + Steam!', '#fb923c');
      }
      return;
    }

    // 2. ACID corrodes Metals, Stone, Wood, Jelly, Ice exothermically
    if (p.matKey === 'ACID' || q.matKey === 'ACID') {
      const acid = p.matKey === 'ACID' ? p : q;
      const target = p.matKey === 'ACID' ? q : p;
      const immune = ['ACID', 'GLASS', 'FIRE', 'STEAM', 'NEUTRON', 'PLASMA_POS', 'PLASMA_NEG'];
      if (!immune.includes(target.matKey) && Math.random() < 0.055) {
        target.temp += 65;
        acid.temp += 45;
        acid.potency--;
        if (Math.random() < 0.45) {
          target.setMaterial('STEAM', 160);
        } else {
          target.dead = true;
        }
        if (acid.potency <= 0) acid.dead = true;
        if (Math.random() < 0.08) {
          this.logEvent('🧪 Acid Dissolved Matter Exothermically!', '#84cc16');
        }
        return;
      }
    }

    // 3. Fast NEUTRON + Fissile URANIUM-235 -> Nuclear Fission Chain Reaction!
    if ((p.matKey === 'NEUTRON' && q.matKey === 'URANIUM') || (p.matKey === 'URANIUM' && q.matKey === 'NEUTRON')) {
      const neutron = p.matKey === 'NEUTRON' ? p : q;
      const u235 = p.matKey === 'URANIUM' ? p : q;
      neutron.dead = true;
      const ux = u235.x, uy = u235.y;
      u235.setMaterial('PLASMA_POS', 2200);
      this.triggerShockwave(ux, uy, 115, 11, 320);
      // Emit 2-3 daughter fast neutrons
      const daughters = 2 + (Math.random() < 0.5 ? 1 : 0);
      for (let k = 0; k < daughters; k++) {
        const ang = Math.random() * Math.PI * 2;
        const speed = 4.5 + Math.random() * 2.5;
        this.addParticle(ux + Math.cos(ang) * 7, uy + Math.sin(ang) * 7, 'NEUTRON', {
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed
        });
      }
      this.triggerHaptic(15);
      this.logEvent('☢️ U-235 Fission Event! Daughter Neutrons + Thermal Blast', '#22c55e');
      return;
    }

    // 4. WATER extinguishes burning particles / FIRE
    if ((p.matKey === 'WATER' && (q.burning || q.matKey === 'FIRE')) ||
        (q.matKey === 'WATER' && (p.burning || p.matKey === 'FIRE'))) {
      const water = p.matKey === 'WATER' ? p : q;
      const fire = p.matKey === 'WATER' ? q : p;
      fire.burning = false;
      if (fire.matKey === 'FIRE') fire.setMaterial('STEAM', 130);
      water.temp += 35;
    }
  }

  solveSprings() {
    for (let i = this.springs.length - 1; i >= 0; i--) {
      const s = this.springs[i];
      if (s.dead || s.a.dead || s.b.dead) {
        this.springs.splice(i, 1);
        continue;
      }
      const dx = s.b.x - s.a.x;
      const dy = s.b.y - s.a.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const diff = (dist - s.restLength) / dist;
      s.strain = dist / Math.max(1, s.restLength);

      // Thermal weakening: extreme heat softens or melts structural bonds
      const avgT = (s.a.temp + s.b.temp) * 0.5;
      const heatWeakening = avgT > 400 ? Math.max(0.35, 1 - (avgT - 400) / 1400) : 1.0;

      if (s.breakable && (s.strain > s.maxStrain * heatWeakening || s.a.portalCooldown > 15 || s.b.portalCooldown > 15)) {
        s.dead = true;
        this.springs.splice(i, 1);
        continue;
      }

      // Heat conduction along structural bond
      const dT = (s.b.temp - s.a.temp) * 0.04 * this.params.heatRate;
      s.a.temp += dT;
      s.b.temp -= dT;

      const k = s.stiffness * 0.5;
      const ox = dx * diff * k;
      const oy = dy * diff * k;
      if (!s.a.pinned) {
        s.a.x += ox;
        s.a.y += oy;
      }
      if (!s.b.pinned) {
        s.b.x -= ox;
        s.b.y -= oy;
      }
    }
  }
  solveThermodynamicsAndPhaseChanges(dt) {
    const amb = this.params.ambientTemp;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.dead) {
        this.particles.splice(i, 1);
        continue;
      }

      p.age++;
      if (p.ttl > 0 && p.age >= p.ttl) {
        p.dead = true;
        this.particles.splice(i, 1);
        continue;
      }

      p.temp += (amb - p.temp) * 0.0012 * dt;

      if (p.matKey === 'URANIUM' && Math.random() < 0.0032) {
        const ang = Math.random() * Math.PI * 2;
        this.addParticle(p.x + Math.cos(ang) * 7, p.y + Math.sin(ang) * 7, 'NEUTRON', {
          vx: Math.cos(ang) * 4.5,
          vy: Math.sin(ang) * 4.5
        });
      }

      if (p.mat.flammable && !p.burning && p.temp >= p.mat.ignitionTemp) {
        p.burning = true;
      }
      if (p.burning) {
        p.temp += 14 * dt;
        p.fuel -= 1.2 * dt;
        if (Math.random() < 0.09) {
          this.addParticle(p.x + (Math.random() - 0.5) * 6, p.y - 6, 'FIRE', {
            vx: (Math.random() - 0.5) * 1.2,
            vy: -1.8 - Math.random() * 1.5
          });
        }
        if (p.fuel <= 0 && p.matKey !== 'FIRE') {
          p.dead = true;
          this.particles.splice(i, 1);
          continue;
        }
      }

      if (p.mat.explosive && p.temp >= p.mat.detonationTemp) {
        const ex = p.x, ey = p.y;
        const pwr = p.mat.blastPower || 18;
        p.setMaterial('FIRE', 1600);
        this.triggerHaptic(15);
        this.triggerShockwave(ex, ey, 145, pwr, 420);
        if (Math.random() < 0.25) {
          this.logEvent('💥 C4 Explosive Detonation! Shockwave + Thermal Pulse', '#ef4444');
        }
        continue;
      }

      if (p.matKey === 'ICE' && p.temp > 2) {
        p.setMaterial('WATER', Math.max(5, p.temp));
        for (let s of this.springs) {
          if (s.a === p || s.b === p) s.dead = true;
        }
      } else if (p.matKey === 'WATER') {
        if (p.temp > 102) {
          p.setMaterial('STEAM', Math.max(115, p.temp));
          p.addImpulse((Math.random() - 0.5) * 0.6, -1.1);
        } else if (p.temp < -5) {
          p.setMaterial('ICE', p.temp);
        }
      } else if (p.matKey === 'STEAM' && p.temp < 82) {
        p.setMaterial('WATER', 70);
      } else if (p.matKey === 'LAVA' && p.temp < 580) {
        p.setMaterial('STONE', p.temp);
      }
    }
  }
  integrateAndBoundaries(dt) {
    const W = this.width;
    const H = this.height;
    const mode = this.params.boundaryMode;
    const damping = 0.992;

    let keSum = 0;
    let thSum = 0;
    let solids = 0, liquids = 0, gases = 0;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.dead) continue;

      if (p.mat.phase === 'solid' || p.mat.phase === 'granular') solids++;
      else if (p.mat.phase === 'liquid') liquids++;
      else gases++;

      thSum += Math.max(0, p.temp + 273.15) * p.mass * 0.01;

      if (p.pinned) {
        p.px = p.x;
        p.py = p.y;
        continue;
      }

      let vx = (p.x - p.px) * damping;
      let vy = (p.y - p.py) * damping;

      const speedSq = vx * vx + vy * vy;
      const maxSpeed = p.matKey === 'NEUTRON' ? 13 : 10.5;
      if (speedSq > maxSpeed * maxSpeed) {
        const s = maxSpeed / Math.sqrt(speedSq);
        vx *= s;
        vy *= s;
      }

      keSum += 0.5 * p.mass * (vx * vx + vy * vy);

      p.px = p.x;
      p.py = p.y;
      p.x += vx * dt;
      p.y += vy * dt;

      const r = p.radius;
      if (mode === 'wrap') {
        if (p.x < r) { p.x += W - r * 2; p.px = p.x - vx; }
        else if (p.x > W - r) { p.x -= W - r * 2; p.px = p.x - vx; }
        if (p.y < r) { p.y += H - r * 2; p.py = p.y - vy; }
        else if (p.y > H - r) { p.y -= H - r * 2; p.py = p.y - vy; }
      } else {
        const bounce = 0.45;
        const floorFriction = 0.88;
        if (p.x < r) {
          p.x = r;
          p.px = p.x + vx * bounce;
          if (mode === 'cryo_walls') p.temp += (-120 - p.temp) * 0.15;
        } else if (p.x > W - r) {
          p.x = W - r;
          p.px = p.x + vx * bounce;
          if (mode === 'cryo_walls') p.temp += (-120 - p.temp) * 0.15;
        }
        if (p.y < r) {
          p.y = r;
          p.py = p.y + vy * bounce;
          if (mode === 'cryo_walls') p.temp += (-120 - p.temp) * 0.15;
        } else if (p.y > H - r) {
          p.y = H - r;
          p.py = p.y + vy * bounce;
          p.px = p.x - vx * floorFriction;
          if (mode === 'heated_floor') {
            p.temp += (620 - p.temp) * 0.12;
          } else if (mode === 'cryo_walls') {
            p.temp += (-120 - p.temp) * 0.15;
          }
        }
      }
    }

    let peSum = 0;
    for (let i = 0; i < this.springs.length; i++) {
      const s = this.springs[i];
      const diff = (s.strain - 1) * s.restLength;
      peSum += 0.5 * s.stiffness * diff * diff;
    }

    this.energyStats.kinetic = keSum;
    this.energyStats.thermal = thSum;
    this.energyStats.potential = peSum;
    this.phaseCounts.solid = solids;
    this.phaseCounts.liquid = liquids;
    this.phaseCounts.gas = gases;
  }

  step() {
    const substeps = 2;
    const dt = (this.params.timeScale || 1.0) / substeps;

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.22 + 3;
      sw.alpha -= 0.06;
      if (sw.alpha <= 0 || sw.r >= sw.maxR) this.shockwaves.splice(i, 1);
    }
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].alpha -= 0.16;
      if (this.lightningArcs[i].alpha <= 0) this.lightningArcs.splice(i, 1);
    }

    for (let s = 0; s < substeps; s++) {
      this.buildSpatialGrid();
      this.solveFieldsAndPortals(dt);
      this.solvePressurizedBodies(dt);
      this.solvePairwiseInteractions(dt);
      this.solveSprings();
      this.solveSprings();
      this.integrateAndBoundaries(dt);
    }
    this.solveThermodynamicsAndPhaseChanges(this.params.timeScale || 1.0);
  }
}








