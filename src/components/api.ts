'use client';
import { useCallback, useState } from 'react';
export class ApiFail extends Error { constructor(message: string, public code: string, public status: number, public available?: number) { super(message); } }
export async function api<T = { ok: true }>(path: string, body?: object): Promise<T> {
  let r: Response;
  try { r = await fetch(`/api/${path}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' }); }
  catch { throw new ApiFail("Internet aloqasi yo‘q. Ulanib, qayta urinib ko‘ring", 'OFFLINE', 0); }
  const j = await r.json().catch(() => ({ error: 'Serverdan javob kelmadi', code: 'BAD_JSON' }));
  if (!r.ok) throw new ApiFail(j.error, j.code, r.status, j.available);
  return j;
}
export function useAct() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiFail | null>(null);
  const run = useCallback(async <T,>(f: () => Promise<T>) => {
    setBusy(true); setError(null);
    try { return await f(); } catch (e) { setError(e instanceof ApiFail ? e : new ApiFail(String((e as Error).message), 'CLIENT', 0)); return undefined; } finally { setBusy(false); }
  }, []);
  return { busy, error, run, setError };
}
