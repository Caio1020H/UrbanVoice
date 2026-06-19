/* ═══════════════════════════════════════════════════════════════
   URBAN VOICE — SCORE ENGINE
   score.js — Urgency Score calculation algorithm
═══════════════════════════════════════════════════════════════ */

/**
 * Calculate Urgency Score for a report (0–100)
 *
 * Factors & Weights:
 *   Severity           35%  — 1–5 scale
 *   Affected People    25%  — normalized to 1000+
 *   Age Bonus          15%  — grows with unresloved time (up to 30 days)
 *   Confirmations      15%  — normalized to 20+
 *   Engagement         10%  — likes + comments normalized to 100+
 */
function calculateUrgencyScore(report) {
  const now = Date.now();
  const created = new Date(report.createdAt).getTime();
  const ageHours = (now - created) / (1000 * 60 * 60);

  // 1. Severity (1–5) → normalize to 0–1
  const severityNorm = ((report.severity || 1) - 1) / 4;

  // 2. Affected people → cap at 1000
  const affectedNorm = Math.min((report.affectedPeople || 0) / 1000, 1);

  // 3. Age bonus → grows exponentially up to 30 days, resets if resolved
  const isResolved = ['resolvida', 'arquivada'].includes(report.status);
  let ageDays = ageHours / 24;
  let ageNorm = isResolved ? 0 : Math.min(ageDays / 30, 1);
  // Exponential curve: slower start, faster near 30 days
  ageNorm = Math.pow(ageNorm, 0.6);

  // 4. Confirmations → cap at 20
  const confirmCount = (report.confirmations || []).length;
  const confirmNorm = Math.min(confirmCount / 20, 1);

  // 5. Engagement (likes + comments) → cap at 100
  const likes = (report.likes || []).length;
  const comments = (report.comments || []).length;
  const engagementNorm = Math.min((likes + comments * 2) / 100, 1);

  // Weighted sum → scale to 100
  const rawScore = (
    severityNorm   * 0.35 +
    affectedNorm   * 0.25 +
    ageNorm        * 0.15 +
    confirmNorm    * 0.15 +
    engagementNorm * 0.10
  );

  const score = Math.round(rawScore * 100);

  // Store breakdown for display
  report._scoreBreakdown = {
    severity:     Math.round(severityNorm * 35),
    affected:     Math.round(affectedNorm * 25),
    age:          Math.round(ageNorm * 15),
    confirmations: Math.round(confirmNorm * 15),
    engagement:   Math.round(engagementNorm * 10),
  };

  return score;
}

/**
 * Get urgency level from score
 * @returns {string} 'critical' | 'high' | 'medium' | 'low'
 */
function getUrgencyLevel(score) {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

/**
 * Get urgency label in Portuguese
 */
function getUrgencyLabel(score) {
  const lvl = getUrgencyLevel(score);
  const labels = {
    critical: '🔴 Crítico',
    high:     '🟠 Alto',
    medium:   '🟡 Médio',
    low:      '🟢 Baixo',
  };
  return labels[lvl];
}

/**
 * Get urgency color CSS variable
 */
function getUrgencyColor(score) {
  const lvl = getUrgencyLevel(score);
  const colors = {
    critical: 'var(--color-critical)',
    high:     'var(--color-high)',
    medium:   'var(--color-medium)',
    low:      'var(--color-low)',
  };
  return colors[lvl];
}

/**
 * Recalculate and update urgency scores for all reports
 */
function recalculateAllScores(reports) {
  return reports.map(r => ({
    ...r,
    urgencyScore: calculateUrgencyScore(r),
  }));
}
