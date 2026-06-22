/**
 * TLB Testing Site — Application Logic
 * Tab switching, attachment browsing, content listing
 */

/* ── Tab Switching ───────────────────────────────────── */
function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelector(`.tab[data-tab="${name}"]`).classList.add('active');
  document.getElementById(`tab-${name}`).classList.add('active');
}

/* ── Toast Notifications ─────────────────────────────── */
function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

/* ── Connection Status ───────────────────────────────── */
function setConnectionStatus(state, text) {
  const dot = document.querySelector('.connection-status .dot');
  const label = document.getElementById('statusText');
  dot.className = 'dot';
  dot.classList.add(state);
  label.textContent = text;
}

/* ── Test Connection ─────────────────────────────────── */
async function testConnection() {
  const url = document.getElementById('apiUrl').value.trim();
  if (!url) return showToast('Please enter a Drupal API URL', 'error');

  setConnectionStatus('checking', 'Connecting...');
  DrupalAPI.init(url);

  try {
    const data = await DrupalAPI.testConnection();
    setConnectionStatus('connected', 'Connected');
    showToast(`Connected to Drupal! v${data?.meta?.version || '?'}`, 'success');
    refreshAttachments();
  } catch (err) {
    setConnectionStatus('disconnected', 'Disconnected');
    showToast(`Connection failed: ${err.message}`, 'error');
  }
}

/* ── Refresh Attachments ─────────────────────────────── */
async function refreshAttachments() {
  const url = document.getElementById('apiUrl').value.trim();
  if (!url) return showToast('Enter a Drupal API URL first', 'error');

  DrupalAPI.init(url);
  const grid = document.getElementById('attachmentsGrid');
  const loading = document.getElementById('attachmentsLoading');
  const empty = document.getElementById('attachmentsEmpty');
  const detail = document.getElementById('attachmentDetail');

  grid.classList.add('hidden');
  empty.classList.add('hidden');
  detail.classList.add('hidden');
  loading.classList.remove('hidden');

  try {
    // Fetch media entities from Drupal JSON:API
    const data = await DrupalAPI.listEntities('media/file', {
      limit: 100,
      sort: '-changed',
    });

    loading.classList.add('hidden');

    if (!data.data || data.data.length === 0) {
      empty.classList.remove('hidden');
      return;
    }

    window._attachments = data.data;
    renderAttachments(data.data);
  } catch (err) {
    loading.classList.add('hidden');
    showToast(`Failed to load attachments: ${err.message}`, 'error');
  }
}

/* ── Render Attachments Grid ─────────────────────────── */
function renderAttachments(entities) {
  const grid = document.getElementById('attachmentsGrid');
  grid.innerHTML = '';
  grid.classList.remove('hidden');

  entities.forEach(entity => {
    const attrs = entity.attributes || {};
    const mime = attrs.field_media_file?.filemime || '';
    const uri = attrs.field_media_file?.uri?.url || '';
    const size = attrs.field_media_file?.filesize || 0;
    const category = DrupalAPI.getFileCategory(mime);
    const icon = DrupalAPI.getFileIcon(category);
    const name = attrs.name || attrs.field_media_file?.filename || 'Unnamed file';

    const card = document.createElement('div');
    card.className = 'attachment-card';
    card.dataset.uuid = entity.id;
    card.dataset.type = category;
    card.dataset.name = name.toLowerCase();
    card.innerHTML = `
      <div class="file-icon">${icon}</div>
      <div class="file-name">${escapeHtml(name)}</div>
      <div class="file-meta">
        <span class="file-type-badge">${category}</span>
        <span>${DrupalAPI.formatFileSize(size)}</span>
      </div>
    `;
    card.addEventListener('click', () => showAttachmentDetail(entity));
    grid.appendChild(card);
  });
}

/* ── Filter Attachments ──────────────────────────────── */
function filterAttachments() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const type = document.getElementById('typeFilter').value;

  document.querySelectorAll('.attachment-card').forEach(card => {
    const matchesSearch = !search || card.dataset.name.includes(search);
    const matchesType = !type || card.dataset.type === type;
    card.style.display = matchesSearch && matchesType ? 'block' : 'none';
  });
}

/* ── Show Attachment Detail ──────────────────────────── */
function showAttachmentDetail(entity) {
  const attrs = entity.attributes || {};
  const detail = document.getElementById('attachmentDetail');
  const grid = document.getElementById('attachmentsGrid');
  const content = document.getElementById('detailContent');

  grid.classList.add('hidden');
  detail.classList.remove('hidden');

  const mime = attrs.field_media_file?.filemime || '';
  const uri = attrs.field_media_file?.uri?.url || '';
  const url = DrupalAPI.getFileUrl(uri);
  const size = DrupalAPI.formatFileSize(attrs.field_media_file?.filesize || 0);
  const category = DrupalAPI.getFileCategory(mime);
  const icon = DrupalAPI.getFileIcon(category);
  const name = attrs.name || attrs.field_media_file?.filename || 'Unnamed file';
  const created = attrs.created ? new Date(attrs.created * 1000).toLocaleString() : 'Unknown';
  const changed = attrs.changed ? new Date(attrs.changed * 1000).toLocaleString() : 'Unknown';

  content.innerHTML = `
    <div class="detail-field">
      <label>File Name</label>
      <div class="value" style="font-size:1.2rem;font-weight:600">${icon} ${escapeHtml(name)}</div>
    </div>
    <div class="detail-field">
      <label>Type</label>
      <div class="value"><span class="file-type-badge">${category}</span> ${escapeHtml(mime)}</div>
    </div>
    <div class="detail-field">
      <label>Size</label>
      <div class="value">${size}</div>
    </div>
    <div class="detail-field">
      <label>URI</label>
      <div class="value" style="font-family:monospace;font-size:0.85rem">${escapeHtml(uri)}</div>
    </div>
    <div class="detail-field">
      <label>Created</label>
      <div class="value">${created}</div>
    </div>
    <div class="detail-field">
      <label>Last Updated</label>
      <div class="value">${changed}</div>
    </div>
    ${url ? `
    <div class="detail-actions">
      <a href="${url}" target="_blank" class="btn btn-primary" download>⬇ Download File</a>
      <a href="${url}" target="_blank" class="btn" style="background:var(--border)">🔗 Open in Browser</a>
    </div>` : ''}
  `;
}

function closeDetail() {
  document.getElementById('attachmentDetail').classList.add('hidden');
  document.getElementById('attachmentsGrid').classList.remove('hidden');
}

/* ── Load Content Entities ───────────────────────────── */
async function loadEntities() {
  const url = document.getElementById('apiUrl').value.trim();
  if (!url) return showToast('Enter a Drupal API URL first', 'error');

  const type = document.getElementById('entityType').value;
  DrupalAPI.init(url);

  const list = document.getElementById('contentList');
  const loading = document.getElementById('contentLoading');
  list.innerHTML = '';
  loading.classList.remove('hidden');

  try {
    const data = await DrupalAPI.listEntities(type, { limit: 50, sort: '-changed' });
    loading.classList.add('hidden');

    if (!data.data || data.data.length === 0) {
      list.innerHTML = '<div class="empty-state"><h3>No content found</h3><p>Add content in Drupal admin to see it here.</p></div>';
      return;
    }

    data.data.forEach(entity => {
      const attrs = entity.attributes || {};
      const title = attrs.title || attrs.name || '(Untitled)';
      const status = attrs.status ? 'Published' : 'Draft';
      const changed = attrs.changed ? new Date(attrs.changed * 1000).toLocaleDateString() : '';

      const item = document.createElement('div');
      item.className = 'content-item';
      item.innerHTML = `
        <div>
          <div class="title">${escapeHtml(title)}</div>
          <div class="meta">${status} · ${changed}</div>
        </div>
        <span class="file-type-badge">${type.split('/').pop()}</span>
      `;
      list.appendChild(item);
    });
  } catch (err) {
    loading.classList.add('hidden');
    showToast(`Failed to load content: ${err.message}`, 'error');
  }
}

/* ── Helpers ─────────────────────────────────────────── */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ── Init on page load ───────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Try to auto-detect API URL from env var set by Render
  // (Render replaces {{ }} placeholders at deploy time)
  const apiUrlEl = document.getElementById('apiUrl');
  const envUrl = '{{DRUPAL_API_URL}}';
  if (envUrl && !envUrl.startsWith('{{')) {
    apiUrlEl.value = envUrl;
  }

  // Auto-test connection if URL is already set
  if (apiUrlEl.value && apiUrlEl.value.startsWith('http')) {
    setTimeout(() => testConnection(), 500);
  }
});
