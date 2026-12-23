import { Act } from '@/components/forms';
import { Form, Sim, TgSettings } from '@/components/tools';
import { db } from '@/lib/db';
import { getUser } from '@/server/auth';
import { DEFAULTS, TOPICS } from '@/server/telegram';
export const metadata = { title: 'Telegram' };
export default async function Page() { const u = await getUser(); if (!u || u.isGuest) return <div className="narrow"><h1>Telegram</h1><p className="lead">Botni bog‘lash uchun hisob kerak.</p><a className="btn" href="/kirish?tab=yangi&next=/telegram">Hisob ochish</a></div>; const l = await db.telegramLink.findUnique({ where: { userId: u.id } }), real = !!process.env.TELEGRAM_BOT_TOKEN;
  return <div className="narrow"><h1>Telegram</h1>{!l ? <><p className="lead">Kod oling va botga /start KOD deb yuboring. Kod 10 daqiqa ishlaydi, bir marta.</p><Form path="telegram/code" label="Kod olish" then="show" /></> : <><p className="notice ok">Bog‘langan{l.stoppedAt ? '. Xabarlar /stop bilan to‘xtatilgan' : ''}.</p><TgSettings s={{ ...DEFAULTS, ...(l.settings as object) }} topics={Object.entries(TOPICS)} /><Act path="telegram/unlink" cls="btn ghost">Uzish</Act></>}{!real && <Sim daily={!!l} />}</div>; }
