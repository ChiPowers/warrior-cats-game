const RING_SIZE   = 120;
const THUMB_SIZE  =  44;
const MAX_DIST    =  40;
const DEAD_ZONE   =  15;
const BTN_SIZE    =  72;

export class VirtualController {
  constructor(input) {
    this._input    = input;
    this._heldDirs = new Set();

    if (!('ontouchstart' in window) && navigator.maxTouchPoints === 0) return;

    this._buildJoystick();
    this._buildInteractBtn();

    // Prevent accidental context menus on long-press
    document.addEventListener('contextmenu', e => e.preventDefault());
  }

  _buildJoystick() {
    const ring = document.createElement('div');
    ring.style.cssText = `
      position:fixed;
      bottom:28px;
      left:28px;
      width:${RING_SIZE}px;
      height:${RING_SIZE}px;
      border-radius:50%;
      background:rgba(255,255,255,0.08);
      border:2px solid rgba(255,255,255,0.22);
      touch-action:none;
      pointer-events:auto;
      z-index:400;
    `;

    const thumb = document.createElement('div');
    thumb.style.cssText = `
      position:absolute;
      width:${THUMB_SIZE}px;
      height:${THUMB_SIZE}px;
      border-radius:50%;
      background:rgba(255,255,255,0.35);
      border:2px solid rgba(255,255,255,0.55);
      top:50%;
      left:50%;
      transform:translate(-50%,-50%);
      transition:transform 0.08s ease;
      pointer-events:none;
    `;
    ring.appendChild(thumb);
    document.body.appendChild(ring);

    const cx = RING_SIZE / 2;
    let activeTouchId = null;

    const applyDelta = (dx, dy) => {
      const newDirs = new Set();
      if (dx < -DEAD_ZONE) newDirs.add('ArrowLeft');
      if (dx >  DEAD_ZONE) newDirs.add('ArrowRight');
      if (dy < -DEAD_ZONE) newDirs.add('ArrowUp');
      if (dy >  DEAD_ZONE) newDirs.add('ArrowDown');

      for (const code of this._heldDirs) {
        if (!newDirs.has(code)) this._input.releaseVirtual(code);
      }
      for (const code of newDirs) {
        if (!this._heldDirs.has(code)) this._input.pressVirtual(code);
      }
      this._heldDirs = newDirs;
    };

    const moveThumb = (dx, dy) => {
      const dist   = Math.sqrt(dx * dx + dy * dy) || 1;
      const ratio  = Math.min(dist, MAX_DIST) / dist;
      const tx     = dx * ratio;
      const ty     = dy * ratio;
      thumb.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px))`;
    };

    ring.addEventListener('touchstart', e => {
      e.preventDefault();
      if (activeTouchId !== null) return;
      const t    = e.changedTouches[0];
      activeTouchId = t.identifier;
      const rect = ring.getBoundingClientRect();
      const dx   = t.clientX - rect.left - cx;
      const dy   = t.clientY - rect.top  - cx;
      moveThumb(dx, dy);
      applyDelta(dx, dy);
    }, { passive: false });

    ring.addEventListener('touchmove', e => {
      e.preventDefault();
      const t = Array.from(e.changedTouches).find(t => t.identifier === activeTouchId);
      if (!t) return;
      const rect = ring.getBoundingClientRect();
      const dx   = t.clientX - rect.left - cx;
      const dy   = t.clientY - rect.top  - cx;
      moveThumb(dx, dy);
      applyDelta(dx, dy);
    }, { passive: false });

    const endTouch = e => {
      const t = Array.from(e.changedTouches).find(t => t.identifier === activeTouchId);
      if (!t) return;
      activeTouchId = null;
      thumb.style.transform = 'translate(-50%,-50%)';
      for (const code of this._heldDirs) this._input.releaseVirtual(code);
      this._heldDirs = new Set();
    };

    ring.addEventListener('touchend',    endTouch, { passive: false });
    ring.addEventListener('touchcancel', endTouch, { passive: false });
  }

  _buildInteractBtn() {
    const btn = document.createElement('div');
    btn.style.cssText = `
      position:fixed;
      bottom:32px;
      right:32px;
      width:${BTN_SIZE}px;
      height:${BTN_SIZE}px;
      border-radius:50%;
      background:rgba(255,255,255,0.10);
      border:2px solid rgba(255,255,255,0.28);
      display:flex;
      align-items:center;
      justify-content:center;
      color:rgba(255,255,255,0.75);
      font-family:Georgia,serif;
      font-size:20px;
      letter-spacing:0;
      touch-action:none;
      pointer-events:auto;
      z-index:400;
      user-select:none;
      -webkit-user-select:none;
    `;
    btn.textContent = 'E';
    document.body.appendChild(btn);

    btn.addEventListener('touchstart', e => {
      e.preventDefault();
      this._input.pressVirtual('KeyE');
      btn.style.background = 'rgba(255,255,255,0.28)';
    }, { passive: false });

    const release = e => {
      e.preventDefault();
      this._input.releaseVirtual('KeyE');
      btn.style.background = 'rgba(255,255,255,0.10)';
    };

    btn.addEventListener('touchend',    release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
  }
}
