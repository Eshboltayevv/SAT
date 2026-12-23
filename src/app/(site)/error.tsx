'use client';
export default function Err({ reset }: { reset: () => void }) { return <div className="notice bad" role="alert"><p>Sahifani yuklab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.</p><button className="btn small" onClick={reset}>Qayta urinish</button></div>; }
