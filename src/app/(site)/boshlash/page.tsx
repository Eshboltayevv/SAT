import { StartForm } from '@/components/tools';
import { getUser } from '@/server/auth';
export const metadata = { title: 'Boshlash' };
export default async function Page() { const u = await getUser(); return <div className="narrow"><h1>Rejangizni sozlaymiz</h1><p className="lead">Keyin istalgan payt o‘zgartirasiz. Mavjud natijalaringiz saqlanadi.</p><StartForm u={u && { usage: u.usage, track: u.track, goal: u.goal, dailyMinutes: u.dailyMinutes }} /></div>; }
