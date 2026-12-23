import { defineConfig } from 'vitest/config';
import path from 'node:path';
export default defineConfig({ resolve: { alias: { '@': path.resolve('src'), '@content': path.resolve('content') } }, test: { include: ['tests/*.test.ts'], globalSetup: 'tests/setup.ts', fileParallelism: false, testTimeout: 20000, env: { DATABASE_URL: 'postgresql://zina:zina@localhost:5545/zina_test', PAYMENTS_MODE: 'sandbox', SANDBOX_SECRET: 'test', CLICK_SERVICE_ID: '777', CLICK_SECRET_KEY: 'click-test', CONTENT_MODE: 'demo' } } });
