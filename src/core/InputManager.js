export class InputManager {
  constructor() {
    this._held = new Set();
    this._justDown = new Set();
    this._justUp = new Set();
    this._virtualHeld = new Set();

    window.addEventListener('keydown', e => {
      if (!this._held.has(e.code)) {
        this._justDown.add(e.code);
        this._held.add(e.code);
      }
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', e => {
      this._held.delete(e.code);
      this._justUp.add(e.code);
    });
  }

  isDown(code)   { return this._held.has(code) || this._virtualHeld.has(code); }
  justDown(code) { return this._justDown.has(code); }
  justUp(code)   { return this._justUp.has(code); }

  // Called by VirtualController on touch start/move
  pressVirtual(code) {
    if (!this._held.has(code) && !this._virtualHeld.has(code)) {
      this._justDown.add(code);
    }
    this._virtualHeld.add(code);
  }

  // Called by VirtualController on touch end
  releaseVirtual(code) {
    this._virtualHeld.delete(code);
    this._justUp.add(code);
  }

  flush() {
    this._justDown.clear();
    this._justUp.clear();
  }
}
