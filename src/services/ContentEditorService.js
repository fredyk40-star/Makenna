import { StorageService } from './StorageService';

const CONTENT_KEY = 'makenna_teacher_content_v1';

const ALLOWED_TAGS = new Set([
  'P','BR','B','STRONG','I','EM','U','H1','H2','H3','H4','UL','OL','LI','A','IMG','PRE','CODE','BLOCKQUOTE','SPAN','DIV'
]);
const ALLOWED_ATTRS = {
  A: ['href', 'title', 'target', 'rel'],
  IMG: ['src', 'alt', 'title', 'width', 'height'],
  SPAN: [],
  DIV: [],
  P: [], H1: [], H2: [], H3: [], H4: [], UL: [], OL: [], LI: [], PRE: [], CODE: [], BLOCKQUOTE: [], B: [], STRONG: [], I: [], EM: [], U: [], BR: []
};

const isSafeUrl = (value, { allowDataImage = false } = {}) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|gif|webp);base64,/i.test(trimmed)) return true;
  try {
    const url = new URL(trimmed, typeof window !== 'undefined' ? window.location.origin : 'https://example.com');
    return url.protocol === 'https:' || url.protocol === 'http:' || url.protocol === 'mailto:';
  } catch {
    return false;
  }
};

export class ContentEditorService {
  static sanitizeHtml(input = '') {
    if (typeof input !== 'string') return '';
    if (typeof document === 'undefined') return input.replace(/<[^>]*>/g, '');
    const template = document.createElement('template');
    template.innerHTML = input;

    const walk = (node) => {
      const children = Array.from(node.childNodes);
      for (const child of children) {
        if (child.nodeType === Node.COMMENT_NODE) {
          child.remove();
          continue;
        }
        if (child.nodeType === Node.TEXT_NODE) continue;
        if (child.nodeType !== Node.ELEMENT_NODE) {
          child.remove();
          continue;
        }

        const tag = child.tagName.toUpperCase();
        if (!ALLOWED_TAGS.has(tag)) {
          const text = document.createTextNode(child.textContent || '');
          child.replaceWith(text);
          continue;
        }

        [...child.attributes].forEach((attr) => {
          const name = attr.name.toLowerCase();
          const value = attr.value;
          const allowed = (ALLOWED_ATTRS[tag] || []).map((a) => a.toLowerCase());
          if (name.startsWith('on') || name === 'style') {
            child.removeAttribute(attr.name);
            return;
          }
          if (!allowed.includes(name)) {
            child.removeAttribute(attr.name);
            return;
          }
          if (tag === 'A' && name === 'href' && !isSafeUrl(value)) {
            child.removeAttribute(attr.name);
          }
          if (tag === 'IMG' && name === 'src' && !isSafeUrl(value, { allowDataImage: true })) {
            child.removeAttribute(attr.name);
          }
          if (tag === 'A' && name === 'target' && value !== '_blank') {
            child.removeAttribute(attr.name);
          }
        });

        if (tag === 'A' && child.getAttribute('target') === '_blank') {
          child.setAttribute('rel', 'noopener noreferrer');
        }
        if (tag === 'IMG' && !child.getAttribute('alt')) {
          child.setAttribute('alt', 'Learning content image');
        }

        walk(child);
      }
    };

    walk(template.content);
    return template.innerHTML.trim();
  }

  static getContent() {
    const stored = StorageService.get(CONTENT_KEY, { html: '', updatedAt: null });
    return {
      html: this.sanitizeHtml(stored?.html || ''),
      updatedAt: stored?.updatedAt || null,
    };
  }

  static saveContent(html) {
    const sanitized = this.sanitizeHtml(html);
    const payload = { html: sanitized, updatedAt: new Date().toISOString() };
    StorageService.set(CONTENT_KEY, payload);
    return payload;
  }

  static clearContent() {
    StorageService.remove(CONTENT_KEY);
  }
}

export default ContentEditorService;
