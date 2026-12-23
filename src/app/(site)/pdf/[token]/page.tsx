import { PdfStatus } from '@/components/tools';
export const metadata = { title: 'Hujjat' };
export default async function Page({ params }: { params: Promise<{ token: string }> }) { return <div className="narrow"><PdfStatus token={(await params).token} /></div>; }
