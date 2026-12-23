import { isDemoMode } from '@/server/content';
import { DemoLogin, Entry } from '@/components/forms';
export const metadata = { title: 'Kirish' };
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; next?: string }> }) { const s = await searchParams; const next = s.next && /^\/[a-z]/.test(s.next) ? s.next : '/bugun'; return <div className="card entry"><h1>Hisobga kirish</h1><Entry tab={s.tab === 'yangi' ? 'yangi' : 'kirish'} next={next} /><p className="small-note">Hisobsiz ishlagan bo‘lsangiz, natijalaringiz yangi hisobga o‘tadi.</p>{isDemoMode() && process.env.DEMO_LOGIN === '1' && process.env.SEED_DEMO_PASSWORD && <DemoLogin pw={process.env.SEED_DEMO_PASSWORD} />}</div>; }
