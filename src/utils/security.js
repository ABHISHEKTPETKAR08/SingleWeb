/**
 * Security checks that the browser genuinely exposes to JavaScript.
 *
 * What we CAN read: the page protocol, whether the context is secure,
 * the negotiated HTTP version, and response headers of a same-origin request.
 * What we CANNOT read: the TLS certificate chain, cipher suite or issuer.
 * Those are only visible in the browser's own padlock / site information UI.
 */

export const SECURITY_HEADERS = [
  {
    name: 'strict-transport-security',
    label: 'Strict-Transport-Security',
    purpose: 'Tells the browser to use HTTPS for this host in future visits.',
  },
  {
    name: 'content-security-policy',
    label: 'Content-Security-Policy',
    purpose: 'Restricts where scripts, styles, fonts and images may load from.',
  },
  {
    name: 'x-content-type-options',
    label: 'X-Content-Type-Options',
    purpose: 'Stops the browser from guessing (sniffing) MIME types.',
  },
  {
    name: 'x-frame-options',
    label: 'X-Frame-Options',
    purpose: 'Prevents the page from being embedded in frames (clickjacking).',
  },
  {
    name: 'referrer-policy',
    label: 'Referrer-Policy',
    purpose: 'Limits how much of the URL is sent to other sites.',
  },
  {
    name: 'permissions-policy',
    label: 'Permissions-Policy',
    purpose: 'Disables powerful browser features this site does not need.',
  },
];

export function readPageSecurity() {
  if (typeof window === 'undefined') return null;
  const { protocol, hostname, origin } = window.location;
  return {
    protocol,
    isHttps: protocol === 'https:',
    isSecureContext: Boolean(window.isSecureContext),
    hostname,
    origin,
    isLocalhost: ['localhost', '127.0.0.1', '[::1]'].includes(hostname),
    isAzureStaticWebApps: hostname.endsWith('.azurestaticapps.net'),
  };
}

/**
 * Re-requests the current document (same origin) and returns the response
 * headers the browser exposes. Same-origin responses expose all headers
 * except forbidden ones such as Set-Cookie.
 */
export async function fetchSecurityHeaders(signal) {
  const res = await fetch(window.location.pathname || '/', {
    method: 'HEAD',
    cache: 'no-store',
    credentials: 'same-origin',
    signal,
  });
  const found = {};
  for (const h of SECURITY_HEADERS) {
    found[h.name] = res.headers.get(h.name);
  }
  return { status: res.status, headers: found };
}
