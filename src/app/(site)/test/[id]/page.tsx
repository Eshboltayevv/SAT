import { Player } from '@/components/player';
export const metadata = { title: 'Test' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <div className="narrow"><Player id={(await params).id} /></div>; }
