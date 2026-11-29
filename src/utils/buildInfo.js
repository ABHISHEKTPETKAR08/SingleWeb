/* global __BUILD_INFO__ */
/**
 * Build metadata injected by vite.config.js from GitHub Actions environment
 * variables. All fields are null for local builds.
 */
export const buildInfo = typeof __BUILD_INFO__ !== 'undefined' ? __BUILD_INFO__ : { ci: false };

export function commitUrl(info = buildInfo) {
  return info.serverUrl && info.repository && info.commitSha ? `${info.serverUrl}/${info.repository}/commit/${info.commitSha}` : null;
}

export function runUrl(info = buildInfo) {
  return info.serverUrl && info.repository && info.runId ? `${info.serverUrl}/${info.repository}/actions/runs/${info.runId}` : null;
}

/** Fetches the build-info.json of the deployment currently live on the server. */
export async function fetchLiveBuildInfo(signal) {
  const res = await fetch('/build-info.json', { cache: 'no-store', signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = res.headers.get('content-type') || '';
  if (!type.includes('json')) throw new Error('not deployed');
  return res.json();
}
