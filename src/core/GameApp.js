import * as THREE from 'three';
import { InputManager } from './InputManager.js';
import { TextureCache } from './TextureCache.js';
import { VirtualController } from './VirtualController.js';

const TIME_LIGHTING = {
  night:    { ambColor: 0xccd8ee, ambInt: 2.5, dirColor: 0xddeeff, dirInt: 1.4, fog: 0x05080f },
  midnight: { ambColor: 0xaabbcc, ambInt: 2.0, dirColor: 0xbbccdd, dirInt: 1.0, fog: 0x030507 },
  dawn:     { ambColor: 0xeebb88, ambInt: 2.8, dirColor: 0xffcc66, dirInt: 1.5, fog: 0x1a100a },
  morning:  { ambColor: 0xcceeaa, ambInt: 3.0, dirColor: 0xfff4cc, dirInt: 1.8, fog: 0x2a3820 },
  midday:   { ambColor: 0xeeffee, ambInt: 3.2, dirColor: 0xffffff, dirInt: 2.0, fog: 0x4a6030 },
};

export class GameApp {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(this.renderer.domElement);

    this.threeScene = new THREE.Scene();
    this.threeScene.fog = new THREE.Fog(0x05080f, 600, 1400);

    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 5000);
    this.camera.position.set(0, 300, 250);
    this.camera.lookAt(0, 0, 0);

    // Persistent lights — never cleared between scenes
    this.ambientLight = new THREE.AmbientLight(0xccd8ee, 2.5);
    this.dirLight = new THREE.DirectionalLight(0xddeeff, 1.4);
    this.dirLight.position.set(-200, 400, 300);
    this.dirLight.castShadow = true;
    this.threeScene.add(this.ambientLight, this.dirLight);

    // Per-scene group — swapped on scene change
    this.sceneGroup = new THREE.Group();
    this.threeScene.add(this.sceneGroup);

    // HTML UI root — covers canvas exactly
    this.uiRoot = document.createElement('div');
    this.uiRoot.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:10;';
    document.body.appendChild(this.uiRoot);

    // Full-screen fade overlay for transitions
    this._fadeEl = document.createElement('div');
    this._fadeEl.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:#000;opacity:0;pointer-events:none;z-index:9999;transition:opacity 0.6s ease;';
    document.body.appendChild(this._fadeEl);

    this.input = new InputManager();
    this.textures = new TextureCache();
    this._virtualController = new VirtualController(this.input);

    this._clock = new THREE.Clock();
    this._activeScene = null;

    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
    this._onResize();

    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // Transition to a new scene with fade
  gotoScene(scene, fadeDuration = 600) {
    this._fadeEl.style.transitionDuration = fadeDuration / 1000 + 's';
    this._fadeEl.style.opacity = '1';
    setTimeout(() => {
      this._swapScene(scene);
      this._fadeEl.style.opacity = '0';
    }, fadeDuration + 50);
  }

  // Instant scene swap (no fade) — used by main.js for first scene
  setScene(scene) {
    this._swapScene(scene);
  }

  setLighting(timeOfDay) {
    const l = TIME_LIGHTING[timeOfDay] || TIME_LIGHTING.morning;
    this.ambientLight.color.setHex(l.ambColor);
    this.ambientLight.intensity = l.ambInt;
    this.dirLight.color.setHex(l.dirColor);
    this.dirLight.intensity = l.dirInt;
    this.threeScene.fog.color.setHex(l.fog);
  }

  // Display a toast notification for 2.4s
  toast(msg) {
    const el = document.createElement('div');
    el.style.cssText = `
      position:fixed; top:56px; left:50%; transform:translateX(-50%);
      background:rgba(0,0,0,.78); color:#fff;
      font-family:Georgia,serif; font-size:13px;
      padding:6px 14px; border-radius:4px;
      pointer-events:none; z-index:500;
      transition:opacity .5s ease;
    `;
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; }, 2000);
    setTimeout(() => el.remove(), 2600);
  }

  // Project a 3D world position to percentage CSS coords within the canvas
  worldToScreenPct(worldPos) {
    const v = worldPos.clone().project(this.camera);
    return {
      left: ((v.x + 1) * 0.5 * 100).toFixed(2) + '%',
      top:  ((-v.y + 1) * 0.5 * 100).toFixed(2) + '%',
    };
  }

  _swapScene(scene) {
    if (this._activeScene) {
      this._activeScene.destroy();
    }
    // Clear scene group
    this.sceneGroup.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(m => m.dispose());
      }
    });
    while (this.sceneGroup.children.length) this.sceneGroup.remove(this.sceneGroup.children[0]);

    // Clear HTML UI
    this.uiRoot.innerHTML = '';

    this._activeScene = scene;
    scene.create(this);
  }

  _loop() {
    requestAnimationFrame(this._loop);
    const delta = Math.min(this._clock.getDelta() * 1000, 100); // ms, capped at 100
    if (this._activeScene) {
      this._activeScene.update(delta);
    }
    this.renderer.render(this.threeScene, this.camera);
    this.input.flush();
  }
}
