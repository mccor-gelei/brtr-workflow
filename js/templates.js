// 脚本模板管理视图
const Templates = {
  _filterBrand: 'all',

  render() {
    return `
      <div class="view active" id="view-templates">
        <div class="view-header">
          <h2>脚本模板库</h2>
          <p>按选题方向管理标准脚本模板，执行人复制模板后修改方向即可</p>
        </div>

        <div class="templates-filter">
          <button class="btn ${this._filterBrand === 'all' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="Templates.setFilter('all')">全部</button>
          <button class="btn ${this._filterBrand === 'bainian' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="Templates.setFilter('bainian')">百年品牌 (5)</button>
          <button class="btn ${this._filterBrand === 'woheman' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="Templates.setFilter('woheman')">沃赫曼 (3)</button>
        </div>

        <div id="templateList">
          ${this._renderTemplates()}
        </div>
      </div>
    `;
  },

  _renderTemplates() {
    const templates = Store.getTemplates();
    const filtered = this._filterBrand === 'all'
      ? templates
      : templates.filter(t => {
          const dir = Store.getDirection(t.directionId);
          return dir && dir.brand === this._filterBrand;
        });

    if (filtered.length === 0) {
      return '<div class="empty-state"><p>暂无模板</p></div>';
    }

    return filtered.map(tpl => this._renderTemplateCard(tpl)).join('');
  },

  _renderTemplateCard(tpl) {
    const dir = Store.getDirection(tpl.directionId);
    const brand = dir ? (dir.brand === 'bainian' ? '百年' : '沃赫曼') : '';
    const brandAccent = dir && dir.brand === 'bainian' ? 'var(--text)' : 'var(--brown)';

    return `
      <div class="card template-card">
        <div class="template-card-header">
          <div>
            <h3>${tpl.name}</h3>
            <span class="direction-tag" style="background:${brandAccent === 'var(--text)' ? 'rgba(26,26,26,0.08)' : 'rgba(139,69,19,0.08)'};color:${brandAccent}">${dir ? dir.name : ''} · ${brand}</span>
          </div>
          <div class="btn-group">
            <button class="btn btn-outline btn-sm" onclick="Templates.copyTemplate('${tpl.id}')">📋 复制</button>
            <button class="btn btn-outline btn-sm" onclick="Templates.editTemplate('${tpl.id}')">✏️ 编辑</button>
          </div>
        </div>

        <div class="template-sections">
          ${tpl.structure.sections.map(s => `
            <div class="template-section">
              <div class="section-label">${s.label}</div>
              <div class="section-placeholder">${s.placeholder}</div>
            </div>
          `).join('')}
        </div>

        <div class="template-notes">
          <div class="template-note">
            <div class="note-label">🎤 口播要点</div>
            <div class="note-text">${tpl.structure.notes?.voiceover || '待填写'}</div>
          </div>
          <div class="template-note">
            <div class="note-label">🎬 B-roll 建议</div>
            <div class="note-text">${tpl.structure.notes?.broll || '待填写'}</div>
          </div>
          <div class="template-note">
            <div class="note-label">🛠 道具/场景准备</div>
            <div class="note-text">${tpl.structure.notes?.props || '待填写'}</div>
          </div>
        </div>

        <!-- Review Checklist Preview -->
        <div class="checklist">
          <h4>🔍 审核清单（脚本审核时逐项确认）</h4>
          ${tpl.structure.reviewChecklist.map(c => `
            <div class="checklist-item">
              <div class="check-content">
                <div class="check-label">${c.label}</div>
                <div class="check-question">${c.question}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  setFilter(brand) {
    this._filterBrand = brand;
    document.getElementById('templateList').innerHTML = this._renderTemplates();
    // Update button states
    document.querySelectorAll('.templates-filter .btn').forEach(btn => {
      btn.classList.remove('btn-primary');
      btn.classList.add('btn-outline');
    });
    const activeBtn = document.querySelector(`.templates-filter .btn:nth-child(${brand === 'all' ? 1 : brand === 'bainian' ? 2 : 3})`);
    if (activeBtn) {
      activeBtn.classList.remove('btn-outline');
      activeBtn.classList.add('btn-primary');
    }
  },

  editTemplate(id) {
    const tpl = Store.getTemplate(id);
    if (!tpl) return;
    const dir = Store.getDirection(tpl.directionId);

    const body = `
      <div class="form-group">
        <label>模板名称</label>
        <input id="tplName" value="${tpl.name}">
      </div>
      <div class="form-group">
        <label>选题方向</label>
        <input value="${dir ? dir.name : ''}" disabled style="background:var(--bg)">
      </div>
      <h4 style="font-size:0.85rem;font-weight:600;margin:20px 0 12px">分镜结构</h4>
      ${tpl.structure.sections.map((s, i) => `
        <div class="form-row" style="margin-bottom:10px">
          <div class="form-group" style="margin-bottom:0">
            <label>段落 ${i+1} 标签</label>
            <input id="secLabel${i}" value="${s.label}">
          </div>
          <div class="form-group" style="margin-bottom:0">
            <label>提示文案</label>
            <input id="secPlaceholder${i}" value="${s.placeholder}">
          </div>
        </div>
      `).join('')}
      <h4 style="font-size:0.85rem;font-weight:600;margin:20px 0 12px">制作备注</h4>
      <div class="form-group">
        <label>口播要点</label>
        <textarea id="tplVoiceover">${tpl.structure.notes?.voiceover || ''}</textarea>
      </div>
      <div class="form-group">
        <label>B-roll 建议</label>
        <textarea id="tplBroll">${tpl.structure.notes?.broll || ''}</textarea>
      </div>
      <div class="form-group">
        <label>道具/场景准备</label>
        <textarea id="tplProps">${tpl.structure.notes?.props || ''}</textarea>
      </div>
    `;

    const footer = `
      <button class="btn btn-outline" onclick="App.closeModal()">取消</button>
      <button class="btn btn-gold" onclick="Templates.saveTemplate('${id}')">保存模板</button>
    `;

    App.showModal(`✏️ 编辑模板 · ${tpl.name}`, body, footer);
  },

  saveTemplate(id) {
    const tpl = Store.getTemplate(id);
    if (!tpl) return;

    const name = document.getElementById('tplName')?.value.trim();
    const structure = {
      sections: tpl.structure.sections.map((s, i) => ({
        ...s,
        label: document.getElementById(`secLabel${i}`)?.value || s.label,
        placeholder: document.getElementById(`secPlaceholder${i}`)?.value || s.placeholder,
      })),
      notes: {
        voiceover: document.getElementById('tplVoiceover')?.value || '',
        broll: document.getElementById('tplBroll')?.value || '',
        props: document.getElementById('tplProps')?.value || '',
      },
      reviewChecklist: tpl.structure.reviewChecklist,
    };

    Store.saveTemplate(id, structure);
    if (name) {
      const data = JSON.parse(localStorage.getItem('wf_data'));
      const tplData = data.templates.find(t => t.id === id);
      if (tplData) tplData.name = name;
      localStorage.setItem('wf_data', JSON.stringify(data));
    }

    App.closeModal();
    document.getElementById('templateList').innerHTML = this._renderTemplates();
  },

  copyTemplate(id) {
    const tpl = Store.getTemplate(id);
    if (!tpl) return;

    // Copy template text to clipboard for use in script writing
    const lines = [];
    lines.push(`【${tpl.name}】脚本模板`);
    lines.push('');
    tpl.structure.sections.forEach(s => {
      lines.push(`## ${s.label}`);
      lines.push(`${s.placeholder}`);
      lines.push('');
    });
    if (tpl.structure.notes?.voiceover) lines.push(`口播要点：${tpl.structure.notes.voiceover}`);
    if (tpl.structure.notes?.broll) lines.push(`B-roll建议：${tpl.structure.notes.broll}`);
    if (tpl.structure.notes?.props) lines.push(`道具准备：${tpl.structure.notes.props}`);

    const text = lines.join('\n');
    navigator.clipboard.writeText(text).then(() => {
      alert('模板内容已复制到剪贴板，可粘贴到脚本编辑区使用。');
    }).catch(() => {
      alert('复制失败，请手动复制。\n\n' + text);
    });
  },

  afterRender() {},
};
