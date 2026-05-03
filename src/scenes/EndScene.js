import * as THREE from 'three';

export class EndScene {
  create(app) {
    this.app = app;
    app.setLighting('midnight');

    // Starfield
    const starGeo = new THREE.BufferGeometry();
    const positions = [];
    for (let i = 0; i < 600; i++) {
      positions.push(
        (Math.random() - 0.5) * 2000,
        50 + Math.random() * 500,
        (Math.random() - 0.5) * 2000
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 2.5, sizeAttenuation: true })
    );
    app.sceneGroup.add(stars);

    // Ground plane
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(2000, 2000),
      new THREE.MeshLambertMaterial({ color: 0x050810 })
    );
    ground.rotation.x = -Math.PI / 2;
    app.sceneGroup.add(ground);

    // Far-away forest silhouette trees
    for (let i = 0; i < 20; i++) {
      const x = -800 + i * 85;
      const h = 120 + (i % 3) * 60;
      const tree = new THREE.Mesh(
        new THREE.ConeGeometry(28, h, 7),
        new THREE.MeshLambertMaterial({ color: 0x0a120a })
      );
      tree.position.set(x, h / 2, -220);
      app.sceneGroup.add(tree);
    }

    // Center camera on scene
    app.camera.position.set(0, 200, 300);
    app.camera.lookAt(0, 80, 0);

    // HTML overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position:fixed; top:0; left:0; width:100%; height:100%;
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      font-family:Georgia,serif; pointer-events:none; z-index:100;
    `;

    overlay.innerHTML = `
      <div style="color:#888;font-size:16px;margin-bottom:16px;letter-spacing:4px;">END OF DEMO</div>
      <div style="color:#E07830;font-size:36px;font-style:italic;text-shadow:0 0 20px #E07830;margin-bottom:24px;">
        The Journey Continues...
      </div>
      <div style="color:#c8b89a;font-size:15px;text-align:center;line-height:2;max-width:500px;margin-bottom:48px;">
        Firestar and Sandstorm have left the forest.<br>
        The road to SkyClan stretches far ahead.<br>
        Their story has only just begun.
      </div>
      <button id="end-menu-btn" style="
        color:#FFD700; background:#1a1000; border:1px solid #FFD70066;
        font-family:Georgia,serif; font-size:18px; padding:12px 24px;
        cursor:pointer; pointer-events:auto; border-radius:4px;
      ">↩  Return to Menu</button>
    `;
    app.uiRoot.appendChild(overlay);

    const btn = overlay.querySelector('#end-menu-btn');
    btn.addEventListener('click', () => this._toMenu());
    this._keyHandler = e => { if (e.code === 'Enter') this._toMenu(); };
    window.addEventListener('keydown', this._keyHandler);
  }

  _toMenu() {
    window.removeEventListener('keydown', this._keyHandler);
    import('./MenuScene.js').then(({ MenuScene }) => {
      this.app.gotoScene(new MenuScene());
    });
  }

  update() { }

  destroy() {
    window.removeEventListener('keydown', this._keyHandler);
  }
}
