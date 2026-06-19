/* ═══════════════════════════════════════════════════════════════
   URBAN VOICE — MAP
   map.js — Leaflet integration
═══════════════════════════════════════════════════════════════ */

let mapInstance = null;
let markersLayer = null;
let newReportMap = null;
let newReportMarker = null;

// São Paulo center
const SP_CENTER = [-23.5505, -46.6333];

/* ─────────────────────────────────────────
   MAIN MAP
───────────────────────────────────────── */
function initMainMap() {
  if (mapInstance) return; // already initialized

  mapInstance = L.map('map-container', {
    center: SP_CENTER,
    zoom: 12,
    zoomControl: true,
  });

  // Dark tile layer from CartoDB
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19,
    noWrap: true,
  }).addTo(mapInstance);

  markersLayer = L.layerGroup().addTo(mapInstance);
  updateMapMarkers();
}

function getMarkerIcon(score) {
  const level = getUrgencyLevel(score);
  const colors = {
    critical: '#EF4444',
    high:     '#F97316',
    medium:   '#EAB308',
    low:      '#22C55E',
  };
  const color = colors[level];
  const size = level === 'critical' ? 20 : level === 'high' ? 16 : 14;
  const pulse = level === 'critical' ? `
    <circle cx="16" cy="16" r="12" fill="${color}" opacity="0.2">
      <animate attributeName="r" values="10;18;10" dur="2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite"/>
    </circle>
  ` : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    ${pulse}
    <circle cx="16" cy="16" r="${size/2+4}" fill="${color}" opacity="0.25"/>
    <circle cx="16" cy="16" r="${size/2}" fill="${color}"/>
    <text x="16" y="20" text-anchor="middle" font-size="10" font-family="Inter,sans-serif" font-weight="700" fill="white">${score}</text>
  </svg>`;

  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
}

function updateMapMarkers() {
  if (!mapInstance || !markersLayer) return;
  markersLayer.clearLayers();

  const catFilter    = document.getElementById('map-filter-cat')?.value || 'all';
  const statusFilter = document.getElementById('map-filter-status')?.value || 'all';

  let reports = recalculateAllScores(getReports());
  if (catFilter    !== 'all') reports = reports.filter(r => r.category === catFilter);
  if (statusFilter !== 'all') reports = reports.filter(r => r.status   === statusFilter);

  // Update stats
  const totalEl    = document.getElementById('stat-total');
  const critEl     = document.getElementById('stat-critical');
  const resolvedEl = document.getElementById('stat-resolved');
  if (totalEl)    totalEl.textContent    = reports.length;
  if (critEl)     critEl.textContent     = reports.filter(r => getUrgencyLevel(r.urgencyScore) === 'critical').length;
  if (resolvedEl) resolvedEl.textContent = reports.filter(r => r.status === 'resolvida').length;

  reports.forEach(report => {
    if (!report.lat || !report.lng) return;
    const marker = L.marker([report.lat, report.lng], { icon: getMarkerIcon(report.urgencyScore) });
    marker.bindPopup(renderMapPopup(report), { maxWidth: 240 });
    markersLayer.addLayer(marker);
  });
}

/* ─────────────────────────────────────────
   NEW REPORT MAP (mini map for form)
───────────────────────────────────────── */
function initNewReportMap(lat, lng) {
  if (newReportMap) {
    newReportMap.setView([lat, lng], 15);
    if (newReportMarker) {
      newReportMarker.setLatLng([lat, lng]);
    }
    return;
  }

  newReportMap = L.map('new-report-map', {
    center: [lat, lng],
    zoom: 15,
    zoomControl: false,
    scrollWheelZoom: false,
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '',
    subdomains: 'abcd',
    maxZoom: 19,
    noWrap: true,
  }).addTo(newReportMap);

  newReportMarker = L.marker([lat, lng], {
    icon: L.divIcon({
      html: `<div style="width:20px;height:20px;background:#F97316;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.5)"></div>`,
      className: '',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    }),
    draggable: true,
  }).addTo(newReportMap);

  // Update state on drag
  newReportMarker.on('dragend', function(e) {
    const pos = e.target.getLatLng();
    window._reportLat = pos.lat;
    window._reportLng = pos.lng;
  });

  newReportMap.on('click', function(e) {
    newReportMarker.setLatLng(e.latlng);
    window._reportLat = e.latlng.lat;
    window._reportLng = e.latlng.lng;
  });
}

function destroyNewReportMap() {
  if (newReportMap) {
    newReportMap.remove();
    newReportMap = null;
    newReportMarker = null;
  }
}
