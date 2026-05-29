// 仪表盘视图
const Dashboard = {
  render() {
    const month = App.currentMonth();
    const stats = Store.getStats(month);
    const [year, mon] = month.split('-');
    const monthLabel = `${year}年${parseInt(mon)}月`;

    return `
      <div class="view active" id="view-dashboard">
        <div class="view-header">
          <h2>仪表盘 · ${monthLabel}</h2>
          <p>三账号内容进度概览，目标：各 8 条/月</p>
        </div>

        <div class="dashboard-grid">
          ${stats.byAccount.map(acc => this._accountCard(acc)).join('')}
        </div>

        <div class="card" style="padding:24px">
          <h3 style="font-size:0.95rem;font-weight:600;margin-bottom:16px">📋 待办事项</h3>
          ${this._pendingList(stats)}
        </div>
      </div>
    `;
  },

  _accountCard(acc) {
    const pct = Math.round((acc.total / acc.target) * 100);
    const circumference = 2 * Math.PI * 27;
    const offset = circumference - (Math.min(pct, 100) / 100) * circumference;

    return `
      <div class="card dashboard-card ${acc.slug === 'bainian-cuili' ? 'bncl' : acc.slug === 'hansgrohe-hz' ? 'hsgy' : 'whm'}">
        <h3>${acc.name}</h3>
        <p class="account-target">月度目标 ${acc.target} 条 · 已完成 ${acc.total} 条</p>
        <div class="progress-ring">
          <svg viewBox="0 0 64 64">
            <circle class="bg" cx="32" cy="32" r="27"/>
            <circle class="fg" cx="32" cy="32" r="27"
              stroke="${acc.color}" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
          </svg>
          <div class="progress-text">
            <div class="big">${pct}%</div>
            <div class="small">完成率</div>
          </div>
        </div>
        <div class="stage-dots">
          ${Object.entries(acc.stageCount).map(([stage, count]) => {
            if (count === 0) return '';
            return `<span class="stage-dot ${stage === 'script_review' || stage === 'final_review' ? 'warn' : ''}">${App.stageLabel(stage)}: ${count}</span>`;
          }).join('')}
        </div>
      </div>
    `;
  },

  _pendingList(stats) {
    const month = App.currentMonth();
    const reviewItems = Store.getContentItems({ month })
      .filter(i => i.stage === 'script_review' || i.stage === 'final_review');

    if (reviewItems.length === 0) {
      return `<div class="empty-state"><p>暂无待审核内容</p></div>`;
    }

    return reviewItems.map(item => {
      const acc = Store.getAccount(item.accountId);
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border)">
          <div>
            <span class="badge badge-stage" style="margin-right:8px">${App.stageLabel(item.stage)}</span>
            <span style="font-size:0.85rem;font-weight:500">${item.title}</span>
            <span style="font-size:0.75rem;color:var(--text-muted);margin-left:8px">${acc ? acc.name : ''}</span>
          </div>
          <button class="btn btn-gold btn-sm" onclick="location.hash='pipeline';setTimeout(()=>Pipeline.openItem('${item.id}'),100)">去审核</button>
        </div>
      `;
    }).join('') + `
      <div style="margin-top:16px">
        <button class="btn btn-primary" onclick="location.hash='pipeline'">进入流水线看板</button>
      </div>`;
  },

  afterRender() {},
};
