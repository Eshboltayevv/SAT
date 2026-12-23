import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
export const metadata: Metadata = { title: { default: 'Zina Prep: Digital SAT tayyorlov', template: '%s · Zina Prep' }, description: "Digital SAT imtihoniga o‘zbek tilida, noldan mustaqil tayyorgarlik.", robots: { index: false } };
export default function Root({ children }: { children: ReactNode }) { return <html lang="uz"><body>{children}</body></html>; }
