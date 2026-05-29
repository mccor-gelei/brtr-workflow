// 路由 & 应用初始化
const App = {
  currentView: '',

  init() {
    Store.init();
    this.bindNav();
    this.route();
    window.addEventListener('hashchange', () => this.route());
  },

  bindNav() {
    document.querySelectorAll('.nav-item').forEach(link => {
      link.addEventListener('click', (e) => {
        document.querySelectorAll('.nav-item').forEach(l => l.classList.remove('active'));
        e.currentTarget.classList.add('active');
      });
    });
  },

  route() {
    const hash = location.hash.replace('#', '') || 'dashboard';
    if (this.currentView === hash) return;
    this.currentView = hash;

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(link => {
      link.classList.toggle('active', link.dataset.route === hash);
    });

    const container = document.getElementById('mainContent');
    switch (hash) {
      case 'dashboard': container.innerHTML = Dashboard.render(); Dashboard.afterRender(); break;
      case 'calendar': container.innerHTML = Calendar.render(); Calendar.afterRender(); break;
      case 'pipeline': container.innerHTML = Pipeline.render(); Pipeline.afterRender(); break;
      case 'templates': container.innerHTML = Templates.render(); Templates.afterRender(); break;
      default: container.innerHTML = Dashboard.render(); Dashboard.afterRender();
    }
  },

  navigate(hash) {
    location.hash = hash;
  },

  // Shared modal helper
  showModal(title, bodyHtml, footerHtml = '') {
    const container = document.getElementById('modalContainer');
    container.innerHTML = `
      <div class="modal-overlay" id="modalOverlay">
        <div class="modal">
          <div class="modal-header">
            <h3>${title}</h3>
            <button class="modal-close" onclick="App.closeModal()">✕</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });
  },

  closeModal() {
    document.getElementById('modalContainer').innerHTML = '';
  },

  // Common month helper
  currentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  },

  formatDate(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  },

  stageLabel(stage) {
    const map = {
      topic: '选题', script: '脚本', script_review: '脚本审核',
      shooting: '拍摄剪辑', final_review: '成片审核', published: '已发布', retrospective: '已复盘',
    };
    return map[stage] || stage;
  },

  stageColor(stage) {
    const map = {
      topic: '#9E9E9E', script: '#42A5F5', script_review: '#FFA726',
      shooting: '#AB47BC', final_review: '#EF5350', published: '#66BB6A', retrospective: '#8D6E63',
    };
    return map[stage] || '#999';
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
