import { useEffect, useState } from 'react';
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';
import { readNavigationTiming } from '../utils/performance';

/**
 * Collects real Core Web Vitals from this page view (web-vitals library)
 * plus Navigation Timing data. Values stay null until the browser reports
 * them; unsupported metrics stay null forever and render "Not available".
 */
export function usePerformanceMetrics() {
  const [vitals, setVitals] = useState({ LCP: null, FCP: null, CLS: null, INP: null, TTFB: null });
  const [navigation, setNavigation] = useState(null);

  useEffect(() => {
    let alive = true;
    const report = (metric) => {
      if (!alive) return;
      setVitals((v) => ({ ...v, [metric.name]: { value: metric.value, rating: metric.rating } }));
    };
    const opts = { reportAllChanges: true };
    onLCP(report, opts);
    onFCP(report);
    onCLS(report, opts);
    onINP(report, opts);
    onTTFB(report);

    const readNav = () => alive && setNavigation(readNavigationTiming());
    if (document.readyState === 'complete') {
      // loadEventEnd is only set after the load handler finishes.
      setTimeout(readNav, 0);
    } else {
      window.addEventListener('load', () => setTimeout(readNav, 0), { once: true });
    }
    return () => {
      alive = false;
    };
  }, []);

  return { vitals, navigation };
}
