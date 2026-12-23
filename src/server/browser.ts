import { chromium } from 'playwright-core';
// Windowsda Edge har doim bor, shuning uchun alohida brauzer o‘rnatish shart emas
export async function launch() {
  const tries = [process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : null, { channel: 'msedge' }, { channel: 'chrome' }, {}].filter((x) => x !== null);
  for (const t of tries) { try { return await chromium.launch(t); } catch { /* keyingisi */ } }
  throw new Error('Brauzer topilmadi: PDF uchun Edge yoki Chrome kerak, yoki CHROME_PATH ni ko‘rsating');
}
