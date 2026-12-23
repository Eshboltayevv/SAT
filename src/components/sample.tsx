'use client';
import { useState } from 'react';
import type { PublicQuestion } from '@/server/content';
import { PracticeCard } from './question';
export function Sample({ q }: { q: PublicQuestion }) {
  const [uz, setUz] = useState(false);
  return <div><PracticeCard q={q} refId="namuna" onDone={() => setUz(true)} />
    <button className="link" onClick={() => setUz(!uz)}>{uz ? 'Tarjimani yopish' : "Shartni o‘zbekcha ko‘rish"}</button>
    {uz && <p className="hint">Asl narxi 150 ming so‘m bo‘lgan ko‘ylakka 10% chegirma qilindi. Yangi narx necha ming so‘m?</p>}</div>;
}
