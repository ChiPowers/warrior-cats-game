export class ObjectiveSystem {
  constructor(app, objectives) {
    this.objectives = objectives.map(o => ({ ...o, complete: false }));
    this._onChange = null;

    this.el = document.createElement('div');
    this.el.style.cssText = `
      position:fixed; top:18px; left:18px;
      font-family:Georgia,serif; pointer-events:none; z-index:100;
    `;

    const header = document.createElement('div');
    header.style.cssText = 'color:#FFD700;font-weight:bold;font-size:13px;margin-bottom:5px;text-shadow:0 1px 3px #000,0 0 8px #000;';
    header.textContent = 'Objectives';
    this.el.appendChild(header);

    this._items = [];
    this.objectives.forEach(obj => {
      const item = document.createElement('div');
      item.style.cssText = 'color:#cccccc;font-size:11px;margin-bottom:2px;text-shadow:0 1px 3px #000;';
      item.textContent = `○ ${obj.label}`;
      this.el.appendChild(item);
      this._items.push(item);
    });

    app.uiRoot.appendChild(this.el);
  }

  onComplete(fn) { this._onChange = fn; }

  complete(objId) {
    const obj = this.objectives.find(o => o.id === objId);
    if (!obj || obj.complete) return;
    obj.complete = true;
    const idx = this.objectives.indexOf(obj);
    this._items[idx].style.color = '#88ff88';
    this._items[idx].textContent = `✓ ${obj.label}`;
    if (this.allComplete()) this._onChange && this._onChange();
  }

  isComplete(objId) {
    const obj = this.objectives.find(o => o.id === objId);
    return obj ? obj.complete : false;
  }

  allComplete() { return this.objectives.every(o => o.complete); }

  getObjectivesOfType(type) { return this.objectives.filter(o => o.type === type && !o.complete); }

  destroy() { this.el.remove(); }
}
