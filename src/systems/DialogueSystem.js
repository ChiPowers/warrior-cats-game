import { DIALOGUE } from '../data/dialogue.js';

const CHARS_PER_SECOND = 40;

export class DialogueSystem {
  constructor(app) {
    this.app = app;
    this.active = false;
    this._lines = [];
    this._lineIndex = 0;
    this._charIndex = 0;
    this._timer = 0;
    this._onDone = null;
    this._advanceReady = false; // debounce: wait one frame before accepting advance

    // Outer box
    this.el = document.createElement('div');
    this.el.style.cssText = `
      position:fixed; bottom:18px; left:50%; transform:translateX(-50%);
      width:min(740px, calc(100vw - 20px)); background:rgba(10,10,26,.95);
      border:2px solid #5a3e28; border-radius:6px;
      padding:12px 16px 10px 86px; display:none;
      font-family:Georgia,serif; pointer-events:none; z-index:200;
      min-height:84px; box-sizing:border-box;
    `;

    // Portrait canvas
    this.portraitCanvas = document.createElement('canvas');
    this.portraitCanvas.width = 64; this.portraitCanvas.height = 72;
    this.portraitCanvas.style.cssText = 'position:absolute;left:12px;top:50%;transform:translateY(-50%);border:1px solid #3a3050;';
    this.el.appendChild(this.portraitCanvas);

    // Speaker name
    this.speakerEl = document.createElement('div');
    this.speakerEl.style.cssText = 'color:#FFD700;font-weight:bold;font-size:13px;margin-bottom:4px;';
    this.el.appendChild(this.speakerEl);

    // Body text
    this.bodyEl = document.createElement('div');
    this.bodyEl.style.cssText = 'color:#e8dcc8;font-size:13px;line-height:1.6;min-height:40px;';
    this.el.appendChild(this.bodyEl);

    // Continue hint
    this.hintEl = document.createElement('div');
    this.hintEl.style.cssText = 'color:#888;font-size:11px;text-align:right;margin-top:4px;transition:opacity .5s;';
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    this.hintEl.textContent = hasTouch ? '▶  tap E' : '▶  E / Space';
    this.el.appendChild(this.hintEl);

    app.uiRoot.appendChild(this.el);

    // Blink hint
    this._blinkInterval = setInterval(() => {
      this.hintEl.style.opacity = this.hintEl.style.opacity === '0.3' ? '1' : '0.3';
    }, 700);
  }

  start(dialogueId, onDone) {
    const lines = DIALOGUE[dialogueId];
    if (!lines || !lines.length) { onDone && onDone(); return; }
    this._lines = lines;
    this._lineIndex = 0;
    this._charIndex = 0;
    this._timer = 0;
    this._onDone = onDone || null;
    this._advanceReady = false;
    this.active = true;
    this.el.style.display = 'block';
    this._loadLine();
  }

  _loadLine() {
    if (this._lineIndex >= this._lines.length) { this._end(); return; }
    const line = this._lines[this._lineIndex];
    this.speakerEl.textContent = line.speaker + ':';
    this.bodyEl.textContent = '';
    this._charIndex = 0;
    this._timer = 0;
    this._advanceReady = false;

    const key = line.speaker.toLowerCase().replace(/\s/g, '');
    const canvas = this.app.textures.getCanvas(key);
    const pCtx = this.portraitCanvas.getContext('2d');
    pCtx.clearRect(0, 0, 64, 72);
    if (canvas) pCtx.drawImage(canvas, 0, 0, 64, 72);
  }

  update(delta) {
    if (!this.active) return;

    // Allow advance after one frame
    this._advanceReady = true;

    const advance = this._advanceReady && (
      this.app.input.justDown('KeyE') ||
      this.app.input.justDown('Space')
    );

    if (advance) {
      const line = this._lines[this._lineIndex];
      if (!line) return;
      if (this._charIndex < line.text.length) {
        this.bodyEl.textContent = line.text;
        this._charIndex = line.text.length;
      } else {
        this._lineIndex++;
        this._loadLine();
      }
      return;
    }

    const line = this._lines[this._lineIndex];
    if (!line) return;
    this._timer += delta;
    const target = Math.floor(this._timer / (1000 / CHARS_PER_SECOND));
    if (target > this._charIndex) {
      this._charIndex = Math.min(target, line.text.length);
      this.bodyEl.textContent = line.text.substring(0, this._charIndex);
    }
  }

  _end() {
    this.active = false;
    this.el.style.display = 'none';
    this._onDone && this._onDone();
  }

  destroy() {
    clearInterval(this._blinkInterval);
    this.el.remove();
  }
}
