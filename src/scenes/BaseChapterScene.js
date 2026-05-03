import * as THREE from 'three';
import { CHAPTERS } from '../data/chapters.js';
import { buildMap } from '../systems/MapBuilder.js';
import { DialogueSystem } from '../systems/DialogueSystem.js';
import { ObjectiveSystem } from '../systems/ObjectiveSystem.js';
import { Player } from '../entities/Player.js';
import { NPC } from '../entities/NPC.js';
import { Adversary } from '../entities/Adversary.js';

const INTERACT_RANGE = 70;
const PREY_COLLECT_RANGE = 30;

function preyEmoji(type) {
  return { mouse: '🐭', vole: '🐀', sparrow: '🐦' }[type] || '🐭';
}

export class BaseChapterScene {
  constructor(chapterId) {
    this.chapterId = chapterId;
  }

  create(app) {
    this.app = app;
    const chapter = CHAPTERS.find(c => c.id === this.chapterId);
    this.chapter = chapter;

    app.setLighting(chapter.timeOfDay);

    // 3D map
    const colliders = buildMap(app, chapter.setting, chapter.timeOfDay);

    // Systems
    this.dialogue = new DialogueSystem(app);
    this.objectives = new ObjectiveSystem(app, chapter.objectives);
    this.objectives.onComplete(() => this._unlockExit());

    // Player
    this.player = new Player(app, 100, 280);
    this.player.setCollisionBounds(colliders);

    // NPCs
    this.npcs = (chapter.npcs || []).map(cfg => new NPC(app, cfg));

    // Adversaries — difficulty scales linearly across 8 chapters
    const tier = (this.chapterId - 1) / 7;
    this.adversaries = (chapter.adversaries || []).map(cfg => new Adversary(app, {
      ...cfg,
      speed:        Math.round(55  + tier * 45),
      chaseSpeed:   Math.round(100 + tier * 55),
      chaseRange:   Math.round(90  + tier * 60),
      stunDuration: Math.round(3000 - tier * 1500),
    }));

    // Prey items (ch2) — HTML emoji labels positioned in 3D
    this.preyItems = [];
    if (chapter.prey) {
      chapter.prey.forEach(pr => {
        const el = document.createElement('div');
        el.style.cssText = `
          position:absolute; font-size:20px; pointer-events:none;
          transform:translate(-50%,-50%); filter:drop-shadow(0 1px 3px #000);
        `;
        el.textContent = preyEmoji(pr.type);
        app.uiRoot.appendChild(el);
        this.preyItems.push({ x: pr.x, y: pr.y, el, collected: false });
      });
    }
    this.preyCount = 0;

    // Zone markers — flat glowing slabs
    this.zones = (chapter.zones || []).map(z => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(z.w, 1, z.h),
        new THREE.MeshLambertMaterial({
          color: 0xffd700, transparent: true, opacity: 0.12,
          emissive: 0xffd700, emissiveIntensity: 0.3,
        })
      );
      mesh.position.set(z.x + z.w / 2 - 400, 1, z.y + z.h / 2 - 290);
      app.sceneGroup.add(mesh);

      const lbl = document.createElement('div');
      lbl.style.cssText = `
        position:absolute; color:#ffd700aa; font-family:Georgia,serif; font-size:10px;
        pointer-events:none; transform:translate(-50%,-50%);
        text-shadow:0 1px 3px #000;
      `;
      lbl.textContent = z.label;
      app.uiRoot.appendChild(lbl);
      return { ...z, mesh, lbl };
    });

    // Hazards (ch8 road)
    this.monsters = [];
    if (chapter.hazards) {
      chapter.hazards.forEach(h => {
        if (h.type === 'road') {
          this._hazardInterval = setInterval(() => this._spawnMonster(h), 2200);
        }
      });
    }

    // Exit zone
    this.exitUnlocked = chapter.objectives.length === 0;
    this.exitZoneData = chapter.exitZone;
    const ez = chapter.exitZone;

    this.exitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(ez.w, 1, ez.h),
      new THREE.MeshLambertMaterial({
        color: 0x00ff88, transparent: true,
        opacity: this.exitUnlocked ? 0.18 : 0.05,
        emissive: 0x00ff88,
        emissiveIntensity: this.exitUnlocked ? 0.4 : 0.1,
      })
    );
    this.exitMesh.position.set(ez.x + ez.w / 2 - 400, 1, ez.y + ez.h / 2 - 290);
    app.sceneGroup.add(this.exitMesh);

    this._exitLabelEl = document.createElement('div');
    this._exitLabelEl.style.cssText = `
      position:absolute; font-family:Georgia,serif; font-size:11px;
      pointer-events:none; transform:translate(-50%,-100%);
      text-shadow:0 1px 4px #000;
      color:${this.exitUnlocked ? '#00ff88' : '#888'};
    `;
    this._exitLabelEl.textContent = this.exitUnlocked ? ez.label : '🔒 Complete objectives';
    app.uiRoot.appendChild(this._exitLabelEl);

    this._transitioning = false;

    // ESC hint
    this._escHandler = e => { if (e.code === 'Escape') app.toast('WASD/Arrows to move, E to interact.'); };
    window.addEventListener('keydown', this._escHandler);

    // Title card (HTML overlay)
    this._showTitleCard(chapter);
  }

  _showTitleCard(chapter) {
    const card = document.createElement('div');
    card.style.cssText = `
      position:fixed; top:0; left:0; width:100%; height:100%;
      background:rgba(0,0,0,.85); display:flex; flex-direction:column;
      align-items:center; justify-content:center;
      font-family:Georgia,serif; z-index:500; pointer-events:none;
      transition:opacity .6s ease;
    `;
    card.innerHTML = `
      <div style="color:#aaa;font-size:16px;margin-bottom:10px;">Chapter ${chapter.id}</div>
      <div style="color:#FFD700;font-size:28px;font-style:italic;margin-bottom:10px;">${chapter.title}</div>
      <div style="color:#c8b89a;font-size:14px;">${chapter.subtitle}</div>
    `;
    document.body.appendChild(card);
    setTimeout(() => {
      card.style.opacity = '0';
      setTimeout(() => card.remove(), 700);
    }, 2200);
  }

  _unlockExit() {
    this.exitUnlocked = true;
    this.exitMesh.material.opacity = 0.18;
    this.exitMesh.material.emissiveIntensity = 0.4;
    this._exitLabelEl.style.color = '#00ff88';
    this._exitLabelEl.textContent = this.exitZoneData.label;
    this.app.toast('All objectives complete! Head to the exit.');
  }

  _spawnMonster(h) {
    const goLeft = Math.random() > 0.5;
    const sx = goLeft ? 820 : -20;
    const sy = h.y + h.h / 2;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(60, 18, 28),
      new THREE.MeshLambertMaterial({ color: 0xff2200, emissive: 0xff2200, emissiveIntensity: 0.4 })
    );
    mesh.position.set(sx - 400, 10, sy - 290);
    this.app.sceneGroup.add(mesh);
    this.monsters.push({ mesh, speed: goLeft ? -220 : 220, x: sx, y: sy });
  }

  _nextScene() {
    if (this._transitioning) return;
    this._transitioning = true;
    import('./chapters.js').then(({ CHAPTER_SCENES }) => {
      const next = CHAPTER_SCENES[this.chapterId]; // index = chapterId (0-based: ch1 = index 0 → next = index 1)
      if (next) {
        this.app.gotoScene(new next());
      } else {
        import('./EndScene.js').then(({ EndScene }) => {
          this.app.gotoScene(new EndScene());
        });
      }
    });
  }

  update(delta) {
    if (this.dialogue.active) {
      this.dialogue.update(delta);
      return;
    }

    this.player.update(delta);

    // NPCs bob
    for (const npc of this.npcs) npc.update(delta);

    // Adversaries
    let caughtThisFrame = false;
    for (const adv of this.adversaries) {
      const caught = adv.update(delta, this.player.x, this.player.y);
      if (caught && !caughtThisFrame) {
        caughtThisFrame = true;
        adv.stun();
        this.player.x = 100;
        this.player.y = 280;
        this.app.toast('You were caught! Be careful...');
      } else if (caught) {
        adv.stun();
      }
    }

    // Monster updates
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      m.x += m.speed * (delta / 1000);
      m.mesh.position.x = m.x - 400;
      if (m.x < -80 || m.x > 880) {
        this.app.sceneGroup.remove(m.mesh);
        m.mesh.geometry.dispose();
        m.mesh.material.dispose();
        this.monsters.splice(i, 1);
        continue;
      }
      const dx = Math.abs(m.x - this.player.x);
      const dy = Math.abs(m.y - this.player.y);
      if (dx < 40 && dy < 28) {
        this.player.x = 120;
        this.player.y = 400;
        this.app.toast('Watch out for the Thunderpath monsters!');
      }
    }

    // Fight interaction — fightable adversaries within range
    let nearFightable = null;
    for (const adv of this.adversaries) {
      if (!adv.defeated && adv.fightable && this.player.distanceTo(adv.x, adv.y) < INTERACT_RANGE) {
        nearFightable = adv; break;
      }
    }
    if (nearFightable) {
      this.player.showPrompt('[E] Fight ' + nearFightable.name + '!');
      if (this.player.interactPressed()) {
        nearFightable.defeat();
        this.app.toast(`You drove off ${nearFightable.name}!`);
        const obj = this.chapter.objectives.find(o => o.type === 'defeat' && o.targetId === nearFightable.id);
        if (obj && !this.objectives.isComplete(obj.id)) this.objectives.complete(obj.id);
      }
    }

    // NPC interaction
    let nearNPC = null;
    for (const npc of this.npcs) {
      if (this.player.distanceTo(npc.x, npc.y) < INTERACT_RANGE) { nearNPC = npc; break; }
    }
    if (nearNPC) {
      if (!nearFightable) this.player.showPrompt('[E] Talk to ' + nearNPC.name);
      if (this.player.interactPressed()) {
        const obj = this.chapter.objectives.find(o => o.type === 'talk' && o.targetId === nearNPC.id);
        this.dialogue.start(nearNPC.dialogueId, () => {
          nearNPC.markTalked();
          if (obj && !this.objectives.isComplete(obj.id)) this.objectives.complete(obj.id);
        });
      }
    } else if (!nearFightable) {
      this.player.hidePrompt();
    }

    // Prey collection
    for (const prey of this.preyItems) {
      if (!prey.collected && this.player.distanceTo(prey.x, prey.y) < PREY_COLLECT_RANGE) {
        prey.collected = true;
        prey.el.remove();
        this.preyCount++;
        this.app.toast(`Caught prey! (${this.preyCount}/3)`);
        const obj = this.chapter.objectives.find(o => o.type === 'collect' && o.itemId === 'prey');
        if (obj && this.preyCount >= obj.count) this.objectives.complete(obj.id);
      }
    }

    // Zone triggers
    for (const zone of this.zones) {
      const inZone = this.player.x > zone.x && this.player.x < zone.x + zone.w &&
                     this.player.y > zone.y && this.player.y < zone.y + zone.h;
      if (inZone) {
        const obj = this.chapter.objectives.find(o => o.type === 'zone' && o.zoneId === zone.id);
        if (obj && !this.objectives.isComplete(obj.id)) {
          this.objectives.complete(obj.id);
          this.app.toast(zone.label);
        }
      }
      // Update zone label position
      const pct = this.app.worldToScreenPct(
        new THREE.Vector3(zone.x + zone.w / 2 - 400, 8, zone.y + zone.h / 2 - 290)
      );
      zone.lbl.style.left = pct.left;
      zone.lbl.style.top = pct.top;
    }

    // Update prey labels
    for (const prey of this.preyItems) {
      if (!prey.collected) {
        const pct = this.app.worldToScreenPct(
          new THREE.Vector3(prey.x - 400, 18, prey.y - 290)
        );
        prey.el.style.left = pct.left;
        prey.el.style.top = pct.top;
      }
    }

    // Exit zone label
    const ez = this.exitZoneData;
    const exitPct = this.app.worldToScreenPct(
      new THREE.Vector3(ez.x + ez.w / 2 - 400, 12, ez.y - 290)
    );
    this._exitLabelEl.style.left = exitPct.left;
    this._exitLabelEl.style.top  = exitPct.top;

    // Exit transition
    if (this.exitUnlocked) {
      const inExit = this.player.x > ez.x && this.player.x < ez.x + ez.w &&
                     this.player.y > ez.y && this.player.y < ez.y + ez.h;
      if (inExit) this._nextScene();
    }
  }

  destroy() {
    window.removeEventListener('keydown', this._escHandler);
    if (this._hazardInterval) clearInterval(this._hazardInterval);
    this.player.destroy();
    this.npcs.forEach(n => n.destroy());
    this.adversaries.forEach(a => a.destroy());
    this.dialogue.destroy();
    this.objectives.destroy();
    this.preyItems.forEach(p => p.el.remove());
    this.zones.forEach(z => z.lbl.remove());
    if (this._exitLabelEl) this._exitLabelEl.remove();
    this.monsters.forEach(m => {
      this.app.sceneGroup.remove(m.mesh);
      m.mesh.geometry.dispose();
      m.mesh.material.dispose();
    });
  }
}
