// 流水线看板视图
const Pipeline = {
  _filterAccount: 'all',

  render() {
    const stages = ['topic', 'script', 'script_review', 'shooting', 'final_review', 'published', 'retrospective'];
    const accounts = Store.getAccounts();

    return `
      <div class="view active" id="view-pipeline">
        <div class="view-header" style="display:flex;align-items:center;justify-content:space-between">
          <div>
            <h2>流水线看板</h2>
            <p>选题 → 脚本 → 脚本审核 → 拍摄剪辑 → 成片审核 → 发布 → 复盘</p>
          </div>
          <div style="display:flex;gap:10px;align-items:center">
            <select onchange="Pipeline.setFilter(this.value)" style="padding:6px 12px;border:1px solid var(--border);border-radius:6px;font-size:0.83rem">
              <option value="all">全部账号</option>
              ${accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}
            </select>
            <button class="btn btn-gold" onclick="Pipeline.openNewItem()">+ 新建内容</button>
          </div>
        </div>

        <div class="pipeline-board" id="pipelineBoard">
          ${stages.map(stage => this._renderColumn(stage)).join('')}
        </div>
      </div>
    `;
  },

  _renderColumn(stage) {
    const items = Store.getContentItems(this._filterAccount === 'all' ? {} : { accountId: this._filterAccount })
      .filter(i => i.stage === stage);

    return `
      <div class="pipeline-col" data-stage="${stage}">
        <div class="pipeline-col-header">
          <h4>${App.stageLabel(stage)}</h4>
          <span class="count">${items.length}</span>
        </div>
        <div class="pipeline-col-body">
          ${items.map(item => this._renderCard(item)).join('')}
          ${items.length === 0 ? `<div class="empty-state"><p style="font-size:0.75rem">暂无内容</p></div>` : ''}
        </div>
      </div>
    `;
  },

  _renderCard(item) {
    const acc = Store.getAccount(item.accountId);
    const dir = Store.getDirection(item.directionId);
    return `
      <div class="pipeline-card" onclick="Pipeline.openItem('${item.id}')">
        <div class="card-title">${item.title}</div>
        <div class="card-meta">
          <span>
            <span class="account-tag" style="background:${acc ? acc.color : '#999'}">${acc ? acc.name : ''}</span>
            ${dir ? `<span style="margin-left:4px">${dir.name}</span>` : ''}
          </span>
          <span>${item.scheduledDate ? App.formatDate(item.scheduledDate) : ''}</span>
        </div>
      </div>
    `;
  },

  setFilter(accountId) {
    this._filterAccount = accountId;
    const board = document.getElementById('pipelineBoard');
    if (board) {
      const stages = ['topic', 'script', 'script_review', 'shooting', 'final_review', 'published', 'retrospective'];
      board.innerHTML = stages.map(stage => this._renderColumn(stage)).join('');
    }
  },

  // ---- Content Item Detail Modal ----
  openItem(id) {
    const item = Store.getContentItem(id);
    if (!item) return;
    const acc = Store.getAccount(item.accountId);
    const dir = Store.getDirection(item.directionId);
    const tpl = dir ? Store.getTemplateByDirection(dir.id) : null;

    const body = `
      <div class="form-row">
        <div class="form-group">
          <label>内容标题</label>
          <input id="editTitle" value="${item.title || ''}" placeholder="输入内容标题">
        </div>
        <div class="form-group">
          <label>所属账号</label>
          <select id="editAccount">${Store.getAccounts().map(a => `<option value="${a.id}" ${item.accountId === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>选题方向</label>
          <select id="editDirection">${Store.getDirections().map(d => `<option value="${d.id}" ${item.directionId === d.id ? 'selected' : ''}>${d.name} (${d.brand === 'bainian' ? '百年' : '沃赫曼'})</option>`).join('')}</select>
        </div>
        <div class="form-group">
          <label>排期日期</label>
          <input type="date" id="editDate" value="${item.scheduledDate || ''}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>当前阶段</label>
          <select id="editStage">
            ${['topic','script','script_review','shooting','final_review','published','retrospective'].map(s =>
              `<option value="${s}" ${item.stage === s ? 'selected' : ''}>${App.stageLabel(s)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>成片链接</label>
          <input id="editVideoUrl" value="${item.video?.url || ''}" placeholder="拍摄完成后填入链接">
        </div>
      </div>

      <div class="form-group">
        <label>脚本内容</label>
        <textarea id="editScript" placeholder="根据模板编写脚本内容..." style="min-height:140px">${item.script?.content || ''}</textarea>
      </div>

      ${tpl ? `
        <details style="margin-bottom:16px">
          <summary style="cursor:pointer;font-size:0.83rem;font-weight:600;color:var(--gold)">📄 查看脚本模板结构</summary>
          <div style="margin-top:10px;padding:16px;background:var(--bg);border-radius:6px">
            ${tpl.structure.sections.map(s => `
              <div style="margin-bottom:8px">
                <span style="font-size:0.72rem;color:var(--gold);font-weight:600">${s.label}</span>
                <p style="font-size:0.78rem;color:var(--text-muted)">${s.placeholder}</p>
              </div>
            `).join('')}
          </div>
        </details>
      ` : ''}

      ${item.stage === 'script_review' || item.stage === 'final_review' ? this._reviewSection(item) : ''}

      ${item.stage === 'retrospective' || item.retrospective ? `
        <div class="form-group">
          <label>复盘记录</label>
          <textarea id="editRetro" class="retro-textarea" placeholder="数据表现、亮点、改进点...">${item.retrospective?.notes || ''}</textarea>
        </div>
        <div class="form-group">
          <label>经验沉淀</label>
          <textarea id="editLearnings" class="retro-textarea" placeholder="可复用的方法论、避坑指南...">${item.retrospective?.learnings || ''}</textarea>
        </div>
      ` : ''}
    `;

    let footer = `
      <button class="btn btn-outline" onclick="App.closeModal()">取消</button>
      <button class="btn btn-danger btn-sm" onclick="Pipeline.confirmDelete('${item.id}')">删除</button>
      <button class="btn btn-primary" onclick="Pipeline.saveItem('${item.id}')">保存</button>
    `;

    // Add stage action buttons
    if (item.stage === 'script_review') {
      footer = `
        <button class="btn btn-outline" onclick="Pipeline.reviewScript('${item.id}', false)">驳回脚本</button>
        <button class="btn btn-outline" onclick="App.closeModal()">取消</button>
        <button class="btn btn-gold" onclick="Pipeline.reviewScript('${item.id}', true)">审核通过 → 拍摄</button>
      ` + footer.replace(/<button class="btn btn-primary".*?<\/button>/, '');
    } else if (item.stage === 'final_review') {
      footer = `
        <button class="btn btn-outline" onclick="Pipeline.reviewVideo('${item.id}', false)">驳回修改</button>
        <button class="btn btn-outline" onclick="App.closeModal()">取消</button>
        <button class="btn btn-gold" onclick="Pipeline.reviewVideo('${item.id}', true)">审核通过 → 发布</button>
      ` + footer.replace(/<button class="btn btn-primary".*?<\/button>/, '');
    }

    App.showModal(`📋 ${item.title || '内容详情'}`, body, footer);
  },

  _reviewSection(item) {
    const review = item.script?.reviewChecklist || (() => {
      const dir = Store.getDirection(item.directionId);
      const tpl = dir ? Store.getTemplateByDirection(dir.id) : null;
      return tpl ? tpl.structure.reviewChecklist.map(c => ({...c})) : [];
    })();

    return `
      <div class="checklist">
        <h4>🔍 ${item.stage === 'script_review' ? '脚本' : '成片'}审核清单</h4>
        ${review.map((c, i) => `
          <div class="checklist-item">
            <input type="checkbox" id="check_${c.key}" ${c.passed ? 'checked' : ''}>
            <div class="check-content">
              <div class="check-label">${c.label}</div>
              <div class="check-question">${c.question}</div>
            </div>
          </div>
        `).join('')}
        <div class="form-group" style="margin-top:12px">
          <label>审核备注</label>
          <textarea id="editReviewNotes" placeholder="审核意见...">${item.script?.reviewNotes || item.video?.reviewNotes || ''}</textarea>
        </div>
      </div>
    `;
  },

  // ---- Open new item modal ----
  openNewItem(prefillDate, prefillAccount) {
    const accounts = Store.getAccounts();
    const defaultAcc = prefillAccount || accounts[0].id;

    const body = `
      <div class="form-row">
        <div class="form-group">
          <label>内容标题</label>
          <input id="newTitle" placeholder="输入内容标题">
        </div>
        <div class="form-group">
          <label>所属账号</label>
          <select id="newAccount">${accounts.map(a => `<option value="${a.id}" ${defaultAcc === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>选题方向</label>
          <select id="newDirection">${Store.getDirections().map(d => `<option value="${d.id}">${d.name} (${d.brand === 'bainian' ? '百年' : '沃赫曼'})</option>`).join('')}</select>
        </div>
        <div class="form-group">
          <label>排期日期</label>
          <input type="date" id="newDate" value="${prefillDate || ''}">
        </div>
      </div>
      <div class="form-group">
        <label>脚本内容</label>
        <textarea id="newScript" placeholder="根据模板编写脚本..." style="min-height:120px"></textarea>
      </div>
      <p style="font-size:0.75rem;color:var(--text-muted)">创建后处于「选题」阶段，可在看板中拖拽流转</p>
    `;

    const footer = `
      <button class="btn btn-outline" onclick="App.closeModal()">取消</button>
      <button class="btn btn-gold" onclick="Pipeline.createItem()">创建</button>
    `;

    App.showModal('➕ 新建内容', body, footer);
  },

  createItem() {
    const title = document.getElementById('newTitle').value.trim();
    const accountId = document.getElementById('newAccount').value;
    const directionId = document.getElementById('newDirection').value;
    const scheduledDate = document.getElementById('newDate').value;
    const scriptContent = document.getElementById('newScript').value.trim();

    if (!title) { alert('请输入内容标题'); return; }

    const dir = Store.getDirection(directionId);
    const tpl = dir ? Store.getTemplateByDirection(dir.id) : null;

    Store.addContentItem({
      accountId,
      directionId,
      title,
      stage: 'topic',
      scheduledDate,
      script: {
        content: scriptContent,
        reviewer: '',
        reviewNotes: '',
        passed: false,
        reviewChecklist: tpl ? tpl.structure.reviewChecklist.map(c => ({...c, passed: false})) : [],
      },
      video: { url: '', reviewer: '', reviewNotes: '', passed: false },
      retrospective: null,
    });

    App.closeModal();
    this._refreshBoard();
  },

  saveItem(id) {
    const title = document.getElementById('editTitle')?.value.trim();
    const accountId = document.getElementById('editAccount')?.value;
    const directionId = document.getElementById('editDirection')?.value;
    const scheduledDate = document.getElementById('editDate')?.value;
    const stage = document.getElementById('editStage')?.value;
    const scriptContent = document.getElementById('editScript')?.value || '';
    const videoUrl = document.getElementById('editVideoUrl')?.value || '';
    const retroNotes = document.getElementById('editRetro')?.value || '';
    const retroLearnings = document.getElementById('editLearnings')?.value || '';

    if (!title) { alert('请输入内容标题'); return; }

    const updates = { title, accountId, directionId, scheduledDate, stage };
    updates.script = { ...Store.getContentItem(id).script, content: scriptContent };
    updates.video = { ...Store.getContentItem(id).video, url: videoUrl };

    if (retroNotes || retroLearnings) {
      updates.retrospective = { notes: retroNotes, learnings: retroLearnings };
    }

    Store.updateContentItem(id, updates);
    App.closeModal();
    this._refreshBoard();
  },

  reviewScript(id, passed) {
    const item = Store.getContentItem(id);
    const notes = document.getElementById('editReviewNotes')?.value || '';

    // Read checklist state
    const checklist = item.script?.reviewChecklist || [];
    checklist.forEach(c => {
      const cb = document.getElementById('check_' + c.key);
      if (cb) c.passed = cb.checked;
    });

    const allPassed = checklist.every(c => c.passed);

    if (passed && !allPassed) {
      alert('请确认所有审核项均已通过，才能通过审核。');
      return;
    }

    Store.updateContentItem(id, {
      stage: passed ? 'shooting' : 'script',
      script: { ...item.script, reviewChecklist: checklist, reviewNotes: notes, passed, reviewer: '审核人' },
    });

    App.closeModal();
    this._refreshBoard();
  },

  reviewVideo(id, passed) {
    const item = Store.getContentItem(id);
    const notes = document.getElementById('editReviewNotes')?.value || '';

    Store.updateContentItem(id, {
      stage: passed ? 'published' : 'shooting',
      video: { ...item.video, reviewNotes: notes, passed, reviewer: '审核人' },
    });

    App.closeModal();
    this._refreshBoard();
  },

  confirmDelete(id) {
    if (confirm('确定删除这条内容吗？此操作不可撤销。')) {
      Store.deleteContentItem(id);
      App.closeModal();
      this._refreshBoard();
    }
  },

  _refreshBoard() {
    const board = document.getElementById('pipelineBoard');
    if (board) {
      const stages = ['topic', 'script', 'script_review', 'shooting', 'final_review', 'published', 'retrospective'];
      board.innerHTML = stages.map(stage => this._renderColumn(stage)).join('');
    }
    // Also refresh dashboard if visible
    if (document.getElementById('view-dashboard')) {
      document.getElementById('mainContent').innerHTML = Dashboard.render();
      Dashboard.afterRender();
    }
  },

  afterRender() {},
};
