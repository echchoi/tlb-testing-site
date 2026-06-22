/**
 * TLB Testing Site — Drupal API Client
 * Handles all communication with Drupal's JSON:API
 */

const DrupalAPI = {
  baseUrl: '',

  init(url) {
    this.baseUrl = url.replace(/\/+$/, '');
  },

  /** Test whether the Drupal JSON:API is reachable */
  async testConnection() {
    const resp = await fetch(`${this.baseUrl}`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
    const data = await resp.json();
    return data;
  },

  /** List all entities of a given type */
  async listEntities(type, params = {}) {
    const query = new URLSearchParams({
      'page[limit]': params.limit || 50,
      ...(params.offset ? { 'page[offset]': params.offset } : {}),
      ...(params.sort ? { sort: params.sort } : {}),
    });
    const resp = await fetch(`${this.baseUrl}/${type}?${query}`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
    return resp.json();
  },

  /** Get a single entity by UUID */
  async getEntity(type, uuid) {
    const resp = await fetch(`${this.baseUrl}/${type}/${uuid}`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
    return resp.json();
  },

  /** Get the actual download URL for a file from a file/media entity */
  getFileUrl(uri) {
    if (!uri) return null;
    // Drupal JSON:API returns file URIs as "public://path/to/file.pdf"
    // or sometimes as absolute URLs already
    if (uri.startsWith('http')) return uri;
    // Convert Drupal stream wrapper URI to a public URL
    // The base Drupal URL is extracted from the API base
    const base = this.baseUrl.replace('/jsonapi', '');
    const path = uri.replace(/^public:\/\//, '/sites/default/files/');
    return `${base}${path}`;
  },

  /** Format file size in human-readable form */
  formatFileSize(bytes) {
    if (!bytes) return 'Unknown';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let size = bytes;
    while (size >= 1024 && i < sizes.length - 1) {
      size /= 1024;
      i++;
    }
    return `${size.toFixed(i > 0 ? 1 : 0)} ${sizes[i]}`;
  },

  /** Get file type category from MIME type */
  getFileCategory(mime) {
    if (!mime) return 'other';
    if (mime.includes('pdf')) return 'pdf';
    if (mime.includes('image')) return 'image';
    if (mime.includes('video')) return 'video';
    if (mime.includes('word') || mime.includes('excel') || mime.includes('text') || mime.includes('officedocument')) return 'document';
    return 'other';
  },

  /** Get emoji icon for file category */
  getFileIcon(category) {
    const icons = { pdf: '📄', image: '🖼️', video: '🎬', document: '📝', other: '📎' };
    return icons[category] || icons.other;
  },
};
