import { useEffect, useState } from 'react';
import { fetchSecurityHeaders, readPageSecurity } from '../utils/security';

export function useSecurityStatus() {
  const [page] = useState(readPageSecurity);
  const [headers, setHeaders] = useState({ state: 'loading', data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    fetchSecurityHeaders(controller.signal)
      .then((data) => setHeaders({ state: 'ready', data, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setHeaders({ state: 'error', data: null, error: error.message });
      });
    return () => controller.abort();
  }, []);

  return { page, headers };
}
