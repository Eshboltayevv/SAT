import { BOOKS, blockId } from '../../content/books';
import { db } from '../lib/db';
import { can, type FEATURES } from './access';
import { bad, notFound } from './http';
void (0 as unknown as typeof FEATURES);
export const bookCap = (id: string) => (id === 'iboralar' ? (['vocab'] as const) : id === 'oqish-grammatika' ? (['english'] as const) : (['math'] as const));
export const canRead = async (userId: string | undefined, id: string) => !!userId && can(userId, ...bookCap(id));
export const bookOf = (id: string) => { const b = BOOKS.find((x) => x.id === id); if (!b) throw notFound(); return b; };
export const readable = (id: string, full: boolean) => { const b = bookOf(id); return full ? b.chapters : b.chapters.slice(0, 1); }; // birinchi bob bepul namuna
export async function bookState(userId: string, id: string) {
  const b = bookOf(id), p = await db.bookProgress.findUnique({ where: { userId_bookId: { userId, bookId: id } } }), notes = await db.bookNote.findMany({ where: { userId, bookId: id }, orderBy: { createdAt: 'asc' } });
  const live = new Set(b.chapters.flatMap((c) => c.blocks.map((x) => blockId(c.id, x)))), secs = ((p?.sections as string[]) ?? []).filter((s) => b.chapters.some((c) => c.id === s));
  return { blockId: p?.blockId && live.has(p.blockId) ? p.blockId : null, sections: secs, percent: Math.round((secs.length / b.chapters.length) * 100), notes: notes.map((n) => ({ id: n.id, blockId: n.blockId, kind: n.kind, quote: n.quote, text: n.text, edition: n.edition, orphan: !live.has(n.blockId) })) };
}
export async function savePlace(userId: string, bookId: string, block: string | null, section: string | null) {
  const b = bookOf(bookId); if (section && !b.chapters.some((c) => c.id === section)) throw bad('Bob topilmadi');
  const key = { userId_bookId: { userId, bookId } }, old = await db.bookProgress.findUnique({ where: key }), sections = [...new Set([...((old?.sections as string[]) ?? []), ...(section ? [section] : [])])];
  await db.bookProgress.upsert({ where: key, create: { userId, bookId, blockId: block, sections }, update: { ...(block ? { blockId: block } : {}), sections, updatedAt: new Date() } });
}
export async function addNote(userId: string, n: { bookId: string; blockId: string; kind: string; quote: string; text: string }) {
  const b = bookOf(n.bookId);
  if (!['HIGHLIGHT', 'NOTE', 'BOOKMARK'].includes(n.kind) || !b.chapters.some((c) => c.blocks.some((x) => blockId(c.id, x) === n.blockId))) throw bad('Belgi joyi topilmadi');
  return { id: (await db.bookNote.create({ data: { userId, edition: b.edition, ...n } })).id };
}
export async function delNote(userId: string, id: string) { await db.bookNote.deleteMany({ where: { id, userId } }); }
