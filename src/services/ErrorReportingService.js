/**
 * Lightweight error reporting with a persistent offline queue.
 * Set VITE_ERROR_REPORTING_ENDPOINT to forward reports to your own backend.
 */
const MAX_QUEUED_ERRORS = 50;
const QUEUE_KEY = 'makenna_error_report_queue_v1';

let entryCounter = 0;

const nextEntryId = () => {
  entryCounter += 1;
  return `err_${Date.now()}_${entryCounter}`;
};

const safeStringify = (value) => {
  const seen = new WeakSet();
  try {
    return JSON.stringify(value, (_key, item) => {
      if (typeof item === 'function') return `[Function ${item.name || 'anonymous'}]`;
      if (typeof item === 'symbol') return String(item);
      if (typeof item === 'object' && item !== null) {
        if (seen.has(item)) return '[Circular]';
        seen.add(item);
      }
      return item;
    });
  } catch {
    return null;
  }
};

const readQueue = () => {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(entry => entry && typeof entry === 'object' && entry.message)
      : [];
  } catch {
    return [];
  }
};

const signatureOf = (entry) => (
  `${entry.message}|${entry.stack || ''}|${entry.context?.source || ''}`
);

class ErrorReportingService {
  constructor() {
    this.queue = readQueue();
    this.endpoint = import.meta.env.VITE_ERROR_REPORTING_ENDPOINT || null;
    this.handlersInstalled = false;
  }

  persist() {
    try {
      localStorage.setItem(QUEUE_KEY, safeStringify(this.queue) || '[]');
    } catch {
      // Storage can be full or unavailable; in-memory queueing still works.
    }
  }

  removeEntry(entry) {
    const before = this.queue.length;
    this.queue = this.queue.filter(item => item.id !== entry.id);
    if (this.queue.length !== before) this.persist();
  }

  capture(error, context = {}) {
    const entry = {
      id: nextEntryId(),
      message: error?.message || String(error),
      stack: error?.stack ? String(error.stack).slice(0, 4000) : null,
      context,
      url: typeof window !== 'undefined' ? window.location.href : null,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      timestamp: new Date().toISOString(),
      count: 1,
      lastSeen: new Date().toISOString(),
    };

    // Repeated failures (for example a render loop) should increase a counter
    // instead of filling the whole queue with identical entries.
    const signature = signatureOf(entry);
    const existing = this.queue.find(item => item.signature === signature);
    if (existing) {
      existing.count = (existing.count || 1) + 1;
      existing.lastSeen = entry.timestamp;
      this.persist();
      return existing;
    }

    entry.signature = signature;
    this.queue = [...this.queue, entry].slice(-MAX_QUEUED_ERRORS);
    this.persist();

    if (import.meta.env.DEV) {
      console.error('[Makenna error report]', entry);
    }

    this.send(entry).then((sent) => {
      if (sent) this.removeEntry(entry);
    });
    return entry;
  }

  async send(entry) {
    if (!this.endpoint || typeof fetch !== 'function') return false;

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: safeStringify(entry),
        keepalive: true,
      });
      return response.ok !== false;
    } catch {
      // Offline: the entry stays in the persisted queue for a later flush.
      return false;
    }
  }

  async flush() {
    if (!this.endpoint || this.queue.length === 0) return 0;

    const pending = [...this.queue];
    let sent = 0;
    for (const entry of pending) {
      const delivered = await this.send(entry);
      if (delivered) {
        sent += 1;
        this.queue = this.queue.filter(item => item.id !== entry.id);
      }
    }
    this.persist();
    return sent;
  }

  installGlobalHandlers() {
    if (this.handlersInstalled || typeof window === 'undefined') return;
    this.handlersInstalled = true;

    window.addEventListener('error', (event) => {
      this.capture(event.error || event.message, { source: 'window.error', filename: event.filename });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.capture(event.reason, { source: 'unhandledrejection' });
    });

    // Reports queued on a previous visit are sent as soon as the app starts.
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      this.flush();
    }
  }

  getQueue() {
    return this.queue.map(entry => ({ ...entry }));
  }

  clearQueue() {
    this.queue = [];
    try {
      localStorage.removeItem(QUEUE_KEY);
    } catch {
      // Ignore storage failures.
    }
  }
}

const errorReporter = new ErrorReportingService();
export { ErrorReportingService };
export default errorReporter;
