import { Scanner } from '@/components/tools';
import { aiOn } from '@/server/ai';
export const metadata = { title: 'Masala skaneri' };
export default function Page() { return <div className="narrow"><h1>Masala skaneri</h1><p className="lead">Rasmga oling, matnni tekshiring, keyin iboralar va tenglamani birga ko‘ramiz.</p><Scanner ai={aiOn()} /></div>; }
