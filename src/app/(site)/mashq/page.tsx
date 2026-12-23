import { MixedPractice } from '@/components/flows';
import { SKILLS } from '@/lib/domain';
import { lessonRefs } from '@/server/learn';
export const metadata = { title: 'Mashq' };
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: Promise<{ skill?: string }> }) {
  const have = new Set((await lessonRefs()).map((l) => l.skill));
  return <div className="narrow"><h1>Mashq</h1><p className="lead">Besh savollik to‘plam. Avval ko‘rmagan savollaringiz birinchi chiqadi.</p><MixedPractice skills={SKILLS.filter((s) => have.has(s[0])).map((s) => [s[0], s[3]])} initialSkill={(await searchParams).skill ?? ''} /></div>;
}
