import { defineConfig } from '@playwright/test';

/**
 * Tests de bout en bout du guide hors ligne.
 *  - local : npm run build && npm run test:e2e (sert dist/ avec `vite preview`)
 *  - site déployé : BASE_URL=https://musee-reussites-2046.vercel.app npm run test:e2e
 * Navigateur : Chromium de Playwright, ou Chrome installé (CHROME_PATH=/usr/bin/google-chrome).
 */
const base = process.env.BASE_URL ?? 'http://localhost:4173';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  retries: 0,
  use: {
    baseURL: base,
    serviceWorkers: 'allow',
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'npx vite preview --port 4173 --strictPort --bypass-lock', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 60_000 },
});
