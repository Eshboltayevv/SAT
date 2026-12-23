export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public extra?: object) { super(message); }
}
export const bad = (m: string, code = 'BAD_REQUEST') => new ApiError(400, code, m);
export const notFound = () => new ApiError(404, 'NOT_FOUND', 'Topilmadi');
export const forbidden = (m = "Bu amalga ruxsat yo‘q", code = 'FORBIDDEN') => new ApiError(403, code, m);

export function str(v: unknown, name: string, max = 200): string {
  if (typeof v !== 'string' || !v.trim() || v.length > max) throw bad(`${name} noto‘g‘ri`);
  return v.trim();
}
export function int(v: unknown, name: string, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) throw bad(`${name} noto‘g‘ri`);
  return v;
}
// Oddiy xotiradagi cheklov. Bir nechta server nusxasida Redis kabi umumiy omborga almashtirilsin.
const hits = new Map<string, { n: number; until: number }>();
export function rateLimit(key: string, max: number, seconds: number) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.until < now) { if (hits.size > 5000) hits.clear(); hits.set(key, { n: 1, until: now + seconds * 1000 }); return; }
  if (++h.n > max) throw new ApiError(429, 'RATE_LIMIT', "Urinishlar ko‘p. Bir ozdan keyin qayta urinib ko‘ring");
}
