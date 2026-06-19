/* ═══════════════════════════════════════════════════════════════
   URBAN VOICE — APP
   app.js — router, state, event handlers, main controller
═══════════════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────
   STATE
───────────────────────────────────────── */
const AppState = {
  currentPage: 'feed',
  currentDetailId: null,
  feedFilter: 'all',
  feedSort: 'score',
  newReportStep: 1,
  newReportData: {
    title: '', description: '', category: '',
    severity: null, affectedPeople: 0,
    imageBase64: null,
    lat: null, lng: null, address: '',
  },
};

/* ─────────────────────────────────────────
   ROUTER / NAVIGATION
───────────────────────────────────────── */
function navigate(page, param) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Update nav items
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.page === page);
  });

  AppState.currentPage = page;
  document.body.dataset.page = page; // for CSS targeting


  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) {
    pageEl.classList.add('active');
    pageEl.scrollTop = 0;
  }

  // Page-specific initialization
  switch (page) {
    case 'feed':
      renderFeed();
      break;
    case 'map':
      // Slight delay to let CSS display take effect before map init
      setTimeout(() => {
        initMainMap();
        updateMapMarkers();
      }, 50);
      break;
    case 'new':
      resetNewReportForm();
      break;
    case 'ranking':
      renderRanking();
      break;
    case 'profile':
      renderProfile();
      break;
    case 'detail':
      AppState.currentDetailId = param || AppState.currentDetailId;
      renderDetail(AppState.currentDetailId);
      break;
  }

  // Re-process Lucide icons
  if (window.lucide) lucide.createIcons();
}

/* ─────────────────────────────────────────
   FEED
───────────────────────────────────────── */
function renderFeed() {
  let reports = recalculateAllScores(getReports());

  // Category filter
  if (AppState.feedFilter !== 'all') {
    reports = reports.filter(r => r.category === AppState.feedFilter);
  }

  // Sort
  const sortVal = document.getElementById('sort-select')?.value || 'score';
  if (sortVal === 'score') {
    reports.sort((a, b) => b.urgencyScore - a.urgencyScore);
  } else if (sortVal === 'recent') {
    reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sortVal === 'confirmations') {
    reports.sort((a, b) => b.confirmations.length - a.confirmations.length);
  }

  const listEl  = document.getElementById('feed-list');
  const emptyEl = document.getElementById('feed-empty');
  if (!listEl) return;

  if (reports.length === 0) {
    listEl.innerHTML = '';
    emptyEl?.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
    return;
  }
  emptyEl?.classList.add('hidden');
  listEl.innerHTML = reports.map(r => renderReportCard(r)).join('');
  if (window.lucide) lucide.createIcons();
}

// Feed filter chips
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('feed-filters')?.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    AppState.feedFilter = chip.dataset.filter;
    renderFeed();
  });
});

/* ─────────────────────────────────────────
   RANKING
───────────────────────────────────────── */
function renderRanking() {
  const reports = recalculateAllScores(getReports())
    .filter(r => r.status !== 'arquivada')
    .sort((a, b) => b.urgencyScore - a.urgencyScore);

  const listEl = document.getElementById('ranking-list');
  if (!listEl) return;

  const headerHtml = `
    <div class="ranking-header-card">
      <div class="flame-icon">🏆</div>
      <div>
        <h2 style="font-size:16px;font-weight:800;margin-bottom:4px;">Top Denúncias por Impacto</h2>
        <p>Ordenadas por Score de Urgência — gravidade, pessoas afetadas, tempo, confirmações e engajamento.</p>
      </div>
    </div>
  `;

  listEl.innerHTML = headerHtml + reports.map((r, i) => renderRankingItem(r, i + 1)).join('');
  if (window.lucide) lucide.createIcons();
}

/* ─────────────────────────────────────────
   PROFILE
───────────────────────────────────────── */
function renderProfile() {
  const user = getCurrentUser();
  if (!user) return;

  const profileHeaderEl = document.getElementById('profile-header');
  if (profileHeaderEl) {
    profileHeaderEl.innerHTML = renderProfileHeader(user);
  }

  switchProfileTab('my-reports',
    document.querySelector('[data-ptab="my-reports"]'));
}

function switchProfileTab(tab, btn) {
  document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
  btn?.classList.add('active');

  const user = getCurrentUser();
  if (!user) return;

  const contentEl = document.getElementById('profile-content');
  if (!contentEl) return;

  let reports;
  if (tab === 'my-reports') {
    reports = recalculateAllScores(getReports()).filter(r => r.authorId === user.id);
  } else {
    reports = recalculateAllScores(getReports()).filter(r => r.confirmations.includes(user.id));
  }

  reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (reports.length === 0) {
    contentEl.innerHTML = `<div class="feed-empty"><p>${tab === 'my-reports' ? 'Você ainda não fez nenhuma denúncia.' : 'Você ainda não validou nenhuma denúncia.'}</p></div>`;
  } else {
    contentEl.innerHTML = reports.map(r => renderReportCard(r)).join('');
  }
  if (window.lucide) lucide.createIcons();
}

/* ─────────────────────────────────────────
   DETAIL
───────────────────────────────────────── */
function renderDetail(id) {
  const report = getReportById(id);
  const contentEl = document.getElementById('detail-content');
  if (!contentEl) return;

  if (!report) {
    contentEl.innerHTML = `<p style="color:var(--color-text-3);text-align:center;padding:40px">Denúncia não encontrada.</p>`;
    return;
  }

  // Recalculate score
  report.urgencyScore = calculateUrgencyScore(report);
  contentEl.innerHTML = renderDetailPage(report);
  if (window.lucide) lucide.createIcons();
}

/* ─────────────────────────────────────────
   INTERACTIONS: CONFIRM / LIKE / COMMENT
───────────────────────────────────────── */
function toggleConfirmation(reportId) {
  const user = getCurrentUser();
  if (!user) { showToast('Faça login para confirmar.', 'warning'); return; }

  const report = getReportById(reportId);
  if (!report) return;
  if (report.authorId === user.id) { showToast('Você não pode confirmar sua própria denúncia.', 'warning'); return; }

  if (!report.confirmations.includes(user.id)) {
    report.confirmations.push(user.id);
    // Update status if enough confirmations
    if (report.confirmations.length >= 3 && report.status === 'criada') {
      report.status = 'validacao';
      report.statusHistory.push({ status: 'validacao', date: new Date().toISOString(), note: 'Recebeu confirmações suficientes.' });
    }
    if (report.confirmations.length >= 5 && report.status === 'validacao') {
      report.status = 'confirmada';
      report.statusHistory.push({ status: 'confirmada', date: new Date().toISOString(), note: `${report.confirmations.length} usuários confirmaram o problema.` });
    }
    report.urgencyScore = calculateUrgencyScore(report);
    updateReport(report);
    awardReputation(user.id, 3);
    showToast('Confirmação registrada! +3 pontos de reputação.', 'success');
  }

  renderDetail(reportId);
}

function toggleLike(reportId) {
  const user = getCurrentUser();
  if (!user) { showToast('Faça login para apoiar.', 'warning'); return; }

  const report = getReportById(reportId);
  if (!report) return;

  const idx = report.likes.indexOf(user.id);
  if (idx === -1) {
    report.likes.push(user.id);
    showToast('Apoio registrado! 💪', 'success');
  } else {
    report.likes.splice(idx, 1);
  }
  report.urgencyScore = calculateUrgencyScore(report);
  updateReport(report);
  renderDetail(reportId);
}

function submitComment(reportId) {
  const user = getCurrentUser();
  if (!user) return;

  const input = document.getElementById(`comment-input-${reportId}`);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const report = getReportById(reportId);
  if (!report) return;

  report.comments.push({
    id: generateId(),
    userId: user.id,
    userName: user.name,
    text,
    createdAt: new Date().toISOString(),
  });
  report.urgencyScore = calculateUrgencyScore(report);
  updateReport(report);
  showToast('Comentário adicionado!', 'success');
  renderDetail(reportId);
}

/* ─────────────────────────────────────────
   NEW REPORT FORM
───────────────────────────────────────── */
window._reportLat = SP_CENTER[0];
window._reportLng = SP_CENTER[1];

function resetNewReportForm() {
  AppState.newReportData = {
    title: '', description: '', category: '',
    severity: null, affectedPeople: 0,
    imageBase64: null, lat: null, lng: null, address: '',
  };
  AppState.newReportStep = 1;

  // Reset inputs
  const fields = ['new-title','new-description','new-category','new-affected','new-address'];
  fields.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });

  document.getElementById('title-count').textContent = '0/80';
  document.getElementById('desc-count').textContent = '0/500';

  // Reset severity
  document.querySelectorAll('.severity-btn').forEach(b => b.classList.remove('selected'));

  // Reset image
  document.getElementById('upload-placeholder')?.classList.remove('hidden');
  const prevImg = document.getElementById('image-preview');
  if (prevImg) { prevImg.src = ''; prevImg.classList.add('hidden'); }

  // Reset checkbox
  const chk = document.getElementById('confirm-terms');
  if (chk) chk.checked = false;

  // Reset location
  window._reportLat = SP_CENTER[0];
  window._reportLng = SP_CENTER[1];
  const locStatus = document.getElementById('location-status');
  if (locStatus) {
    locStatus.innerHTML = `<i data-lucide="map-pin" width="20" height="20"></i><span id="location-text">Aguardando localização...</span>`;
    locStatus.className = 'location-status';
  }

  destroyNewReportMap();
  goToStep(1, true);
  if (window.lucide) lucide.createIcons();
}

function goToStep(step, silent = false) {
  if (!silent) {
    // Validate current step
    if (AppState.newReportStep === 1 && step === 2) {
      if (!validateStep1()) return;
    }
    if (AppState.newReportStep === 2 && step === 3) {
      buildConfirmPreview();
    }
  }

  // Update step indicators
  for (let i = 1; i <= 3; i++) {
    const ind = document.getElementById(`step-ind-${i}`);
    if (!ind) continue;
    ind.classList.remove('active', 'done');
    if (i < step) ind.classList.add('done');
    else if (i === step) ind.classList.add('active');
  }

  // Show/hide steps
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`form-step-${i}`);
    if (el) el.classList.toggle('active', i === step);
  }

  AppState.newReportStep = step;

  // Init location map on step 2
  if (step === 2) {
    setTimeout(() => {
      initNewReportMap(window._reportLat, window._reportLng);
      if (window.lucide) lucide.createIcons();
    }, 100);
  }
  if (window.lucide) lucide.createIcons();
}

function validateStep1() {
  const title       = document.getElementById('new-title').value.trim();
  const category    = document.getElementById('new-category').value;
  const description = document.getElementById('new-description').value.trim();

  if (!title) { showToast('Adicione um título para a denúncia.', 'error'); return false; }
  if (!category) { showToast('Selecione uma categoria.', 'error'); return false; }
  if (!description) { showToast('Descreva o problema.', 'error'); return false; }
  if (!AppState.newReportData.severity) { showToast('Selecione a gravidade do problema.', 'error'); return false; }

  AppState.newReportData.title       = title;
  AppState.newReportData.category    = category;
  AppState.newReportData.description = description;
  AppState.newReportData.affectedPeople = parseInt(document.getElementById('new-affected').value) || 0;
  return true;
}

function buildConfirmPreview() {
  const d = AppState.newReportData;
  const cat = getCategoryInfo(d.category);
  const severityLabels = ['', 'Leve', 'Moderado', 'Grave', 'Crítico', 'Emergência'];

  // Estimate score
  const tempReport = {
    severity: d.severity,
    affectedPeople: d.affectedPeople,
    createdAt: new Date().toISOString(),
    status: 'criada',
    confirmations: [],
    likes: [],
    comments: [],
  };
  const estScore = calculateUrgencyScore(tempReport);

  document.getElementById('confirm-preview').innerHTML = `
    <h3>${cat.emoji} Resumo da Denúncia</h3>
    <div class="preview-rows">
      <div class="preview-row"><strong>Título:</strong><span>${escHtml(d.title)}</span></div>
      <div class="preview-row"><strong>Categoria:</strong><span>${cat.label}</span></div>
      <div class="preview-row"><strong>Gravidade:</strong><span>${severityLabels[d.severity] || '-'}</span></div>
      <div class="preview-row"><strong>Afetados:</strong><span>${d.affectedPeople ? d.affectedPeople.toLocaleString('pt-BR') + ' pessoas' : 'Não informado'}</span></div>
      <div class="preview-row"><strong>Foto:</strong><span>${d.imageBase64 ? '✅ Incluída' : '⚠️ Sem foto'}</span></div>
      <div class="preview-row"><strong>Localização:</strong><span>${d.address || `${window._reportLat.toFixed(4)}, ${window._reportLng.toFixed(4)}`}</span></div>
    </div>
    <div class="preview-score-preview">
      <div>
        <div class="label">Score de Urgência estimado</div>
        <div class="value">${estScore} <small style="font-size:13px;font-weight:400">${getUrgencyLabel(estScore)}</small></div>
      </div>
    </div>
  `;
}

// Severity buttons
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('severity-selector')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.severity-btn');
    if (!btn) return;
    document.querySelectorAll('.severity-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    AppState.newReportData.severity = parseInt(btn.dataset.value);
  });

  // Character counts
  document.getElementById('new-title')?.addEventListener('input', function() {
    document.getElementById('title-count').textContent = `${this.value.length}/80`;
  });
  document.getElementById('new-description')?.addEventListener('input', function() {
    document.getElementById('desc-count').textContent = `${this.value.length}/500`;
  });
});

// Image upload
function handleImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('Imagem muito grande. Máximo 5MB.', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    // Compress via canvas
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const MAX = 800;
      let w = img.width, h = img.height;
      if (w > h) { if (w > MAX) { h = h * MAX / w; w = MAX; } }
      else       { if (h > MAX) { w = w * MAX / h; h = MAX; } }
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const compressed = canvas.toDataURL('image/jpeg', 0.75);
      AppState.newReportData.imageBase64 = compressed;

      // Show preview
      const prevImg = document.getElementById('image-preview');
      if (prevImg) { prevImg.src = compressed; prevImg.classList.remove('hidden'); }
      document.getElementById('upload-placeholder')?.classList.add('hidden');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Geolocation
function getLocation() {
  const btn = document.getElementById('get-location-btn');
  const statusEl = document.getElementById('location-status');
  if (btn) btn.disabled = true;

  if (!navigator.geolocation) {
    showToast('Geolocalização não suportada neste navegador.', 'warning');
    if (btn) btn.disabled = false;
    return;
  }

  if (statusEl) statusEl.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation:spin 1s linear infinite"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg><span>Obtendo localização...</span>`;

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      window._reportLat = pos.coords.latitude;
      window._reportLng = pos.coords.longitude;
      if (statusEl) {
        statusEl.className = 'location-status located';
        statusEl.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg><span>Localização obtida!</span>`;
      }
      initNewReportMap(window._reportLat, window._reportLng);
      if (btn) btn.disabled = false;
    },
    (err) => {
      showToast('Não foi possível obter sua localização. Toque no mapa para definir.', 'warning');
      if (statusEl) {
        statusEl.className = 'location-status';
        statusEl.innerHTML = `<i data-lucide="map-pin" width="20" height="20"></i><span id="location-text">Toque no mapa para marcar</span>`;
        if (window.lucide) lucide.createIcons();
      }
      initNewReportMap(SP_CENTER[0], SP_CENTER[1]);
      if (btn) btn.disabled = false;
    },
    { timeout: 10000, enableHighAccuracy: true }
  );
}

// Submit report
function submitReport() {
  const user = getCurrentUser();
  if (!user) { showToast('Faça login para publicar.', 'error'); return; }

  const terms = document.getElementById('confirm-terms');
  if (!terms?.checked) {
    showToast('Confirme os termos antes de publicar.', 'warning');
    return;
  }

  // Final address
  const addressInput = document.getElementById('new-address').value.trim();
  const address = addressInput || `${window._reportLat.toFixed(4)}, ${window._reportLng.toFixed(4)}`;

  const d = AppState.newReportData;
  const newReport = {
    id: generateId(),
    title: d.title,
    description: d.description,
    category: d.category,
    imageBase64: d.imageBase64,
    lat: window._reportLat,
    lng: window._reportLng,
    address,
    createdAt: new Date().toISOString(),
    status: 'criada',
    authorId: user.id,
    severity: d.severity || 1,
    affectedPeople: d.affectedPeople || 0,
    confirmations: [],
    likes: [],
    comments: [],
    urgencyScore: 0,
    statusHistory: [
      { status: 'criada', date: new Date().toISOString(), note: 'Denúncia registrada pelo usuário.' },
    ],
  };

  newReport.urgencyScore = calculateUrgencyScore(newReport);
  addReport(newReport);

  // Update user stats
  user.reportsCount = (user.reportsCount || 0) + 1;
  awardReputation(user.id, 5);
  updateUser(user);

  // Show success
  document.getElementById('success-score-text').textContent =
    `Score de Urgência: ${newReport.urgencyScore} — ${getUrgencyLabel(newReport.urgencyScore)}`;
  document.getElementById('success-overlay').classList.remove('hidden');

  destroyNewReportMap();
}

function afterSubmit() {
  document.getElementById('success-overlay').classList.add('hidden');
  navigate('feed');
}

/* ─────────────────────────────────────────
   MODAL
───────────────────────────────────────── */
function openModal(title, content) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = content;
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('modal').classList.add('hidden');
}

/* ─────────────────────────────────────────
   TOAST
───────────────────────────────────────── */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const icons = {
    success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️',
  };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span> ${escHtml(message)}`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ─────────────────────────────────────────
   HEADER UPDATES
───────────────────────────────────────── */
function updateHeader() {
  const user = getCurrentUser();
  const avatarEl = document.getElementById('header-avatar');
  if (avatarEl && user) {
    avatarEl.textContent = user.name[0].toUpperCase();
  }
}

/* ─────────────────────────────────────────
   INIT
───────────────────────────────────────── */
function initApp() {
  // Seed data first so demo account exists before auth check
  seedData();

  const user = getCurrentUser();
  if (!user) {
    showAuthOverlay();
    return;
  }

  hideAuthOverlay();
  updateHeader();

  // Navigate to default page
  navigate('feed');
}

// Bootstrap
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (window.lucide) lucide.createIcons();

  // Check session and initialize
  initApp();

  // Notification Button Logic
  document.getElementById('notification-btn')?.addEventListener('click', () => {
    showToast('Nenhuma nova notificação no momento.', 'info');
  });
});
