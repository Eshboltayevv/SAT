import { expect, test, type Page } from '@playwright/test';
import pg from 'pg';
const sql = async (q: string, v: unknown[] = []) => { const c = new pg.Client('postgresql://zina:zina@localhost:5546/zina_e2e'); await c.connect(); try { return (await c.query(q, v)).rows; } finally { await c.end(); } };
const shot = async (p: Page, n: string) => { await p.waitForLoadState('networkidle'); await p.screenshot({ path: `test-results/shots/${n}.png`, fullPage: true }); };
async function fits(p: Page) { expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), p.url()).toBeLessThanOrEqual(0); }
async function signup(p: Page, next = '/bugun') {
  const email = `t${Date.now()}${Math.random().toString(36).slice(2, 6)}@test.uz`;
  await p.goto(`/kirish?tab=yangi&next=${next}`);
  await p.getByLabel('Ism').fill('Test'); await p.getByLabel('Email').fill(email); await p.getByLabel('Parol').fill('parol-12345'); await p.getByRole('checkbox').last().check();
  await p.getByRole('button', { name: 'Hisob ochish' }).click(); await p.waitForURL(`**${next}`); return email;
}
for (const width of [360, 768, 1366]) test(`to‘liq yo‘l ${width}px: diagnostika → dars → xato → takrorlash → tarif`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/status of (4|5)/.test(m.text())) errors.push(m.text()); });
  await page.setViewportSize({ width, height: 800 });
  await page.goto('/'); await expect(page.getByRole('heading', { level: 1 })).toContainText('qayerdan boshlashni'); await fits(page); await shot(page, `bosh-${width}`);
  await page.getByRole('link', { name: 'Bepul diagnostikani boshlash' }).click();
  for (let i = 1; i <= 20; i++) {
    await expect(page.getByText(`${i} / 20`)).toBeVisible();
    if (i === 6) { await page.reload(); await expect(page.getByText('6 / 20')).toBeVisible(); await shot(page, `diag-${width}`); } // yangilash
    if (i % 5 === 0) { await page.getByRole('button', { name: 'Bilmayman' }).click(); continue; }
    const spr = page.getByLabel('Javob (son)');
    if (await spr.count()) await spr.fill('5'); else await page.locator('.choices label').nth(i % 4).click();
    await fits(page); await page.getByRole('button', { name: /Keyingi savol|Yakunlash/ }).click();
  }
  await page.waitForURL('**/natija'); await expect(page.getByText('Ustuvor bo‘shliqlar')).toBeVisible(); await fits(page); await shot(page, `natija-${width}`);
  await page.getByRole('link', { name: '7 kunlik rejani ko‘rish' }).click(); await expect(page.locator('.day')).toHaveCount(7); await fits(page); await shot(page, `reja-${width}`);
  await page.goto('/dars/foiz-asl-narx'); await expect(page.locator('article.q')).toHaveCount(10);
  const first = page.locator('article.q').first();
  await first.getByRole('button', { name: 'Ishora' }).click(); await expect(first.locator('.hint')).toHaveCount(1);
  await first.locator('.choices label').nth(3).click(); await first.getByRole('button', { name: 'Tekshirish' }).click(); await expect(first.locator('.verdict')).toContainText('Noto‘g‘ri');
  await page.reload(); await expect(first.locator('.verdict')).toContainText('Noto‘g‘ri');
  await fits(page); await shot(page, `dars-${width}`);
  await page.goto('/xatolar'); const card = page.getByTestId('error-card').filter({ hasText: 'shirt that originally' });
  await card.getByRole('button', { name: 'Hisobda adashdim' }).click(); await card.getByRole('button', { name: 'O‘xshash savolni ishlash' }).click();
  await expect(card.getByText('Yangi o‘xshash savol')).toBeVisible(); const q = card.locator('article.q');
  if (await q.getByLabel('Javob (son)').count()) await q.getByLabel('Javob (son)').fill('300'); else await q.locator('.choices label').first().click();
  await q.getByRole('button', { name: 'Tekshirish' }).click(); await expect(card.locator('.rule')).toBeVisible(); await fits(page); await shot(page, `xatolar-${width}`);
  for (const p of ['/bolimlar', '/kurs', '/lugat', '/kutubxona', '/mashq', '/sinov', '/tarif', '/profil', '/yordam', '/shartlar', '/kirish', '/qollanma/iboralar', '/kitob/formulalar', '/test', '/pdf', '/akademiya/sistema', '/skaner', '/statistika', '/topshiriqlar', '/guruhlar', '/musobaqa', '/telegram', '/ustozlar', '/50-ibora', '/boshlash', '/markaz', '/oqituvchi', '/admin']) { await page.goto(p); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); await fits(page); await shot(page, p.slice(1).replace('/', '-') + `-${width}`); }
  expect(errors).toEqual([]);
});
test('to‘lov: obuna, PDF, qaytarish; begona buyurtma yopiq', async ({ page, browser }) => {
  await page.goto('/dars/chiziqli-tenglama'); await expect(page.getByText('fan tarifida ochiladi')).toBeVisible();
  await page.goto('/tarif'); await page.goto('/diagnostika'); await expect(page.getByText('1 / 20')).toBeVisible();
  expect((await page.request.get('/api/pdf/iboralar')).status()).toBe(403);
  await signup(page, '/tarif'); await shot(page, 'tarif-hisob');
  await page.locator('article', { hasText: 'SAT Complete' }).getByRole('button', { name: 'Tanlash' }).click(); await page.waitForURL('**/tolov/**'); const url = page.url(); await shot(page, 'tolov');
  await page.getByRole('button', { name: 'Sinov to‘lovini tasdiqlash' }).click(); await expect(page.getByText('To‘langan')).toBeVisible();
  const pdf = await page.request.get('/api/pdf/iboralar'); expect(pdf.status()).toBe(200); expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
  await page.goto('/dars/chiziqli-tenglama'); await expect(page.locator('article.q')).toHaveCount(10);
  await page.goto('/qollanma/math-asoslari'); await expect(page.getByRole('heading', { name: 'Javoblar' })).toBeVisible();
  const other = await (await browser.newContext()).newPage(); await other.goto('/diagnostika'); await expect(other.getByText('1 / 20')).toBeVisible(); await other.goto(url); await expect(other.getByText('Bunday sahifa yo‘q')).toBeVisible(); await expect(other.getByText('129 000')).toHaveCount(0);
  await page.goto(url); await page.getByRole('button', { name: 'Qaytarishni sinash' }).click(); await page.getByRole('button', { name: 'Ha, qaytarilsin' }).click(); await expect(page.getByText('Qaytarilgan')).toBeVisible();
  expect((await page.request.get('/api/pdf/iboralar')).status()).toBe(403);
  expect((await page.request.post('/api/pay/webhook/sandbox', { data: '{}', headers: { 'x-signature': 'x' } })).status()).toBe(401);
  expect((await page.request.post('/api/tutor', { data: {}, headers: { origin: 'https://evil.example' } })).status()).toBe(403);
});
test('sinov: oflayn navbat, belgi, kalkulyator, yangilash, tanaffus, hisobot', async ({ page, context }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  const bodies: string[] = []; page.on('response', async (r) => { if (/api\/exam/.test(r.url())) bodies.push(await r.text().catch(() => '')); });
  await page.goto('/sinov'); await page.locator('article', { hasText: 'Qisqa adaptiv sinov' }).getByRole('button', { name: 'Sinovni boshlash' }).click(); await expect(page.getByText('Reading and Writing, Module 1')).toBeVisible();
  const pick = async (n: number) => page.locator('.choices label').nth(n).click();
  await page.locator('#passage-text').evaluate((el) => { const r = document.createRange(), t = el.firstChild!; r.setStart(t, 4); r.setEnd(t, 16); const s = getSelection()!; s.removeAllRanges(); s.addRange(r); });
  await page.getByRole('button', { name: 'Highlight' }).click(); await expect(page.locator('mark')).toHaveText('instructions');
  await page.getByRole('button', { name: 'Cross out choices' }).click(); await page.getByRole('button', { name: 'Cross out A' }).click(); await expect(page.locator('.struck')).toHaveCount(1);
  await pick(2); await page.getByRole('button', { name: 'Mark for review' }).click(); await expect(page.locator('.sync')).toHaveText('Saved'); await shot(page, 'sinov-rw');
  await context.setOffline(true); await page.getByRole('button', { name: 'Next' }).click(); await pick(1); await expect(page.locator('.sync')).toContainText('Offline', { timeout: 10000 });
  const t1 = await page.getByRole('timer').textContent(); await page.waitForTimeout(2500); expect(await page.getByRole('timer').textContent()).not.toBe(t1);
  await context.setOffline(false); await expect(page.locator('.sync')).toHaveText('Saved', { timeout: 10000 });
  await page.reload(); await expect(page.locator('.nav-grid .done')).toHaveCount(2); await expect(page.locator('mark')).toHaveCount(1);
  const finish = async () => { while (!(await page.getByRole('button', { name: 'Finish module' }).isVisible())) await page.getByRole('button', { name: 'Next' }).click(); await page.getByRole('button', { name: 'Finish module' }).click(); };
  await page.getByRole('button', { name: /^Question 3/ }).click(); await page.keyboard.press('Tab');
  await page.locator('.choices input').first().focus(); await page.keyboard.press('ArrowDown'); await expect(page.locator('.choices .on')).toHaveCount(1); // klaviatura
  await finish(); await expect(page.getByText('Reading and Writing, Module 2')).toBeVisible();
  await finish(); await expect(page.getByRole('heading', { name: 'Break' })).toBeVisible(); await page.getByRole('button', { name: 'Start Math' }).click(); await expect(page.getByText('Math, Module 1')).toBeVisible();
  await page.getByRole('button', { name: 'Calculator' }).click(); await page.getByLabel('Expression 1').fill('y = 2x + 3'); await page.getByLabel('Expression 2').fill('190/0.95'); await expect(page.locator('.calc')).toContainText('= 200');
  await page.getByRole('button', { name: 'Reference' }).click(); await shot(page, 'sinov-math'); await page.getByRole('button', { name: 'Close' }).click();
  await pick(2); await page.getByRole('button', { name: 'Next' }).click(); await page.getByLabel('Javob (son)').fill('3 1/2'); await expect(page.locator('.spr .err')).toBeVisible(); await page.getByLabel('Javob (son)').fill('9'); await expect(page.locator('.sync')).toHaveText('Saved');
  await finish(); await expect(page.getByText('Math, Module 2')).toBeVisible(); await finish();
  await page.waitForURL('**/hisobot/**'); await expect(page.getByRole('heading', { level: 1 })).toContainText('14 savoldan'); await expect(page.getByText('xom natija')).toBeVisible(); await page.locator('details.card').first().click(); await shot(page, 'hisobot');
  expect(bodies.filter((b) => b.includes('questions')).length).toBeGreaterThan(3); for (const b of bodies) expect(b).not.toMatch(/"(solution\w*|answer|whys?|hints|skillCode|variant)":/);
});
test('vaqt tugasa modul o‘zi yopiladi; ikkinchi oyna mos', async ({ page, context }) => {
  await page.goto('/sinov'); await page.locator('article', { hasText: 'Qisqa adaptiv sinov' }).getByRole('button', { name: 'Sinovni boshlash' }).click(); await expect(page.getByText('Module 1')).toBeVisible(); const id = page.url().split('/').pop()!;
  const two = await context.newPage(); await two.goto(page.url()); await expect(two.getByText('Module 1')).toBeVisible();
  await page.locator('.choices label').nth(0).click(); await expect(page.locator('.sync')).toHaveText('Saved'); await page.waitForTimeout(2000);
  await two.locator('.choices label').nth(1).click(); await expect(two.getByText('changed in another window')).toBeVisible(); await expect(two.locator('.choices .on .k')).toHaveText('A');
  await two.close();
  await sql(`UPDATE "AttemptModule" SET "deadlineAt" = (now() at time zone 'utc') + interval '6 seconds' WHERE "attemptId" = $1`, [id]);
  await page.reload(); await expect(page.locator('.warn5')).toBeVisible(); await expect(page.getByText('Module 2')).toBeVisible({ timeout: 15000 });
});
test('rollar: ustoz faqat o‘zinikini ko‘radi, admin import va navbat, ota-ona havolasi, o‘chirish', async ({ page, browser }) => {
  const login = async (p: Page, e: string, next: string) => { await p.goto(`/kirish?next=${next}`); await p.getByLabel('Email').fill(e); await p.getByLabel('Parol').fill('demo-parol-2026'); await p.locator('form button').click(); await p.waitForURL(`**${next}`); };
  const stu = await signup(page, '/profil');
  const t = await (await browser.newContext()).newPage(); await login(t, 'ustoz@demo.uz', '/oqituvchi'); await expect(t.locator('article')).toHaveCount(1); expect((await t.request.post('/api/admin/import', { data: { text: '[]' } })).status()).toBe(403);
  const a = await (await browser.newContext()).newPage(); await login(a, 'admin@demo.uz', '/admin'); await a.getByRole('button', { name: 'Namuna qo‘yish' }).click(); await a.getByRole('button', { name: 'Tekshirish', exact: true }).click(); await expect(a.getByText('2 savol, 0 xato')).toBeVisible(); await a.getByRole('button', { name: 'Qoralama sifatida yozish' }).click(); await expect(a.getByText('2 tasi yozildi')).toBeVisible(); await shot(a, 'admin');
  await a.getByLabel('O‘qituvchi emaili').fill('ustoz@demo.uz'); await a.getByLabel('O‘quvchi emaili').fill(stu); await a.getByRole('button', { name: 'Biriktirish' }).click(); await a.waitForLoadState(); await expect(async () => { await t.reload(); await expect(t.locator('article')).toHaveCount(2, { timeout: 1000 }); }).toPass(); await shot(t, 'oqituvchi');
  await page.getByLabel(/Ota-onam/).check(); await page.getByRole('button', { name: 'Havola yaratish' }).click(); const link = await page.locator('.rule a').getAttribute('href');
  const par = await (await browser.newContext()).newPage(); await par.goto(link!); await expect(par.getByText('natijalari')).toBeVisible(); await page.getByRole('button', { name: 'Ruxsatni bekor qilish' }).click(); await page.waitForLoadState('networkidle'); await par.reload(); await expect(par.getByText('Havola ishlamaydi')).toBeVisible();
  await page.getByLabel('Tasdiqlash matni').fill("O‘CHIRISH"); await page.getByRole('button', { name: 'Hisobni o‘chirish' }).click(); await page.waitForURL((u) => u.pathname === '/'); expect((await sql('SELECT 1 FROM "User" WHERE email = $1', [stu])).length).toBe(0);
});

test('sodda yo‘l: menyudagi har bir havola ochiladi, bitta tugma bilan mashq boshlanadi', async ({ page }) => {
  await signup(page); await expect(page.locator('.todo .now')).toHaveCount(1); await expect(page.locator('.side a')).toHaveCount(6);
  await page.goto('/bolimlar'); const hrefs = await page.locator('.map a').evaluateAll((a) => a.map((x) => x.getAttribute('href')!)); expect(hrefs.length).toBeGreaterThan(18);
  for (const h of hrefs) { const r = await page.goto(h); expect(r!.status(), h).toBe(200); await expect(page.getByRole('heading', { level: 1 }), h).toBeVisible(); }
  for (const i of [0, 1, 2]) { await page.goto('/test'); await page.locator('.who li').nth(i).getByRole('button', { name: 'Boshlash' }).click(); await page.waitForURL(/\/test\/[0-9a-f-]+$/); await expect(page.getByText(/^1 \/ \d+$/)).toBeVisible(); }
  await page.goto('/lugat'); await page.getByRole('link', { name: 'Kartochkalarni ko‘rish' }).click(); await page.getByRole('button', { name: 'Ma’nosini ko‘rish' }).click(); await page.getByRole('button', { name: 'Bilaman', exact: true }).click(); await expect(page.getByText(/^2 \/ /)).toBeVisible();
});
