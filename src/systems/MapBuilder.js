import * as THREE from 'three';

// 2D game coords (0-800, 0-580) → 3D world (centered on origin, XZ plane)
function p(x2d, y2d, yHeight = 0) {
  return new THREE.Vector3(x2d - 400, yHeight, y2d - 290);
}

// Time-of-day colour palettes
function timeColors(t) {
  const P = {
    night:    { ground: 0x0d1020, ground2: 0x131830, tree: 0x1a2a1a, water: 0x0d1a2d, stone: 0x2a2a3a },
    midnight: { ground: 0x05080f, ground2: 0x0a1020, tree: 0x0d1a0d, water: 0x060d1a, stone: 0x1a1a2a },
    dawn:     { ground: 0x2a1a10, ground2: 0x3a2a18, tree: 0x1a2a14, water: 0x1a2040, stone: 0x2a2830 },
    morning:  { ground: 0x3a4c28, ground2: 0x4a5c32, tree: 0x2a4218, water: 0x243860, stone: 0x483c30 },
    midday:   { ground: 0x4a6030, ground2: 0x5a7038, tree: 0x305020, water: 0x2a4870, stone: 0x504840 },
  };
  return P[t] || P.morning;
}

// ── geometry factories ──────────────────────────────────────────────────────

function mat(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, ...opts });
}

function addGround(group, color, wx = 900, wz = 700) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(wx, wz),
    mat(color)
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  group.add(mesh);
}

// Flat raised slab — paths, clearings, dirt patches
function addSlab(group, cx2d, cy2d, w2d, h2d, color, yOff = 0.5) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w2d, 1, h2d),
    mat(color)
  );
  const pos = p(cx2d, cy2d, yOff);
  mesh.position.copy(pos);
  group.add(mesh);
}

// Ellipse slab approximated with CylinderGeometry (flat disk)
function addDisk(group, cx2d, cy2d, rx, rz, color, yOff = 0.5) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 1, 32),
    mat(color)
  );
  mesh.scale.set(rx, 1, rz);
  mesh.position.copy(p(cx2d, cy2d, yOff));
  group.add(mesh);
}

// Box building
function addBox(group, cx2d, cy2d, w, h, d, color, yBase = 0) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mat(color)
  );
  mesh.position.copy(p(cx2d, cy2d, yBase + h / 2));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

// Pyramid roof
function addRoof(group, cx2d, cy2d, w, d, h, color, yBase) {
  const mesh = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.72, h, 4),
    mat(color)
  );
  mesh.rotation.y = Math.PI / 4;
  mesh.position.copy(p(cx2d, cy2d, yBase + h / 2));
  mesh.castShadow = true;
  group.add(mesh);
}

// Full den/building (box + roof)
function addBuilding(group, x2d, y2d, w, h2d, wallH, wallColor, roofColor) {
  const cx = x2d + w / 2, cy = y2d + h2d / 2;
  addBox(group, cx, cy, w, wallH, h2d, wallColor);
  addRoof(group, cx, cy, w, h2d, wallH * 0.55, roofColor, wallH);
}

// Standard tree
function addTree(group, x2d, y2d, treeColor, scale = 1) {
  const trunkH = 22 * scale;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(4 * scale, 5 * scale, trunkH, 7),
    mat(0x4a3520)
  );
  trunk.position.copy(p(x2d, y2d, trunkH / 2));
  trunk.castShadow = true;

  const canopyH = 38 * scale;
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(17 * scale, canopyH, 8),
    mat(treeColor)
  );
  canopy.position.copy(p(x2d, y2d, trunkH + canopyH / 2 - 2));
  canopy.castShadow = true;

  const canopy2 = new THREE.Mesh(
    new THREE.ConeGeometry(13 * scale, 26 * scale, 8),
    mat(treeColor)
  );
  canopy2.position.copy(p(x2d, y2d, trunkH + canopyH * 0.55));

  group.add(trunk, canopy, canopy2);
}

// Large great-oak tree
function addBigTree(group, x2d, y2d, treeColor) {
  addTree(group, x2d, y2d, treeColor, 1.8);
}

// Rock/stone
function addRock(group, cx2d, cy2d, rx, rz, color) {
  const mesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 0),
    mat(color)
  );
  mesh.scale.set(rx, rx * 0.55, rz);
  mesh.position.copy(p(cx2d, cy2d, rx * 0.3));
  mesh.rotation.y = Math.random() * Math.PI;
  group.add(mesh);
}

// ── map builders ────────────────────────────────────────────────────────────

function buildCamp(group, sky, col) {
  addDisk(group, 400, 310, 220, 150, sky.ground2);

  const dens = [
    { x: 80,  y: 60,  w: 120, h: 80,  label: 'Leader Den' },
    { x: 560, y: 50,  w: 140, h: 90,  label: 'Medicine Den' },
    { x: 40,  y: 300, w: 100, h: 120, label: 'Warriors Den' },
    { x: 640, y: 260, w: 110, h: 100, label: 'Nursery' },
    { x: 200, y: 450, w: 130, h: 80,  label: 'Apprentice Den' },
    { x: 450, y: 460, w: 120, h: 80,  label: 'Elders Den' },
  ];
  dens.forEach(d => {
    addBuilding(group, d.x, d.y, d.w, d.h, 45, sky.stone, 0x4a3828);
    col.push({ x: d.x, y: d.y, w: d.w, h: d.h });
  });

  // Fresh-kill pile — flat disk with a small mound
  addDisk(group, 400, 350, 30, 20, 0x3a2a14);
  addBox(group, 400, 350, 16, 6, 12, 0x2a1a0c);

  // Perimeter trees
  for (let i = 0; i < 10; i++) {
    const tx = 30 + (i % 5) * 150;
    const ty = i < 5 ? 10 : 560;
    addTree(group, tx, ty, sky.tree);
  }
  for (let i = 0; i < 4; i++) {
    addTree(group, 10, 80 + i * 110, sky.tree);
    addTree(group, 790, 80 + i * 110, sky.tree);
  }
}

function buildForest(group, sky, col) {
  // Path
  addSlab(group, 130, 290, 100, 580, sky.ground2);

  // Tree grid
  for (let row = 0; row < 5; row++) {
    for (let col2 = 0; col2 < 8; col2++) {
      const tx = 20 + col2 * 100;
      const ty = 20 + row * 110;
      if (tx < 60 || tx > 200) {
        addTree(group, tx, ty, sky.tree);
        col.push({ x: tx - 14, y: ty, w: 28, h: 30 });
      }
    }
  }

  // River
  addSlab(group, 420, 290, 40, 580, sky.water);
  // Subtle water shimmer — second layer slightly lighter
  addSlab(group, 420, 290, 36, 576, sky.water, 1.5);

  // Stepping stones
  const stoneYs = [80, 200, 320, 420];
  stoneYs.forEach(sy => {
    addRock(group, 420, sy, 18, 12, 0x605040);
  });

  // River collision (gaps at stepping stones)
  const gapHalf = 18;
  let prevY = 0;
  stoneYs.forEach(sy => {
    const segH = (sy - gapHalf) - prevY;
    if (segH > 0) col.push({ x: 400, y: prevY, w: 40, h: segH });
    prevY = sy + gapHalf;
  });
  if (prevY < 580) col.push({ x: 400, y: prevY, w: 40, h: 580 - prevY });
}

function buildFourtrees(group, sky, col) {
  addDisk(group, 400, 320, 240, 160, sky.ground2);

  const oaks = [
    { x: 100, y: 80  }, { x: 700, y: 80  },
    { x: 100, y: 500 }, { x: 700, y: 500 },
  ];
  oaks.forEach(o => {
    addBigTree(group, o.x, o.y, sky.tree);
    col.push({ x: o.x - 22, y: o.y - 10, w: 44, h: 40 });
  });

  // Meeting rock
  addRock(group, 400, 250, 48, 30, sky.stone);

  // Moonlight pool — flat glowing disk
  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(180, 180, 0.5, 32),
    new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.04 })
  );
  glow.position.copy(p(400, 290, 0.3));
  group.add(glow);
}

function buildMoonstone(group, sky, col) {
  // Cave walls — dark outer shell
  addSlab(group, 400, 290, 900, 700, 0x080c18, -0.1);
  // Cave floor ellipse
  addDisk(group, 400, 330, 260, 160, sky.ground);

  // Moonstone crystal
  const crystalMat = new THREE.MeshLambertMaterial({
    color: 0xaad8ff,
    emissive: 0x3060c0,
    emissiveIntensity: 0.6,
    transparent: true,
    opacity: 0.92,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(28, 0), crystalMat);
  crystal.position.copy(p(400, 270, 28));
  crystal.rotation.y = Math.PI / 6;
  group.add(crystal);

  // Inner glow core
  const coreMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    emissive: 0xaaccff,
    emissiveIntensity: 1,
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(12, 1), coreMat);
  core.position.copy(p(400, 270, 28));
  group.add(core);

  // Point light inside moonstone
  const crystalLight = new THREE.PointLight(0x6090ff, 2.5, 280);
  crystalLight.position.copy(p(400, 270, 40));
  group.add(crystalLight);

  // Stalactites
  for (let i = 0; i < 12; i++) {
    const sx = 40 + i * 62;
    const sh = 40 + (i % 3) * 15;
    const st = new THREE.Mesh(
      new THREE.ConeGeometry(9, sh, 6),
      mat(sky.stone)
    );
    st.rotation.z = Math.PI; // pointing down
    st.position.copy(p(sx, 0, sh / 2));
    group.add(st);
  }

  // Wall colliders
  col.push({ x: 0, y: 0, w: 800, h: 30 });
  col.push({ x: 0, y: 550, w: 800, h: 30 });
  col.push({ x: 0, y: 0, w: 60, h: 580 });
  col.push({ x: 740, y: 0, w: 60, h: 580 });
}

function buildTwolegArea(group, sky, col) {
  addSlab(group, 400, 290, 900, 700, sky.ground2);

  // Thunderpath (road)
  addSlab(group, 400, 235, 900, 70, 0x252530, 1);
  // Center line — thin bright strip
  addSlab(group, 400, 235, 900, 2, 0xdddd00, 1.5);

  col.push({ x: 0, y: 200, w: 800, h: 70 });

  const houses = [
    { x: 100, y: 20,  w: 140, h: 100 },
    { x: 450, y: 20,  w: 160, h: 110 },
    { x: 120, y: 330, w: 130, h: 90  },
    { x: 500, y: 330, w: 150, h: 100 },
  ];
  houses.forEach(h => {
    addBuilding(group, h.x, h.y, h.w, h.h, 55, 0x7c5840, 0x5a3828);
    col.push({ x: h.x, y: h.y, w: h.w, h: h.h });
  });

  // Barn
  addBuilding(group, 580, 280, 120, 90, 65, 0x8b4513, 0x5a2a0a);

  // Forest edge left
  for (let i = 0; i < 4; i++) {
    addTree(group, 20, 60 + i * 110, sky.tree);
    addTree(group, 50, 100 + i * 110, sky.tree);
    col.push({ x: 0, y: 0, w: 80, h: 580 });
  }
}

// ── public API ──────────────────────────────────────────────────────────────

export function buildMap(app, setting, timeOfDay) {
  const sky = timeColors(timeOfDay);
  const group = app.sceneGroup;
  const col = [];

  addGround(group, sky.ground);

  switch (setting) {
    case 'thunderclan-camp':  buildCamp(group, sky, col); break;
    case 'forest':            buildForest(group, sky, col); break;
    case 'fourtrees':         buildFourtrees(group, sky, col); break;
    case 'moonstone':         buildMoonstone(group, sky, col); break;
    case 'twoleg-territory':  buildTwolegArea(group, sky, col); break;
    default:                  buildCamp(group, sky, col);
  }

  return col;
}
