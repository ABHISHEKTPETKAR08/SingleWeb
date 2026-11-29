/** Formatting helpers for real browser measurements. Never fabricate values. */

export const NOT_AVAILABLE = 'Not available';

export function formatMs(value) {
  if (value == null || Number.isNaN(value)) return NOT_AVAILABLE;
  return value >= 1000 ? `${(value / 1000).toFixed(2)} s` : `${Math.round(value)} ms`;
}

export function formatBytes(bytes) {
  if (bytes == null || Number.isNaN(bytes)) return NOT_AVAILABLE;
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
}

/** Reads the Navigation Timing Level 2 entry for the current page load. */
export function readNavigationTiming() {
  if (typeof performance === 'undefined' || !performance.getEntriesByType) return null;
  const [nav] = performance.getEntriesByType('navigation');
  if (!nav) return null;
  const resources = performance.getEntriesByType('resource');
  const transferred = resources.reduce((sum, r) => sum + (r.transferSize || 0), nav.transferSize || 0);
  return {
    domContentLoaded: nav.domContentLoadedEventEnd > 0 ? nav.domContentLoadedEventEnd : null,
    loadComplete: nav.loadEventEnd > 0 ? nav.loadEventEnd : null,
    ttfb: nav.responseStart > 0 ? nav.responseStart : null,
    protocol: nav.nextHopProtocol || null,
    resourceCount: resources.length,
    // transferSize is 0 for cached or cross-origin-opaque resources.
    transferred: transferred > 0 ? transferred : null,
    type: nav.type || null,
  };
}

/** Web Vitals thresholds published by web.dev. */
const thresholds = {
  LCP: [2500, 4000],
  FCP: [1800, 3000],
  INP: [200, 500],
  TTFB: [800, 1800],
  CLS: [0.1, 0.25],
};

export function rateMetric(name, value) {
  const t = thresholds[name];
  if (!t || value == null) return null;
  if (value <= t[0]) return 'good';
  if (value <= t[1]) return 'needs-improvement';
  return 'poor';
}

export function protocolLabel(p) {
  if (!p) return NOT_AVAILABLE;
  const map = { h2: 'HTTP/2', h3: 'HTTP/3', 'http/1.1': 'HTTP/1.1', 'http/1.0': 'HTTP/1.0' };
  return map[p.toLowerCase()] || p;
}
