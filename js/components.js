/* ═══════════════════════════════════════════════════════════════
   URBAN VOICE — COMPONENTS
   components.js — HTML rendering functions
═══════════════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────
   TIME HELPERS
───────────────────────────────────────── */
function timeAgo(dateStr) {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);

  if (mins < 2)    return 'agora mesmo';
  if (mins < 60)   return `${mins}min atrás`;
  if (hours < 24)  return `${hours}h atrás`;
  if (days === 1)  return 'ontem';
  if (days < 7)    return `${days} dias atrás`;
  if (days < 30)   return `${Math.floor(days/7)} sem. atrás`;
  return `${Math.floor(days/30)} mes. atrás`;
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/* ─────────────────────────────────────────
   URGENCY BADGE HTML
───────────────────────────────────────── */
function renderUrgencyBadge(score) {
  const level = getUrgencyLevel(score);
  const icons = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢' };
  const labels = { critical: 'Crítico', high: 'Alto', medium: 'Médio', low: 'Baixo' };
  return `<span class="urgency-badge ${level}">${icons[level]} ${labels[level]} · ${score}</span>`;
}

/* ─────────────────────────────────────────
   STATUS PILL HTML
───────────────────────────────────────── */
function renderStatusPill(status) {
  const info = getStatusInfo(status);
  return `<span class="status-pill ${info.cssClass}">${info.label}</span>`;
}

/* ─────────────────────────────────────────
   CATEGORY ICON
───────────────────────────────────────── */
function renderCategoryIcon(category) {
  const info = getCategoryInfo(category);
  return `<div class="card-category-icon" title="${info.label}">${info.emoji}</div>`;
}

/* ─────────────────────────────────────────
   REPORT CARD (feed)
───────────────────────────────────────── */
function renderReportCard(report) {
  const level = getUrgencyLevel(report.urgencyScore);
  const author = getUserById(report.authorId);
  const authorName = author ? author.name : 'Usuário';
  const cat = getCategoryInfo(report.category);
  const imageHtml = report.imageBase64
    ? `<img class="card-image" src="${report.imageBase64}" alt="Foto da denúncia" loading="lazy" />`
    : `<div class="card-image" style="display:flex;align-items:center;justify-content:center;font-size:28px;background:var(--color-surface-3)">${cat.emoji}</div>`;

  return `
    <article class="report-card" data-urgency="${level}" onclick="navigate('detail', '${report.id}')" role="article" aria-label="${report.title}">
      <div class="card-header">
        ${renderCategoryIcon(report.category)}
        <div class="card-meta">
          <div class="card-title">${escHtml(report.title)}</div>
          <div class="card-location">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            ${escHtml(report.address || 'Localização não informada')}
          </div>
        </div>
        ${imageHtml}
      </div>
      <p class="card-description line-clamp-2">${escHtml(report.description)}</p>
      <div class="card-footer">
        <div class="card-stats">
          <span class="card-stat">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
            ${report.confirmations.length}
          </span>
          <span class="card-stat">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
            ${report.likes.length}
          </span>
          <span class="card-stat">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            ${report.comments.length}
          </span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${renderStatusPill(report.status)}
          ${renderUrgencyBadge(report.urgencyScore)}
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:8px;">
        <span class="card-time text-xs text-muted">por ${escHtml(authorName)}</span>
        <span class="card-time">${timeAgo(report.createdAt)}</span>
      </div>
    </article>
  `;
}

/* ─────────────────────────────────────────
   RANKING ITEM
───────────────────────────────────────── */
function renderRankingItem(report, rank) {
  const level = getUrgencyLevel(report.urgencyScore);
  const numClass = rank <= 3 ? `top-${rank}` : '';
  const cat = getCategoryInfo(report.category);

  return `
    <div class="ranking-item" onclick="navigate('detail', '${report.id}')">
      <div class="ranking-num ${numClass}">${rank <= 3 ? ['🥇','🥈','🥉'][rank-1] : rank}</div>
      <div class="score-circle ${level}">${report.urgencyScore}</div>
      <div class="ranking-info">
        <div class="ranking-title">${escHtml(report.title)}</div>
        <div class="ranking-meta">${cat.emoji} ${cat.label} · ${report.confirmations.length} confirmações · ${timeAgo(report.createdAt)}</div>
      </div>
      ${renderStatusPill(report.status)}
    </div>
  `;
}

/* ─────────────────────────────────────────
   DETAIL PAGE
───────────────────────────────────────── */
function renderDetailPage(report) {
  const currentUser = getCurrentUser();
  const level = getUrgencyLevel(report.urgencyScore);
  const cat = getCategoryInfo(report.category);
  const author = getUserById(report.authorId);
  const authorName = author ? author.name : 'Usuário';
  const breakdown = report._scoreBreakdown || {};

  const isConfirmed = currentUser && report.confirmations.includes(currentUser.id);
  const isLiked = currentUser && report.likes.includes(currentUser.id);
  const isOwn = currentUser && report.authorId === currentUser.id;

  // Score color
  const scoreColor = {
    critical: '#EF4444', high: '#F97316', medium: '#EAB308', low: '#22C55E'
  }[level];

  // Timeline
  const timelineHtml = report.statusHistory.map((h, i) => {
    const info = getStatusInfo(h.status);
    const isActive = i === report.statusHistory.length - 1;
    return `
      <div class="timeline-item">
        <div class="timeline-dot ${isActive ? 'active' : ''}">${info.emoji}</div>
        <div class="timeline-info">
          <div class="timeline-status">${info.label}</div>
          <div class="timeline-date">${formatDate(h.date)}</div>
          ${h.note ? `<div class="timeline-note">${escHtml(h.note)}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');

  // Comments
  const commentsHtml = report.comments.length
    ? report.comments.map(c => `
        <div class="comment-item">
          <div class="user-avatar" style="width:30px;height:30px;font-size:11px;flex-shrink:0">${c.userName ? c.userName[0].toUpperCase() : 'U'}</div>
          <div class="comment-content">
            <div class="comment-author">${escHtml(c.userName || 'Usuário')}</div>
            <div class="comment-text">${escHtml(c.text)}</div>
            <div class="comment-time">${timeAgo(c.createdAt)}</div>
          </div>
        </div>
      `).join('')
    : `<p style="color:var(--color-text-3);font-size:13px;">Seja o primeiro a comentar.</p>`;

  // Score factors
  const factors = [
    { name: 'Gravidade', val: breakdown.severity || 0, max: 35 },
    { name: 'Pessoas afetadas', val: breakdown.affected || 0, max: 25 },
    { name: 'Tempo sem resolução', val: breakdown.age || 0, max: 15 },
    { name: 'Confirmações', val: breakdown.confirmations || 0, max: 15 },
    { name: 'Engajamento', val: breakdown.engagement || 0, max: 10 },
  ];
  const factorsHtml = factors.map(f => `
    <div class="score-factor">
      <span class="factor-name">${f.name}</span>
      <div class="factor-bar"><div class="factor-fill" style="width:${(f.val/f.max)*100}%"></div></div>
      <span class="factor-val">${f.val}/${f.max}</span>
    </div>
  `).join('');

  return `
    ${report.imageBase64 ? `<img class="detail-image-full" src="${report.imageBase64}" alt="Foto da denúncia" />` : `<div class="detail-image-full" style="display:flex;align-items:center;justify-content:center;font-size:64px;background:var(--color-surface-2)">${cat.emoji}</div>`}

    <div class="detail-header">
      <div class="detail-badges">
        ${renderUrgencyBadge(report.urgencyScore)}
        ${renderStatusPill(report.status)}
        <span class="urgency-badge low">${cat.emoji} ${cat.label}</span>
      </div>
      <h1 class="detail-title">${escHtml(report.title)}</h1>
      <div class="detail-address">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
        ${escHtml(report.address || 'Localização não informada')}
      </div>
      <div style="font-size:12px;color:var(--color-text-3);">
        por <strong style="color:var(--color-text-2)">${escHtml(authorName)}</strong> · ${formatDate(report.createdAt)}
      </div>
    </div>

    <div class="detail-description">${escHtml(report.description)}</div>

    <!-- Stats grid -->
    <div class="detail-stats-grid">
      <div class="detail-stat-card">
        <div class="value">${report.confirmations.length}</div>
        <div class="label">Confirmações</div>
      </div>
      <div class="detail-stat-card">
        <div class="value">${report.likes.length}</div>
        <div class="label">Apoios</div>
      </div>
      <div class="detail-stat-card">
        <div class="value">${(report.affectedPeople || 0).toLocaleString('pt-BR')}</div>
        <div class="label">Afetados</div>
      </div>
    </div>

    <!-- Score -->
    <div class="detail-score-big">
      <div class="score-number" style="color:${scoreColor}">${report.urgencyScore}</div>
      <div class="score-label">Score de Urgência • ${getUrgencyLabel(report.urgencyScore)}</div>
      <div class="score-breakdown">${factorsHtml}</div>
    </div>

    <!-- Actions -->
    ${!isOwn ? `
    <div class="detail-actions">
      <button class="confirm-action-btn ${isConfirmed ? 'confirmed' : ''}" 
              id="confirm-btn-detail"
              onclick="toggleConfirmation('${report.id}')"
              ${isConfirmed ? 'disabled' : ''}>
        ${isConfirmed
          ? '✅ Você confirmou este problema'
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Confirmar este problema`
        }
      </button>
      <button class="like-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${report.id}')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        ${isLiked ? 'Apoiado' : 'Apoiar'} (${report.likes.length})
      </button>
    </div>
    ` : `<div style="text-align:center;padding:12px;font-size:13px;color:var(--color-text-3);">Esta é a sua denúncia.</div>`}

    <!-- Status Timeline -->
    <div class="status-timeline">
      <h3>Histórico de Status</h3>
      ${timelineHtml}
    </div>

    <!-- Comments -->
    <div class="comments-section">
      <h3>Comentários (${report.comments.length})</h3>
      ${currentUser ? `
      <div class="comment-form">
        <input type="text" id="comment-input-${report.id}" placeholder="Adicione informações sobre o problema..." maxlength="200" />
        <button class="btn btn-primary btn-sm" onclick="submitComment('${report.id}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
      ` : ''}
      ${commentsHtml}
    </div>
  `;
}

/* ─────────────────────────────────────────
   PROFILE PAGE
───────────────────────────────────────── */
function renderProfileHeader(user) {
  const repLevel = getReputationLevel(user.reputation);
  const reports = getReports().filter(r => r.authorId === user.id);
  const validated = getReports().filter(r => r.confirmations.includes(user.id));

  return `
    <div class="profile-avatar-big">${user.name[0].toUpperCase()}</div>
    <div class="profile-name">${escHtml(user.name)} ${repLevel.emoji}</div>
    <div class="profile-neighborhood">📍 ${escHtml(user.neighborhood || 'São Paulo')}</div>
    <div class="profile-stats">
      <div class="profile-stat">
        <div class="profile-stat-value">${reports.length}</div>
        <div class="profile-stat-label">Denúncias</div>
      </div>
      <div class="profile-stat">
        <div class="profile-stat-value">${validated.length}</div>
        <div class="profile-stat-label">Validações</div>
      </div>
      <div class="profile-stat">
        <div class="profile-stat-value">${user.reputation}</div>
        <div class="profile-stat-label">Reputação</div>
      </div>
    </div>
    <div class="reputation-bar">
      <div class="reputation-bar-label">
        <span>${repLevel.label}</span>
        <span>${user.reputation}/100</span>
      </div>
      <div class="reputation-track">
        <div class="reputation-fill" style="width:${user.reputation}%"></div>
      </div>
    </div>
    <button class="btn btn-ghost btn-sm" style="margin-top:16px" onclick="handleLogout()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      Sair da conta
    </button>
  `;
}


/* ─────────────────────────────────────────
   MAP POPUP
───────────────────────────────────────── */
function renderMapPopup(report) {
  const level = getUrgencyLevel(report.urgencyScore);
  const cat = getCategoryInfo(report.category);
  return `
    <div>
      <div class="map-popup-title">${escHtml(report.title)}</div>
      <div class="map-popup-cat">${cat.emoji} ${cat.label} · ${renderUrgencyBadge(report.urgencyScore)}</div>
      <div style="font-size:11px;color:#94A3B8;">${report.confirmations.length} confirmações · ${timeAgo(report.createdAt)}</div>
      <button class="map-popup-btn" onclick="navigate('detail','${report.id}')">Ver detalhes →</button>
    </div>
  `;
}

/* ─────────────────────────────────────────
   SECURITY: escape HTML
───────────────────────────────────────── */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
