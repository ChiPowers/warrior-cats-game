import * as THREE from 'three';

// Height of sprite center above ground
const SPRITE_Y = 28;
const SPRITE_SCALE = 48;

export class NPC {
  constructor(app, config) {
    this.app = app;
    this.id = config.id;
    this.name = config.name;
    this.dialogueId = config.dialogueId;
    this.x = config.x;
    this.y = config.y;
    this.talked = false;

    const tex = app.textures.get(config.sprite);
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, sizeAttenuation: true }));
    this.sprite.scale.set(SPRITE_SCALE, SPRITE_SCALE, 1);
    this.sprite.position.set(config.x - 400, SPRITE_Y, config.y - 290);
    app.sceneGroup.add(this.sprite);

    // HTML name label
    this._label = document.createElement('div');
    this._label.style.cssText = `
      position:absolute; color:#fff; font-family:Georgia,serif; font-size:11px;
      text-shadow:0 1px 3px #000; pointer-events:none;
      transform:translate(-50%,-100%);
    `;
    this._label.textContent = config.name;
    app.uiRoot.appendChild(this._label);

    // Gentle bob
    this._bobOffset = Math.random() * Math.PI * 2;
    this._bobT = 0;
    this._bobPeriod = 1200 + Math.random() * 600;
  }

  update(delta) {
    this._bobT += delta;
    const bob = Math.sin((this._bobT / this._bobPeriod) * Math.PI * 2 + this._bobOffset) * 3;
    this.sprite.position.y = SPRITE_Y + bob;

    // Update label position
    const pct = this.app.worldToScreenPct(
      new THREE.Vector3(this.x - 400, SPRITE_Y + 24, this.y - 290)
    );
    this._label.style.left = pct.left;
    this._label.style.top  = pct.top;
  }

  markTalked() {
    this.talked = true;
    this.sprite.material.color.setHex(0x888888);
  }

  destroy() {
    this.sprite.material.dispose();
    this.app.sceneGroup.remove(this.sprite);
    this._label.remove();
  }
}
