import * as THREE from 'three';
import firestarImgUrl from '../assets/firestar_marley.png';

export class MenuScene {
  create(app) {
    this.app = app;
    app.setLighting('night');

    // 3D background: starfield + forest silhouette trees
    const starGeo = new THREE.BufferGeometry();
    const positions = [];
    for (let i = 0; i < 500; i++) {
      positions.push(
        (Math.random() - 0.5) * 2400,
        30 + Math.random() * 600,
        -200 + (Math.random() - 0.5) * 800
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    app.sceneGroup.add(new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: true })
    ));

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(2400, 1000),
      new THREE.MeshLambertMaterial({ color: 0x080d08 })
    );
    ground.rotation.x = -Math.PI / 2;
    app.sceneGroup.add(ground);

    // Forest tree line in background
    for (let i = 0; i < 18; i++) {
      const x = -800 + i * 92 + (Math.random() - 0.5) * 30;
      const h = 130 + (i % 4) * 40;
      const tree = new THREE.Mesh(
        new THREE.ConeGeometry(26 + (i % 3) * 8, h, 7),
        new THREE.MeshLambertMaterial({ color: 0x08120a })
      );
      tree.position.set(x, h / 2, -180);
      app.sceneGroup.add(tree);
    }

    // Static menu camera
    app.camera.position.set(0, 120, 350);
    app.camera.lookAt(0, 60, 0);

    // ── HTML menu overlay ──────────────────────────────────────────────────
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position:fixed; top:0; left:0; width:100%; height:100%;
      display:flex; flex-direction:column; align-items:center;
      font-family:Georgia,serif; pointer-events:none; z-index:100;
      padding-top:60px; box-sizing:border-box;
    `;

    // Sub-title
    const sub = document.createElement('div');
    sub.style.cssText = 'color:#aaa;font-size:14px;letter-spacing:8px;margin-bottom:8px;';
    sub.textContent = 'WARRIOR CATS';

    // Main title
    const title = document.createElement('div');
    title.style.cssText = `
      color:#E07830; font-size:46px; font-style:italic;
      text-shadow:0 0 30px #E0783066,0 2px 6px #000;
      margin-bottom:20px; animation:titleBob 2s ease-in-out infinite;
    `;
    title.textContent = "Firestar's Quest";

    // Inject keyframe animation
    if (!document.getElementById('warrior-style')) {
      const style = document.createElement('style');
      style.id = 'warrior-style';
      style.textContent = `
        @keyframes titleBob {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-6px); }
        }
      `;
      document.head.appendChild(style);
    }

    // Firestar image
    const imgWrap = document.createElement('div');
    imgWrap.style.cssText = 'position:relative;margin-bottom:12px;';
    const img = document.createElement('img');
    img.src = firestarImgUrl;
    img.style.cssText = `
      height:180px; width:auto; object-fit:contain;
      filter:drop-shadow(0 0 24px #E0783088);
      border-radius:6px;
    `;
    imgWrap.appendChild(img);

    // Quote
    const quote = document.createElement('div');
    quote.style.cssText = 'color:#8a7a6a;font-style:italic;font-size:13px;margin-bottom:24px;';
    quote.textContent = '"Not just a kittypet any longer."';

    // Start button
    const startBtn = document.createElement('button');
    startBtn.style.cssText = `
      color:#FFD700; background:#1a1000; border:1px solid #FFD70055;
      font-family:Georgia,serif; font-size:20px; padding:14px 28px;
      cursor:pointer; pointer-events:auto; border-radius:4px;
      margin-bottom:20px; transition:background .2s,color .2s;
    `;
    startBtn.textContent = '▶  Begin the Quest';
    startBtn.addEventListener('mouseover', () => {
      startBtn.style.background = '#3a2800'; startBtn.style.color = '#fff';
    });
    startBtn.addEventListener('mouseout', () => {
      startBtn.style.background = '#1a1000'; startBtn.style.color = '#FFD700';
    });
    startBtn.addEventListener('click', () => this._startGame());

    // Controls hint
    const hint = document.createElement('div');
    hint.style.cssText = 'color:#555;font-size:12px;margin-bottom:4px;';
    hint.textContent = 'WASD / Arrow Keys to move  •  E or Space to interact';

    const hint2 = document.createElement('div');
    hint2.style.cssText = 'color:#555;font-size:12px;margin-bottom:16px;';
    hint2.textContent = 'Complete chapter objectives to progress';

    // Chapter select
    const chapLabel = document.createElement('div');
    chapLabel.style.cssText = 'color:#444;font-size:11px;margin-bottom:8px;';
    chapLabel.textContent = 'Jump to chapter:';

    const chapRow = document.createElement('div');
    chapRow.style.cssText = 'display:flex;gap:8px;pointer-events:auto;';
    for (let i = 1; i <= 15; i++) {
      const btn = document.createElement('button');
      btn.style.cssText = `
        color:#666; background:#111; border:1px solid #333;
        font-family:Georgia,serif; font-size:13px; padding:4px 10px;
        cursor:pointer; border-radius:3px; transition:color .15s;
      `;
      btn.textContent = String(i);
      btn.addEventListener('mouseover', () => btn.style.color = '#FFD700');
      btn.addEventListener('mouseout', () => btn.style.color = '#666');
      btn.addEventListener('click', () => {
        import('./chapters.js').then(({ CHAPTER_SCENES }) => {
          app.gotoScene(new CHAPTER_SCENES[i - 1]());
        });
      });
      chapRow.appendChild(btn);
    }

    overlay.append(sub, title, imgWrap, quote, startBtn, hint, hint2, chapLabel, chapRow);
    app.uiRoot.appendChild(overlay);

    // Keyboard shortcut
    this._keyHandler = e => {
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); this._startGame(); }
      const n = parseInt(e.key);
      if (n >= 1 && n <= 8) {
        import('./chapters.js').then(({ CHAPTER_SCENES }) => {
          app.gotoScene(new CHAPTER_SCENES[n - 1]());
        });
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  _startGame() {
    window.removeEventListener('keydown', this._keyHandler);
    import('./chapters.js').then(({ CHAPTER_SCENES }) => {
      this.app.gotoScene(new CHAPTER_SCENES[0]());
    });
  }

  update() { }

  destroy() {
    window.removeEventListener('keydown', this._keyHandler);
  }
}
