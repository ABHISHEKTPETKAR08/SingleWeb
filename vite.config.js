import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Build metadata comes ONLY from real CI environment variables that GitHub
 * Actions sets on every run. Nothing is invented: when the build runs
 * locally these values are null and the UI shows "Not available".
 */
const env = process.env;
const buildInfo = {
  commitSha: env.GITHUB_SHA || null,
  branch: env.GITHUB_REF_NAME || null,
  repository: env.GITHUB_REPOSITORY || null,
  runId: env.GITHUB_RUN_ID || null,
  runNumber: env.GITHUB_RUN_NUMBER || null,
  event: env.GITHUB_EVENT_NAME || null,
  serverUrl: env.GITHUB_SERVER_URL || null,
  builtAt: new Date().toISOString(),
  ci: env.GITHUB_ACTIONS === 'true',
};

/** Emits dist/build-info.json so a deployment can be checked with curl. */
function buildInfoFile() {
  return {
    name: 'edgeflow-build-info',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'build-info.json',
        source: JSON.stringify(buildInfo, null, 2) + '\n',
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), buildInfoFile()],
  define: {
    __BUILD_INFO__: JSON.stringify(buildInfo),
  },
  build: {
    outDir: 'dist',
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 600,
  },
});
