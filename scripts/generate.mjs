// Prisma klientini yaratadi. Migratsiyalarimiz oddiy SQL, shuning uchun alohida "schema engine" yuklab olinmaydi.
import { spawnSync } from 'node:child_process';
const r = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', 'generate'], { stdio: 'inherit', env: { ...process.env, PRISMA_SCHEMA_ENGINE_BINARY: process.env.PRISMA_SCHEMA_ENGINE_BINARY || process.execPath } });
process.exit(r.status ?? 1);
