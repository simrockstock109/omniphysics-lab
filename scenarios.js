/**
 * OmniPhysics Lab — Curated Multi-Physics Scenarios
 * Each scenario showcases multiple coupled physics systems interacting dynamically.
 */

const SCENARIOS = {
  /**
   * 1. Ultimate Chaos: All 10 Physics Systems Interacting Simultaneously
   */
  kitchen_sink(world) {
    world.clear();
    world.resetParams();
    const W = world.width;
    const H = world.height;
    const S = Math.max(0.62, Math.min(1.0, Math.min(W / 760, H / 520)));

    world.params.gravityX = 0;
    world.params.gravityY = 9.8;
    world.params.magneticBz = 1.2;
    world.params.boundaryMode = 'solid';

    // 1. Suspension Rope Bridge in Center
    const bridgeY = H * 0.54;
    const leftX = W * 0.23;
    const rightX = W * 0.67;
    const planks = Math.max(10, Math.min(18, Math.floor((rightX - leftX) / 15)));
    let prevNode = null;
    for (let i = 0; i <= planks; i++) {
      const t = i / planks;
      const x = leftX + (rightX - leftX) * t;
      const pinned = (i === 0 || i === planks);
      const node = world.addParticle(x, bridgeY, 'WOOD', { pinned });
      if (prevNode && node) {
        world.addSpring(prevNode, node, { stiffness: 0.88, maxStrain: 2.1 });
      }
      prevNode = node;
    }

    // 2. Pressurized PV=nRT Gas Balloons floating/bouncing above bridge
    world.spawnGasBalloon(W * 0.36, H * 0.32, Math.round(28 * S), 16, 1.3);
    world.spawnGasBalloon(W * 0.54, H * 0.27, Math.round(30 * S), 16, 1.45);

    // 3. Soft-Body Jelly Cube & Wooden Crate on bridge
    const boxCols = W < 500 ? 3 : 4;
    world.spawnLatticeBlock(W * 0.42, bridgeY - 32, boxCols, boxCols, 11, 'JELLY', { stiffness: 0.55, maxStrain: 2.4 });
    world.spawnLatticeBlock(W * 0.57, bridgeY - 28, 3, 3, 11, 'WOOD', { stiffness: 0.85, maxStrain: 1.9 });

    // 4. Left Basin: Cool SPH Water Ocean + Floating Ice Block
    world.spawnFluidBlob(W * 0.14, H * 0.73, Math.round(68 * S), 'WATER', 11);
    world.spawnLatticeBlock(W * 0.14, H * 0.56, boxCols, 3, 11, 'ICE', { stiffness: 0.8, maxStrain: 1.7 });

    // 5. Right Basin: Hot Magma Pool & C4 Explosive Charge
    world.spawnFluidBlob(W * 0.84, H * 0.78, Math.round(52 * S), 'LAVA', 12);
    world.spawnLatticeBlock(W * 0.72, H * 0.78, 3, 3, 11, 'C4', { stiffness: 0.75, maxStrain: 1.7 });

    // 6. Tearable Cloth Banner top left
    const clothCols = W < 500 ? 7 : 11;
    world.spawnCloth(W * 0.18, H * 0.12, clothCols, 5, 12, true);

    // 7. Linked Wormhole Pair (Top-Right to Bottom-Left)
    world.wormholes.push({
      x1: W * 0.84, y1: H * 0.24,
      x2: W * 0.18, y2: H * 0.38,
      r: Math.round(26 * Math.max(0.8, S)), color1: '#c084fc', color2: '#38bdf8'
    });

    // 8. Charged Plasma Stream near magnetic field
    for (let i = 0; i < 16; i++) {
      world.addParticle(W * 0.78 + (Math.random() - 0.5) * 30, H * 0.15 + (Math.random() - 0.5) * 22,
        i % 2 === 0 ? 'PLASMA_POS' : 'PLASMA_NEG', { vx: -2.5, vy: 1.5 });
    }

    world.logEvent('Loaded Ultimate Multi-Physics Sandbox', '#38bdf8');
  },

  /**
   * 2. Thermodynamics: Magma Eruption vs. Ice Glacier & Ocean
   */
  volcano_glacier(world) {
    world.clear();
    world.resetParams();
    const W = world.width;
    const H = world.height;
    const S = Math.max(0.62, Math.min(1.0, Math.min(W / 760, H / 520)));

    world.params.gravityX = 0;
    world.params.gravityY = 9.8;
    world.params.heatRate = 1.6;
    world.params.boundaryMode = 'solid';

    // Volcanic Stone Cone on Left
    const coneSteps = W < 500 ? 7 : 10;
    const stepX = Math.min(9, (W * 0.14) / coneSteps);
    for (let i = 0; i < coneSteps; i++) {
      world.addParticle(W * 0.27 + i * stepX, H - 15 - i * 13, 'STONE', { pinned: true, radius: 8.5 });
      world.addParticle(W * 0.05 + (coneSteps - 1 - i) * stepX, H - 15 - i * 13, 'STONE', { pinned: true, radius: 8.5 });
    }

    // Erupting Hot Magma inside crater
    world.spawnFluidBlob(W * 0.20, H * 0.76, Math.round(64 * S), 'LAVA', 11.5);

    // Massive Crystalline Ice Glacier Shelf in Middle-Right
    const gCols1 = W < 500 ? 5 : 8;
    const gCols2 = W < 500 ? 4 : 7;
    world.spawnLatticeBlock(W * 0.54, H * 0.52, gCols1, 4, 12, 'ICE', { stiffness: 0.85, maxStrain: 1.75 });
    world.spawnLatticeBlock(W * 0.74, H * 0.65, gCols2, 4, 12, 'ICE', { stiffness: 0.85, maxStrain: 1.75 });

    // Deep Water Ocean on Right with Floating Flammable Oil Slick
    world.spawnFluidBlob(W * 0.78, H * 0.82, Math.round(80 * S), 'WATER', 11);
    world.spawnFluidBlob(W * 0.61, H * 0.76, Math.round(36 * S), 'OIL', 11);

    // Pressurized Balloon suspended above volcano to expand from convective steam
    world.spawnRope(W * 0.22, H * 0.12, W * 0.22, H * 0.25, 6, 'STEEL', true, false);
    world.spawnGasBalloon(W * 0.22, H * 0.34, Math.round(30 * Math.max(0.75, S)), 16, 1.25);

    world.logEvent('Thermodynamics: Lava + Ice + Water + Oil Phase Coupling', '#fb923c');
  },
  /**
   * 3. Structural & SPH: Suspension Bridge vs. Flood & Meteor Strike
   */
  bridge_meteor(world) {
    world.clear();
    world.resetParams();
    const W = world.width;
    const H = world.height;
    const S = Math.max(0.62, Math.min(1.0, Math.min(W / 760, H / 520)));

    world.params.gravityX = 0;
    world.params.gravityY = 9.8;

    // Two Stone Bridge Towers
    const leftTowerX = W * 0.18;
    const rightTowerX = W * 0.82;
    const deckY = H * 0.58;

    for (let y = deckY - 85; y <= H - 15; y += 14) {
      world.addParticle(leftTowerX, y, 'STONE', { pinned: true, radius: 8 });
      world.addParticle(rightTowerX, y, 'STONE', { pinned: true, radius: 8 });
    }

    // Suspension Deck & Cables
    const segments = Math.max(12, Math.min(24, Math.floor((rightTowerX - leftTowerX) / 16)));
    const deckNodes = [];
    const cableNodes = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = leftTowerX + (rightTowerX - leftTowerX) * t;
      const sag = Math.sin(t * Math.PI) * 52;
      const pinned = (i === 0 || i === segments);

      const dNode = world.addParticle(x, deckY, 'WOOD', { pinned });
      const cNode = world.addParticle(x, deckY - 82 + sag, 'STEEL', { pinned });
      deckNodes.push(dNode);
      cableNodes.push(cNode);

      if (i > 0) {
        world.addSpring(deckNodes[i - 1], dNode, { stiffness: 0.9, maxStrain: 1.95 });
        world.addSpring(cableNodes[i - 1], cNode, { stiffness: 0.95, maxStrain: 2.35 });
      }
      // Vertical suspender cable
      world.addSpring(cNode, dNode, { stiffness: 0.75, maxStrain: 2.1 });
    }

    // Brittle Glass Greenhouse & Soft Jelly Cargo on Bridge Deck
    const cCols = W < 500 ? 3 : 5;
    world.spawnLatticeBlock(W * 0.43, deckY - 30, cCols, 3, 11, 'GLASS', { stiffness: 0.9, maxStrain: 1.38 });
    world.spawnLatticeBlock(W * 0.60, deckY - 30, Math.min(4, cCols), 3, 11, 'JELLY', { stiffness: 0.6, maxStrain: 2.3 });

    // River Water Below Bridge
    world.spawnFluidBlob(W * 0.5, H * 0.83, Math.round(85 * S), 'WATER', 11.5);

    // Incoming Superheated Meteor (Stone + Magma Core) with high velocity
    const mSize = W < 500 ? 3 : 4;
    world.spawnLatticeBlock(W * 0.16, H * 0.16, mSize, mSize, 11, 'STONE', {
      temp: 1400, vx: 5.8 * Math.max(0.75, S), vy: 4.5, stiffness: 0.92, maxStrain: 1.85
    });

    world.logEvent('Meteor Strike Incoming on Suspension Bridge!', '#f87171');
  },

  /**
   * 4. Gas Law (PV=nRT): Heated Pressure Balloons & Steam Kettle
   */
  steam_balloon(world) {
    world.clear();
    world.resetParams();
    const W = world.width;
    const H = world.height;
    const S = Math.max(0.65, Math.min(1.0, Math.min(W / 760, H / 520)));

    world.params.gravityY = 9.0;
    world.params.boundaryMode = 'heated_floor';
    world.params.heatRate = 1.8;

    // Steel Kettle Chamber over Geothermal Heated Floor
    const kx1 = W * 0.25, kx2 = W * 0.75;
    for (let y = H * 0.58; y < H - 12; y += 13) {
      world.addParticle(kx1, y, 'STEEL', { pinned: true, radius: 7 });
      world.addParticle(kx2, y, 'STEEL', { pinned: true, radius: 7 });
    }

    // Water Pool at bottom that will boil into Steam jets
    world.spawnFluidBlob(W * 0.5, H * 0.84, Math.round(64 * S), 'WATER', 11);

    // Three Pressurized Gas Balloons of varying moles inside & above thermal plume
    world.spawnGasBalloon(W * 0.41, H * 0.62, Math.round(28 * S), 16, 1.35);
    world.spawnGasBalloon(W * 0.59, H * 0.54, Math.round(31 * S), 18, 1.55);
    world.spawnGasBalloon(W * 0.50, H * 0.32, Math.round(33 * S), 18, 1.15);

    // Ice Lid resting on top of kettle pillars
    const lidCols = Math.max(6, Math.min(11, Math.floor((kx2 - kx1) / 16)));
    world.spawnLatticeBlock(W * 0.5, H * 0.46, lidCols, 2, 12, 'ICE', { stiffness: 0.85, maxStrain: 1.75 });

    world.logEvent('Geothermal Floor (600°C) Boiling Water & Expanding PV=nRT Balloons', '#fb923c');
  },

  /**
   * 5. Electromagnetism: Cyclotron Plasma, Lightning Arcs & Conductors
   */
  electromagnetic(world) {
    world.clear();
    world.resetParams();
    const W = world.width;
    const H = world.height;
    const S = Math.max(0.65, Math.min(1.0, Math.min(W / 640, H / 520)));

    world.params.gravityY = 0.0; // Zero-G Tokamak Chamber
    world.params.gravityX = 0.0;
    world.params.magneticBz = 2.8;
    world.params.coulombKe = 1.8;

    // Two Magnetic Dipole Coils
    world.singularities.push({ x: W * 0.28, y: H * 0.5, type: 'magnet', strength: 85 });
    world.singularities.push({ x: W * 0.72, y: H * 0.5, type: 'magnet', strength: -85 });

    // Conductive Steel Electrode Rods top and bottom
    const segs = Math.max(10, Math.min(16, Math.floor((W * 0.38) / 14)));
    world.spawnRope(W * 0.31, H * 0.2, W * 0.69, H * 0.2, segs, 'STEEL', true, true);
    world.spawnRope(W * 0.31, H * 0.8, W * 0.69, H * 0.8, segs, 'STEEL', true, true);

    // High-velocity Positive & Negative Plasma Beams injecting into magnetic bottle
    for (let i = 0; i < 42; i++) {
      const ang = (i / 42) * Math.PI * 2;
      const r = (55 + (i % 3) * 26) * S;
      const isPos = i % 2 === 0;
      world.addParticle(
        W * 0.5 + Math.cos(ang) * r,
        H * 0.5 + Math.sin(ang) * r,
        isPos ? 'PLASMA_POS' : 'PLASMA_NEG',
        { vx: -Math.sin(ang) * 4.5, vy: Math.cos(ang) * 4.5 }
      );
    }

    world.logEvent('Zero-G Tokamak: Lorentz Cyclotron Orbits & Conductive Arcs', '#c084fc');
  },
  /**
   * 6. Relativistic Tidal Forces: Black Hole Spaghettification of Soft Bodies
   */
  black_hole(world) {
    world.clear();
    world.resetParams();
    const W = world.width;
    const H = world.height;
    const S = Math.max(0.62, Math.min(1.0, Math.min(W / 620, H / 520)));

    world.params.gravityY = 0.0;
    world.params.gravityX = 0.0;
    world.params.magneticBz = 0.8;

    // Central Gravitational Singularity
    world.singularities.push({
      x: W * 0.5,
      y: H * 0.5,
      type: 'black_hole',
      strength: 520 * S,
      horizonRadius: Math.round(20 * Math.max(0.8, S))
    });

    // Orbiting Soft-Body Jelly Cubes & Pressurized Balloons (will experience tidal spaghettification)
    const bCols = W < 500 ? 3 : 4;
    world.spawnLatticeBlock(W * 0.22, H * 0.42, bCols, bCols, 11, 'JELLY', {
      vx: 1.1, vy: -3.1, stiffness: 0.45, maxStrain: 2.0
    });
    world.spawnLatticeBlock(W * 0.78, H * 0.58, bCols, bCols, 11, 'ICE', {
      vx: -1.1, vy: 3.1, stiffness: 0.55, maxStrain: 1.75
    });
    world.spawnGasBalloon(W * 0.5, H * 0.22, Math.round(27 * Math.max(0.8, S)), 16, 1.3);

    // Accretion Disk of Water, Sand & Plasma
    for (let i = 0; i < 56; i++) {
      const ang = (i / 56) * Math.PI * 2;
      const dist = (108 + (i % 4) * 20) * S;
      const speed = Math.sqrt((520 * S) / dist) * 1.45;
      const mats = ['SAND', 'WATER', 'PLASMA_POS', 'LAVA'];
      world.addParticle(
        W * 0.5 + Math.cos(ang) * dist,
        H * 0.5 + Math.sin(ang) * dist,
        mats[i % mats.length],
        { vx: -Math.sin(ang) * speed, vy: Math.cos(ang) * speed }
      );
    }

    world.logEvent('Black Hole Singularity: Tidal Spaghettification & Accretion Disk', '#c084fc');
  },

  /**
   * 7. Reactions: Acid Vat, Gunpowder Fuse & Fission Chain Reaction
   */
  chemical_nuclear(world) {
    world.clear();
    world.resetParams();
    const W = world.width;
    const H = world.height;
    const S = Math.max(0.62, Math.min(1.0, Math.min(W / 760, H / 520)));

    world.params.gravityY = 9.8;
    world.params.boundaryMode = 'solid';

    // Left Vat: Corrosive Acid Pool eating through a Steel Bridge
    for (let y = H * 0.55; y < H - 12; y += 13) {
      world.addParticle(W * 0.34, y, 'GLASS', { pinned: true, radius: 7 });
    }
    world.spawnFluidBlob(W * 0.17, H * 0.80, Math.round(56 * S), 'ACID', 11.5);
    world.spawnLatticeBlock(W * 0.17, H * 0.62, W < 500 ? 4 : 6, 2, 11, 'STEEL', { stiffness: 0.88, maxStrain: 1.9 });

    // Middle Chamber: C4 Explosive Stack + Flammable Oil + Magma Drop Ignition
    const c4Size = W < 500 ? 3 : 4;
    world.spawnLatticeBlock(W * 0.50, H * 0.76, c4Size, c4Size, 11, 'C4', { stiffness: 0.78, maxStrain: 1.7 });
    world.spawnFluidBlob(W * 0.50, H * 0.60, Math.round(22 * Math.max(0.8, S)), 'OIL', 11);
    world.addParticle(W * 0.50, H * 0.30, 'LAVA', { vy: 2.0 });

    // Right Chamber: Subcritical Uranium-235 Pile + Fast Neutron Trigger
    for (let y = H * 0.55; y < H - 12; y += 13) {
      world.addParticle(W * 0.66, y, 'STONE', { pinned: true, radius: 8 });
    }
    world.spawnLatticeBlock(W * 0.83, H * 0.76, W < 500 ? 4 : 5, 4, 13, 'URANIUM', { stiffness: 0.7, maxStrain: 2.1 });
    // Incoming Neutron beam
    world.addParticle(W * 0.83, H * 0.30, 'NEUTRON', { vy: 5.0 });
    world.addParticle(W * 0.81, H * 0.26, 'NEUTRON', { vy: 5.0 });

    world.logEvent('Chemical & Nuclear Lab: Acid Corrosion + C4 Blast + U-235 Fission', '#4ade80');
  },

  /**
   * 8. Topology & Aero: Wormhole Portal Loop & Tornado Vortex
   */
  wormhole_vortex(world) {
    world.clear();
    world.resetParams();
    const W = world.width;
    const H = world.height;
    const S = Math.max(0.65, Math.min(1.0, Math.min(W / 760, H / 520)));

    world.params.gravityY = 9.8;
    world.params.windForce = 2.5;

    const pRadius = Math.round(32 * Math.max(0.78, S));
    // Two Linked Wormhole Pairs creating a perpetual waterfall accelerator & cross-chamber teleporter
    world.wormholes.push({
      x1: W * 0.28, y1: H * 0.84,
      x2: W * 0.28, y2: H * 0.18,
      r: pRadius, color1: '#38bdf8', color2: '#c084fc'
    });
    world.wormholes.push({
      x1: W * 0.72, y1: H * 0.84,
      x2: W * 0.72, y2: H * 0.18,
      r: pRadius, color1: '#fb923c', color2: '#4ade80'
    });

    // Funnel Guides into bottom wormholes
    const fSteps = W < 500 ? 5 : 7;
    for (let i = 0; i < fSteps; i++) {
      world.addParticle(W * 0.14 + i * 10 * S, H * 0.65 + i * 9, 'STEEL', { pinned: true, radius: 7 });
      world.addParticle(W * 0.42 - i * 10 * S, H * 0.65 + i * 9, 'STEEL', { pinned: true, radius: 7 });
    }

    // Water, Sand, and Tearable Cloth falling into the wormhole loop
    world.spawnFluidBlob(W * 0.28, H * 0.44, Math.round(52 * S), 'WATER', 11);
    world.spawnFluidBlob(W * 0.72, H * 0.44, Math.round(45 * S), 'SAND', 11);
    world.spawnCloth(W * 0.50, H * 0.25, W < 500 ? 7 : 10, 6, 12, true);

    world.logEvent('Topological Wormhole Portals & Aerodynamic Wind Stream', '#22d3ee');
  }
};


