import * as THREE from 'three';

const CATCH_RANGE = 28;
const SPRITE_Y = 28;
const SPRITE_SCALE = 48;

export class Adversary {
  constructor(app, config) {
    this.app = app;
    this.id = config.id;
    this.name = config.name;
    this.x = config.waypoints[0].x;
    this.y = config.waypoints[0].y;
    this.speed = config.speed || 75;
    this.chaseSpeed = config.chaseSpeed || 130;
    this.chaseRange = config.chaseRange || 120;
    this.stunDuration = config.stunDuration || 2500;
    this.waypoints = config.waypoints;
    this.wpIndex = 0;
    this.state = 'patrol';
    this.stunTimer = 0;
    this.fightable = config.fightable || false;
    this.defeated = false;

    const tex = app.textures.get(config.sprite);
    this.sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, color: 0xff8888, transparent: true, sizeAttenuation: true })
    );
    this.sprite.scale.set(SPRITE_SCALE, SPRITE_SCALE, 1);
    if (config.isGhost) this.sprite.material.opacity = 0.6;
    app.sceneGroup.add(this.sprite);

    // Name label
    this._nameEl = document.createElement('div');
    this._nameEl.style.cssText = `
      position:absolute; color:#ff6666; font-family:Georgia,serif; font-size:10px;
      text-shadow:0 1px 3px #000; pointer-events:none;
      transform:translate(-50%,-100%);
    `;
    this._nameEl.textContent = config.name;
    app.uiRoot.appendChild(this._nameEl);

    // Alert icon
    this._alertEl = document.createElement('div');
    this._alertEl.style.cssText = `
      position:absolute; color:#ff2222; font-family:Georgia,serif; font-size:20px; font-weight:bold;
      text-shadow:0 0 6px #ff0000; pointer-events:none;
      transform:translate(-50%,-100%); display:none;
    `;
    this._alertEl.textContent = '!';
    app.uiRoot.appendChild(this._alertEl);

    this._sync();
  }

  // Returns true if adversary caught the player this frame
  update(delta, playerX, playerY) {
    const dt = delta / 1000;
    const dx2 = this.x - playerX, dy2 = this.y - playerY;
    const dist = Math.sqrt(dx2 * dx2 + dy2 * dy2);

    if (this.state === 'stunned') {
      this.stunTimer -= delta;
      if (this.stunTimer <= 0) {
        this.state = 'patrol';
        this.sprite.material.color.setHex(0xff8888);
        this._alertEl.style.display = 'none';
      }
      this._sync();
      return false;
    }

    if (dist < this.chaseRange && this.state === 'patrol') {
      this.state = 'chase';
      this._alertEl.style.display = 'block';
    } else if (dist > this.chaseRange * 1.5 && this.state === 'chase') {
      this.state = 'patrol';
      this._alertEl.style.display = 'none';
    }

    if (this.state === 'chase') {
      this._moveToward(playerX, playerY, this.chaseSpeed, dt);
    } else {
      const wp = this.waypoints[this.wpIndex];
      const wpDx = wp.x - this.x, wpDy = wp.y - this.y;
      if (Math.sqrt(wpDx * wpDx + wpDy * wpDy) < 8) {
        this.wpIndex = (this.wpIndex + 1) % this.waypoints.length;
      } else {
        this._moveToward(wp.x, wp.y, this.speed, dt);
      }
    }

    this._sync();
    // Fightable adversaries never auto-catch the player
    return this.fightable ? false : dist < CATCH_RANGE;
  }

  defeat() {
    this.defeated = true;
    this.state = 'stunned';
    this.sprite.material.opacity = 0;
    this._nameEl.style.display = 'none';
    this._alertEl.style.display = 'none';
  }

  stun() {
    this.state = 'stunned';
    this.stunTimer = this.stunDuration;
    this.sprite.material.color.setHex(0x888888);
    this._alertEl.style.display = 'none';
  }

  _moveToward(tx, ty, speed, dt) {
    const dx = tx - this.x, dy = ty - this.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 0) {
      this.x += (dx / d) * speed * dt;
      this.y += (dy / d) * speed * dt;
    }
  }

  _sync() {
    this.sprite.position.set(this.x - 400, SPRITE_Y, this.y - 290);

    const pct = this.app.worldToScreenPct(
      new THREE.Vector3(this.x - 400, SPRITE_Y + 22, this.y - 290)
    );
    this._nameEl.style.left = pct.left;
    this._nameEl.style.top = pct.top;

    const alertPct = this.app.worldToScreenPct(
      new THREE.Vector3(this.x - 400, SPRITE_Y + 38, this.y - 290)
    );
    this._alertEl.style.left = alertPct.left;
    this._alertEl.style.top = alertPct.top;
  }

  destroy() {
    this.sprite.material.dispose();
    this.app.sceneGroup.remove(this.sprite);
    this._nameEl.remove();
    this._alertEl.remove();
  }
}
