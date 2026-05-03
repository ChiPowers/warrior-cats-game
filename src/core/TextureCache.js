import * as THREE from 'three';
import { CAT_DEFS } from '../data/sprites.js';

const SIZE = 128;

export class TextureCache {
  constructor() {
    this._textures = {};
    this._canvases = {};
    this._build();
  }

  get(key) { return this._textures[key] || this._textures['firestar']; }
  getCanvas(key) { return this._canvases[key] || this._canvases['firestar']; }

  _build() {
    for (const [key, def] of Object.entries(CAT_DEFS)) {
      const canvas = document.createElement('canvas');
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext('2d');
      drawCat(ctx, def);
      this._canvases[key] = canvas;
      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      this._textures[key] = tex;
    }
  }
}

// ── colour helpers ──────────────────────────────────────────────────────────

function hexStr(h) { return parseInt(h.replace('#', ''), 16); }

function lighten(c, a) {
  return ((Math.min(255, ((c >> 16) & 0xff) + a) << 16) |
          (Math.min(255, ((c >>  8) & 0xff) + a) <<  8) |
           Math.min(255,  (c        & 0xff) + a));
}
function darken(c, a) {
  return ((Math.max(0, ((c >> 16) & 0xff) - a) << 16) |
          (Math.max(0, ((c >>  8) & 0xff) - a) <<  8) |
           Math.max(0,  (c        & 0xff) - a));
}
function css(hex, alpha = 1) {
  const r = (hex >> 16) & 0xff, g = (hex >> 8) & 0xff, b = hex & 0xff;
  return alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
}

// Seeded random so fur strokes are deterministic per cat
function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 0x100000000; };
}

// ── drawing helpers ─────────────────────────────────────────────────────────

function ellipse(ctx, cx, cy, rx, ry, rot = 0) {
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}

// ── main cat painter ────────────────────────────────────────────────────────

function drawCat(ctx, def) {
  const body    = hexStr(def.body);
  const eyeC    = hexStr(def.eye);
  const tail    = hexStr(def.tailColor    || def.body);
  const belly   = def.bellyColor   ? hexStr(def.bellyColor)   : lighten(body, 35);
  const marking = def.markingColor ? hexStr(def.markingColor) : null;
  const pattern = def.pattern || 'solid';
  const rng     = makeRng(body);

  const hi  = lighten(body, 55);
  const lo  = darken(body, 45);
  const mid = lighten(body, 20);
  const tailHi = lighten(tail, 50);

  // ── tail (drawn first, behind body) ──────────────────────────────────────
  ctx.save();
  ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.strokeStyle = css(tail);
  ctx.beginPath();
  ctx.moveTo(80, 104); ctx.bezierCurveTo(108, 86, 116, 54, 92, 28);
  ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = css(tailHi, 0.55);
  ctx.beginPath();
  ctx.moveTo(78, 101); ctx.bezierCurveTo(106, 83, 113, 51, 89, 25);
  ctx.stroke();
  // Tail tip tuft
  ctx.lineWidth = 14; ctx.strokeStyle = css(lighten(tail, 30));
  ctx.beginPath(); ctx.moveTo(92, 28); ctx.lineTo(90, 22); ctx.stroke();
  ctx.restore();

  // ── hind legs ────────────────────────────────────────────────────────────
  const legGrad = ctx.createLinearGradient(36, 98, 92, 118);
  legGrad.addColorStop(0, css(mid));
  legGrad.addColorStop(1, css(lo));
  ctx.fillStyle = legGrad;
  ellipse(ctx, 46, 108, 11, 13, -0.12);
  ellipse(ctx, 82, 108, 11, 13,  0.12);

  // ── body ─────────────────────────────────────────────────────────────────
  const bodyGrad = ctx.createRadialGradient(52, 74, 6, 64, 88, 36);
  bodyGrad.addColorStop(0,   css(hi));
  bodyGrad.addColorStop(0.45, css(mid));
  bodyGrad.addColorStop(1,   css(lo));
  ctx.fillStyle = bodyGrad;
  ellipse(ctx, 64, 88, 30, 28);

  // Belly
  ctx.fillStyle = css(belly, 0.62);
  ellipse(ctx, 64, 92, 17, 20);

  // Body markings
  if (marking !== null) {
    ctx.fillStyle = css(marking, 0.38);
    if (pattern === 'tabby') {
      ctx.fillRect(53, 70, 4, 22); ctx.fillRect(62, 68, 4, 24); ctx.fillRect(71, 70, 4, 22);
    } else if (pattern === 'spotted') {
      [[-14, 78, 6], [8, 72, 5], [-4, 90, 6], [14, 84, 5]].forEach(([ox, oy, r]) => {
        ctx.beginPath(); ctx.arc(64 + ox, oy, r, 0, Math.PI * 2); ctx.fill();
      });
    } else if (pattern === 'patched') {
      ellipse(ctx, 50, 82, 11, 14, -0.3);
      ellipse(ctx, 78, 90, 10, 12,  0.3);
    }
  }

  // Body fur strokes
  ctx.save(); ctx.globalAlpha = 0.14; ctx.lineWidth = 1.2; ctx.strokeStyle = css(hi);
  for (let i = 0; i < 28; i++) {
    const fx = 36 + rng() * 56, fy = 66 + rng() * 40, a = -0.6 + rng() * 1.2;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6); ctx.stroke();
  }
  ctx.restore();

  // ── front paws ───────────────────────────────────────────────────────────
  const pawGrad = ctx.createLinearGradient(40, 104, 88, 122);
  pawGrad.addColorStop(0, css(mid)); pawGrad.addColorStop(1, css(lo));
  ctx.fillStyle = pawGrad;
  ellipse(ctx, 48, 112, 10, 10); ellipse(ctx, 80, 112, 10, 10);

  // Paw toes
  ctx.fillStyle = css(belly, 0.85);
  [[-7, 1], [0, 3], [7, 1]].forEach(([ox, oy]) => {
    ellipse(ctx, 48 + ox * 0.85, 120 + oy, 3.5, 2.8);
    ellipse(ctx, 80 + ox * 0.85, 120 + oy, 3.5, 2.8);
  });

  // ── head ─────────────────────────────────────────────────────────────────
  const headGrad = ctx.createRadialGradient(56, 36, 5, 64, 46, 28);
  headGrad.addColorStop(0,   css(hi));
  headGrad.addColorStop(0.5, css(mid));
  headGrad.addColorStop(1,   css(lo));
  ctx.fillStyle = headGrad;
  ellipse(ctx, 64, 46, 25, 27);

  // Neck fluff / chin
  ctx.fillStyle = css(belly, 0.5);
  ellipse(ctx, 64, 64, 14, 10);

  // Head fur strokes
  ctx.save(); ctx.globalAlpha = 0.14; ctx.lineWidth = 1; ctx.strokeStyle = css(hi);
  for (let i = 0; i < 22; i++) {
    const fx = 42 + rng() * 44, fy = 24 + rng() * 34, a = -0.5 + rng() * 1.0;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5); ctx.stroke();
  }
  ctx.restore();

  // ── ears ─────────────────────────────────────────────────────────────────
  ctx.fillStyle = css(body);
  tri(ctx, 42, 32, 36, 12, 55, 26);
  tri(ctx, 86, 32, 92, 12, 73, 26);
  // Ear shading
  ctx.fillStyle = css(lo, 0.4);
  tri(ctx, 43, 31, 38, 15, 54, 27);
  tri(ctx, 85, 31, 90, 15, 74, 27);
  // Inner ears
  ctx.fillStyle = css(0xFFB3BA, 0.9);
  tri(ctx, 44, 30, 40, 16, 54, 28);
  tri(ctx, 84, 30, 88, 16, 74, 28);
  // Inner ear glow
  ctx.fillStyle = css(0xFFCCCE, 0.55);
  tri(ctx, 45, 27, 41, 17, 52, 27);
  tri(ctx, 83, 27, 87, 17, 76, 27);

  // ── forehead stripes ─────────────────────────────────────────────────────
  if (marking !== null && pattern === 'tabby') {
    ctx.fillStyle = css(marking, 0.38);
    ctx.fillRect(61, 20, 3.5, 12); ctx.fillRect(54, 22, 3, 10); ctx.fillRect(68, 22, 3, 10);
  }

  // ── eyes ─────────────────────────────────────────────────────────────────
  // Iris
  ctx.fillStyle = css(eyeC);
  ellipse(ctx, 52, 44, 9, 8,  -0.08);
  ellipse(ctx, 76, 44, 9, 8,   0.08);

  // Iris ring highlight
  ctx.fillStyle = css(lighten(eyeC, 50), 0.45);
  ellipse(ctx, 52, 43, 7, 6, -0.08);
  ellipse(ctx, 76, 43, 7, 6,  0.08);

  // Pupil (vertical slit)
  ctx.fillStyle = 'rgba(6,6,6,0.96)';
  ellipse(ctx, 52, 44, 3.2, 7);
  ellipse(ctx, 76, 44, 3.2, 7);

  // Eye lower shadow
  ctx.fillStyle = css(darken(eyeC, 55), 0.5);
  ellipse(ctx, 52, 46.5, 8, 4.5, -0.08);
  ellipse(ctx, 76, 46.5, 8, 4.5,  0.08);

  // Eyelid crease
  ctx.save();
  ctx.strokeStyle = css(darken(body, 30), 0.7);
  ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(52, 44, 9, 8, -0.08, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(76, 44, 9, 8,  0.08, Math.PI, 0); ctx.stroke();
  ctx.restore();

  // Specular highlights (two dots per eye for depth)
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ellipse(ctx, 49, 40, 2.8, 2.8);
  ellipse(ctx, 73, 40, 2.8, 2.8);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ellipse(ctx, 55, 47, 1.6, 1.6);
  ellipse(ctx, 79, 47, 1.6, 1.6);

  // ── nose ─────────────────────────────────────────────────────────────────
  ctx.fillStyle = 'rgb(230,100,160)';
  tri(ctx, 58, 54, 70, 54, 64, 59);
  ctx.fillStyle = 'rgba(255,180,210,0.65)';
  tri(ctx, 58, 54, 64, 54, 61, 56);

  // Philtrum and mouth
  ctx.save();
  ctx.strokeStyle = css(darken(body, 35), 0.65);
  ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(64, 59); ctx.lineTo(64, 63); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, 63); ctx.quadraticCurveTo(58, 67, 55, 64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, 63); ctx.quadraticCurveTo(70, 67, 73, 64); ctx.stroke();
  ctx.restore();

  // ── whiskers ─────────────────────────────────────────────────────────────
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineWidth = 1.3;
  const whiskerPairs = [
    // [sx, sy, ex, ey]
    [52, 55, 16, 50], [52, 56, 14, 57], [52, 57, 18, 64],
    [76, 55, 112, 50], [76, 56, 114, 57], [76, 57, 110, 64],
  ];
  whiskerPairs.forEach(([sx, sy, ex, ey]) => {
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = css(darken(body, 15), 0.3);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
  });
  // Eyebrow tufts
  ctx.lineWidth = 1.5; ctx.strokeStyle = css(hi, 0.7);
  ctx.beginPath(); ctx.moveTo(46, 35); ctx.lineTo(40, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(56, 33); ctx.lineTo(52, 27); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(82, 35); ctx.lineTo(88, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(72, 33); ctx.lineTo(76, 27); ctx.stroke();
  ctx.restore();
}
