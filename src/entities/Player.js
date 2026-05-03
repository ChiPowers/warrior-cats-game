import * as THREE from 'three';

const SPEED = 160;
const SPRITE_Y = 28;
const SPRITE_SCALE = 52;
const CAMERA_OFFSET = new THREE.Vector3(0, 300, 250);
const CAMERA_LOOK_OFFSET = new THREE.Vector3(0, 0, -30);

export class Player {
  constructor(app, x, y) {
    this.app = app;
    this.x = x;
    this.y = y;
    this.collisionBounds = [];

    const tex = app.textures.get('firestar');
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, sizeAttenuation: true }));
    this.sprite.scale.set(SPRITE_SCALE, SPRITE_SCALE, 1);
    this.sprite.position.set(x - 400, SPRITE_Y, y - 290);
    app.sceneGroup.add(this.sprite);

    // Name tag
    this._nameEl = document.createElement('div');
    this._nameEl.style.cssText = `
      position:absolute; color:#FFD700; font-family:Georgia,serif; font-size:11px;
      text-shadow:0 1px 3px #000; pointer-events:none;
      transform:translate(-50%,-100%);
    `;
    this._nameEl.textContent = 'Firestar';
    app.uiRoot.appendChild(this._nameEl);

    // Interact prompt
    this._promptEl = document.createElement('div');
    this._promptEl.style.cssText = `
      position:absolute; color:#fff; background:rgba(0,0,0,.7);
      font-family:Georgia,serif; font-size:11px; padding:2px 6px; border-radius:3px;
      pointer-events:none; display:none;
      transform:translate(-50%,-100%);
    `;
    app.uiRoot.appendChild(this._promptEl);

    this._moving = false;
  }

  setCollisionBounds(bounds) { this.collisionBounds = bounds; }

  _wouldCollide(nx, ny) {
    const hw = 10, hh = 8;
    for (const b of this.collisionBounds) {
      if (nx + hw > b.x && nx - hw < b.x + b.w &&
          ny + hh > b.y && ny - hh < b.y + b.h) {
        return true;
      }
    }
    return false;
  }

  update(delta) {
    const dt = delta / 1000;
    const input = this.app.input;
    let dx = 0, dy = 0;

    if (input.isDown('ArrowLeft')  || input.isDown('KeyA')) dx -= 1;
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) dx += 1;
    if (input.isDown('ArrowUp')    || input.isDown('KeyW')) dy -= 1;
    if (input.isDown('ArrowDown')  || input.isDown('KeyS')) dy += 1;

    if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }

    const nx = this.x + dx * SPEED * dt;
    const ny = this.y + dy * SPEED * dt;

    if (dx !== 0 && !this._wouldCollide(nx, this.y)) this.x = Math.max(24, Math.min(776, nx));
    if (dy !== 0 && !this._wouldCollide(this.x, ny)) this.y = Math.max(24, Math.min(556, ny));

    this._moving = dx !== 0 || dy !== 0;

    // Sprite position
    this.sprite.position.set(this.x - 400, SPRITE_Y, this.y - 290);

    // Camera follow
    const playerPos = new THREE.Vector3(this.x - 400, 0, this.y - 290);
    this.app.camera.position.copy(playerPos).add(CAMERA_OFFSET);
    this.app.camera.lookAt(playerPos.clone().add(CAMERA_LOOK_OFFSET));

    // Labels
    const pct = this.app.worldToScreenPct(
      new THREE.Vector3(this.x - 400, SPRITE_Y + 24, this.y - 290)
    );
    this._nameEl.style.left = pct.left;
    this._nameEl.style.top  = pct.top;

    const ppct = this.app.worldToScreenPct(
      new THREE.Vector3(this.x - 400, SPRITE_Y + 40, this.y - 290)
    );
    this._promptEl.style.left = ppct.left;
    this._promptEl.style.top  = ppct.top;
  }

  interactPressed() {
    return this.app.input.justDown('KeyE') || this.app.input.justDown('Space');
  }

  showPrompt(text) {
    this._promptEl.textContent = text;
    this._promptEl.style.display = 'block';
  }

  hidePrompt() { this._promptEl.style.display = 'none'; }

  distanceTo(x, y) {
    const dx = this.x - x, dy = this.y - y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  get isMoving() { return this._moving; }

  destroy() {
    this.sprite.material.dispose();
    this.app.sceneGroup.remove(this.sprite);
    this._nameEl.remove();
    this._promptEl.remove();
  }
}
