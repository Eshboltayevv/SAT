import { defineConfig } from '@playwright/test';
// Alohida baza (port 5546) va build qilingan ilova: npm run build && npm run test:e2e
const PORT = 3100;
export default defineConfig({
  testDir: 'tests/e2e', timeout: 120000, workers: 1, reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {} },
  webServer: { command: 'npx tsx scripts/run.ts start', url: `http://localhost:${PORT}/api/health`, timeout: 180000, reuseExistingServer: false, gracefulShutdown: { signal: 'SIGTERM', timeout: 10000 },
    env: { PORT: String(PORT), DATABASE_URL: 'postgresql://zina:zina@localhost:5546/zina_e2e', PGDATA_DIR: 'test-results/.pg-e2e', SEED_DEMO_PASSWORD: 'demo-parol-2026', PAYMENTS_MODE: 'sandbox', SANDBOX_SECRET: 'e2e', CONTENT_MODE: 'demo' } },
});
