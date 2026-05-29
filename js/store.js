// 数据持久化层 - localStorage CRUD
const Store = {
  _key: 'wf_data',

  _load() {
    const raw = localStorage.getItem(this._key);
    return raw ? JSON.parse(raw) : null;
  },

  _save(data) {
    localStorage.setItem(this._key, JSON.stringify(data));
  },

  init() {
    if (!this._load()) {
      this._save({
        accounts: SEED.accounts,
        directions: SEED.directions,
        templates: SEED.templates,
        contentItems: SEED.contentItems,
      });
    }
  },

  // ---- Accounts ----
  getAccounts() {
    return this._load().accounts;
  },

  getAccount(id) {
    return this._load().accounts.find(a => a.id === id);
  },

  // ---- Directions ----
  getDirections(brand) {
    const all = this._load().directions;
    return brand ? all.filter(d => d.brand === brand) : all;
  },

  getDirection(id) {
    return this._load().directions.find(d => d.id === id);
  },

  // ---- Templates ----
  getTemplates() {
    return this._load().templates;
  },

  getTemplate(id) {
    return this._load().templates.find(t => t.id === id);
  },

  getTemplateByDirection(directionId) {
    return this._load().templates.find(t => t.directionId === directionId);
  },

  saveTemplate(id, structure) {
    const data = this._load();
    const tpl = data.templates.find(t => t.id === id);
    if (tpl) {
      tpl.structure = structure;
      tpl.updatedAt = new Date().toISOString();
      this._save(data);
    }
  },

  // ---- Content Items ----
  getContentItems(filter = {}) {
    let items = this._load().contentItems;
    if (filter.accountId) items = items.filter(i => i.accountId === filter.accountId);
    if (filter.stage) items = items.filter(i => i.stage === filter.stage);
    if (filter.month) {
      items = items.filter(i => i.scheduledDate && i.scheduledDate.startsWith(filter.month));
    }
    return items.sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''));
  },

  getContentItem(id) {
    return this._load().contentItems.find(i => i.id === id);
  },

  addContentItem(item) {
    const data = this._load();
    item.id = 'ci-' + Date.now();
    item.createdAt = new Date().toISOString();
    data.contentItems.push(item);
    this._save(data);
    return item;
  },

  updateContentItem(id, updates) {
    const data = this._load();
    const idx = data.contentItems.findIndex(i => i.id === id);
    if (idx !== -1) {
      Object.assign(data.contentItems[idx], updates, { updatedAt: new Date().toISOString() });
      this._save(data);
      return data.contentItems[idx];
    }
    return null;
  },

  deleteContentItem(id) {
    const data = this._load();
    data.contentItems = data.contentItems.filter(i => i.id !== id);
    this._save(data);
  },

  moveStage(id, newStage) {
    return this.updateContentItem(id, { stage: newStage });
  },

  // ---- Stats helpers ----
  getStats(month) {
    const items = this.getContentItems({ month });
    const accounts = this.getAccounts();
    const stages = ['topic', 'script', 'script_review', 'shooting', 'final_review', 'published', 'retrospective'];
    const stageLabels = {
      topic: '选题', script: '脚本', script_review: '脚本审核',
      shooting: '拍摄剪辑', final_review: '成片审核', published: '已发布', retrospective: '已复盘',
    };

    const byAccount = accounts.map(acc => {
      const accItems = items.filter(i => i.accountId === acc.id);
      const stageCount = {};
      stages.forEach(s => { stageCount[s] = accItems.filter(i => i.stage === s).length; });
      return {
        ...acc,
        total: accItems.length,
        target: 8,
        stageCount,
      };
    });

    return { byAccount, total: items.length, grandTarget: accounts.length * 8, stageLabels };
  },
};
