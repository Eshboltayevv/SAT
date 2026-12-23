// Qo‘llanmalarni storage/*.pdf ga chiqaradi. Mundarija raqamlari birinchi render natijasidan olinadi.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { writeFileSync } from 'node:fs';
import { BookView } from '../src/components/bookview';
import { BOOKS } from '../content/books';
import { CARDS } from '../content/cards';
import { Table } from '../src/components/rich';

const req = createRequire(import.meta.url);
const inline = (pkg: string, file: string) => {
  const f = path.join(path.dirname(req.resolve(`${pkg}/package.json`)), file);
  return readFileSync(f, 'utf8').replace(/url\(["']?([^)"']+\.woff2)["']?\)/g, (_, u) => `url(data:font/woff2;base64,${readFileSync(path.join(path.dirname(f), u)).toString('base64')})`).replace(/,\s*url\([^)]*\.(woff|ttf)\)\s*format\([^)]*\)/g, '');
};
const css = inline('@fontsource-variable/onest', 'index.css') + inline('@fontsource-variable/source-serif-4', 'index.css') + inline('katex', 'dist/katex.min.css') + readFileSync('src/app/globals.css', 'utf8').replace(/@import[^;]+;/g, '') + `
@page { size: A4; margin: 20mm 18mm 20mm; } body { font-size: 11.5pt; line-height: 1.5; } .cover { height: 245mm; display: flex; flex-direction: column; justify-content: center; break-after: page; }
.cover h1 { font-size: 34pt; } .toc { break-after: page; } .toc h2 { margin-top: 0; } .toc li { display: flex; gap: 6px; list-style: none; margin: 9px 0; } .toc ol { padding: 0; } .toc i { flex: 1; border-bottom: 1.5px dotted #9db5cb; margin-bottom: 5px; } .toc a { color: inherit; text-decoration: none; }
.chapter { break-before: page; } .chapter h2 { margin-top: 0; } h2, h3, .tag { break-after: avoid; } .fig, .worked, .rule, tr, li { break-inside: avoid; } thead { display: table-header-group; } .fig svg { max-width: 340px; } .tbl { overflow: visible; } .stamp { background: #ffe37a; padding: 8px 14px; border-radius: 8px; display: inline-block; font-weight: 600; }
.noprint { display: none; } .answers { columns: 2; } #javoblar > div { break-inside: auto; }`;
mkdirSync('storage', { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage();
const count: Record<string, number> = {};
const free = { id: '50-ibora', title: '50 muhim ibora', subtitle: 'SAT Math shartini tushunish uchun', edition: '0.1', sample: false, planned: [], chapters: [{ id: 'b1', title: 'Iboralar', skills: [], blocks: [{ tbl: { head: ['Ibora', 'Ma’nosi', 'Yozuv', 'Misol'], rows: CARDS.slice(0, 50).map((c) => [`**${c.term}**`, c.uz, c.formula, c.exampleEn]) } }] }] } as unknown as (typeof BOOKS)[number];
void Table;
for (const b of [...BOOKS, free]) {
  const heads = [...b.chapters.map((c, i) => `${i + 1}. ${c.title}`), ...(b.chapters.some((c) => c.blocks.some((x) => typeof x === 'object' && 'q' in x)) ? ['Javoblar'] : [])];
  const html = (pages: (number | string)[]) => '<!DOCTYPE html><html lang="uz"><meta charset="utf-8"><title>' + b.title + '</title><style>' + css + '</style>' + renderToStaticMarkup(<body>
    <div className="cover"><p className="tag">Zina Prep</p><h1>{b.title}</h1><p className="lead">{b.subtitle}</p><p>{b.edition}-nashr, 2026-yil dekabr</p><p><span className="stamp">{b.sample ? "Namuna: to‘liq kitob emas. Ekspert tekshiruvidan o‘tmagan" : "Sinov nashri. Ekspert tekshiruvidan o‘tmagan"}</span></p><p className="small-note" style={{ marginTop: 40 }}>SAT® College Board tashkilotining savdo belgisi. College Board bu qo‘llanma bilan bog‘liq emas va uni ma’qullamagan. Barcha matn va misollar original.</p></div>
    <div className="toc"><h2>Mundarija</h2><ol>{heads.map((h, i) => <li key={h}><a href={i < b.chapters.length ? `#b${i + 1}` : '#javoblar'}>{h}</a><i /><span>{pages[i] ?? ''}</span></li>)}</ol></div>
    <BookView chapters={b.chapters} all={b.chapters} /></body>) + '</html>';
  const render = async (pages: (number | string)[], file?: string) => {
    await page.setContent(html(pages), { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
    return page.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: `<div style="font:8pt sans-serif;color:#4a6078;width:100%;padding:0 18mm;display:flex;justify-content:space-between"><span>Zina Prep. ${b.title} ${b.edition}-nashr</span><span class="pageNumber"></span></div>`, tagged: true, outline: true });
  };
  const doc = await getDocument({ data: new Uint8Array(await render(heads.map(() => '00'))), verbosity: 0 }).promise;
  const texts: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) texts.push((await (await doc.getPage(i)).getTextContent()).items.map((t) => ('str' in t ? t.str : '')).join('').replace(/\s+/g, ''));
  const pages = heads.map((h) => { const p = texts.findIndex((t, i) => i >= 2 && t.startsWith(h.replace(/\s+/g, ''))) + 1; if (!p) throw new Error(`Bo‘lim sahifasi topilmadi: ${h}`); return p; });
  await render(pages, `storage/${b.id}.pdf`);
  count[b.id] = doc.numPages;
  console.log(`${b.id}.pdf: ${doc.numPages} bet, mundarija ${pages.join(', ')}`);
}
writeFileSync('storage/pages.json', JSON.stringify(count));
await browser.close();
