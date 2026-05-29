// 月度内容日历视图
const Calendar = {
  _month: App.currentMonth(),
  _selectedAccount: 'all',

  render() {
    // Don't reset _month here — it's managed by prevMonth/nextMonth
    // Only sync if navigating from another view with a stale month
    const [year, mon] = this._month.split('-');
    const monthLabel = `${year}年${parseInt(mon)}月`;
    const accounts = Store.getAccounts();

    return `
      <div class="view active" id="view-calendar">
        <div class="view-header">
          <h2>内容日历</h2>
          <p>按账号规划月度排期，每账号 8 条/月</p>
        </div>

        <div class="calendar-controls">
          <button class="btn btn-outline btn-sm" onclick="Calendar.prevMonth()">← 上月</button>
          <span class="month-label">${monthLabel}</span>
          <button class="btn btn-outline btn-sm" onclick="Calendar.nextMonth()">下月 →</button>
          <select onchange="Calendar.filterAccount(this.value)" style="margin-left:16px;padding:6px 12px;border:1px solid var(--border);border-radius:6px;font-size:0.83rem">
            <option value="all">全部账号</option>
            ${accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}
          </select>
          <button class="btn btn-gold btn-sm" style="margin-left:auto" onclick="Calendar.openNewItem()">+ 新建内容</button>
        </div>

        <div class="calendar-grid" id="calendarGrid">
          ${this._renderCalendars()}
        </div>

        <div id="dayDetail" style="margin-top:24px"></div>
      </div>
    `;
  },

  _renderCalendars() {
    const accounts = Store.getAccounts().filter(a =>
      this._selectedAccount === 'all' || a.id === this._selectedAccount
    );

    if (accounts.length === 0) return '<p>暂无账号</p>';

    return accounts.map(acc => this._renderAccountCalendar(acc)).join('');
  },

  _renderAccountCalendar(acc) {
    const [year, mon] = this._month.split('-');
    const monthInt = parseInt(mon);
    const daysInMonth = new Date(parseInt(year), monthInt, 0).getDate();
    const firstDay = new Date(parseInt(year), monthInt - 1, 1).getDay();
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

    const items = Store.getContentItems({ accountId: acc.id, month: this._month });
    const itemMap = {};
    items.forEach(i => {
      if (i.scheduledDate) {
        const day = i.scheduledDate.split('-')[2];
        if (!itemMap[day]) itemMap[day] = [];
        itemMap[day].push(i);
      }
    });

    const dayHeaders = ['日', '一', '二', '三', '四', '五', '六'];
    let cells = dayHeaders.map(d => `<div class="day-header">${d}</div>`).join('');

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
      cells += `<div class="day-cell empty"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${this._month}-${String(d).padStart(2, '0')}`;
      const hasContent = itemMap[String(d)] || itemMap[d];
      const isToday = dateStr === todayStr;
      const cls = `day-cell${isToday ? ' today' : ''}${hasContent ? ' has-content' : ''}`;
      const content = hasContent ? itemMap[String(d)] || itemMap[d] : [];
      const dotColors = content.map(ci => {
        const a = Store.getAccount(ci.accountId);
        return a ? a.color : '#999';
      }).slice(0, 3);

      cells += `
        <div class="${cls}" onclick="Calendar.showDayDetail('${dateStr}', '${acc.id}')">
          ${d}
          <div style="display:flex;gap:2px;margin-top:2px">
            ${dotColors.map(c => `<span class="dot" style="background:${c}"></span>`).join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="card calendar-account">
        <h3>
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${acc.color}"></span>
          ${acc.name}
        </h3>
        <p class="count-label">${items.length} / 8 条已规划</p>
        <div class="calendar-days">${cells}</div>
      </div>
    `;
  },

  showDayDetail(dateStr, accountId) {
    const items = Store.getContentItems({})
      .filter(i => i.scheduledDate === dateStr && i.accountId === accountId);
    const acc = Store.getAccount(accountId);
    const container = document.getElementById('dayDetail');

    container.innerHTML = `
      <div class="card" style="padding:20px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <h4 style="font-size:0.95rem;font-weight:600">${dateStr} · ${acc ? acc.name : ''}</h4>
          <button class="btn btn-gold btn-sm" onclick="Calendar.openNewItem('${dateStr}', '${accountId}')">+ 添加内容</button>
        </div>
        ${items.length === 0 ? '<div class="empty-state"><p>当天暂无内容安排</p></div>' :
          items.map(item => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
              <div>
                <span class="badge badge-stage" style="margin-right:8px;background:${App.stageColor(item.stage)};color:#FFF">${App.stageLabel(item.stage)}</span>
                <span style="font-size:0.85rem">${item.title}</span>
                ${item.directionId ? `<span style="font-size:0.7rem;color:var(--text-muted);margin-left:6px">${(Store.getDirection(item.directionId)||{}).name||''}</span>` : ''}
              </div>
              <button class="btn btn-outline btn-xs" onclick="Pipeline.openItem('${item.id}')">详情</button>
            </div>
          `).join('')
        }
      </div>
    `;
  },

  openNewItem(dateStr, accountId) {
    Pipeline.openNewItem(dateStr || '', accountId || '');
  },

  filterAccount(accountId) {
    this._selectedAccount = accountId;
    document.getElementById('calendarGrid').innerHTML = this._renderCalendars();
  },

  prevMonth() {
    const [y, m] = this._month.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    this._month = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    this._refresh();
  },

  nextMonth() {
    const [y, m] = this._month.split('-').map(Number);
    const d = new Date(y, m, 1);
    this._month = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    this._refresh();
  },

  _refresh() {
    const grid = document.getElementById('calendarGrid');
    if (grid) grid.innerHTML = this._renderCalendars();
    const detail = document.getElementById('dayDetail');
    if (detail) detail.innerHTML = '';
    // Update month label
    const label = document.querySelector('.month-label');
    if (label) {
      const [y, m] = this._month.split('-');
      label.textContent = `${y}年${parseInt(m)}月`;
    }
  },

  afterRender() {},
};
