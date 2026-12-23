const P: Record<string, string> = {
  bugun: 'M4 7h16v13H4zM4 11h16M8 4v4M16 4v4M9 15.5l2 2 4-4',
  dars: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V19.500',
  lugat: 'M7 7h13v13H7zM4 16V4h12M10.500 16.500l3-7 3 7M11.500 14.500h4',
  mashq: 'M4 20l1-4L16.500 4.500l3 3L8 19zM14 7l3 3',
  imtihon: 'M12 21a8 8 0 100-16 8 8 0 000 16zM12 9v4l3 2M9.500 2.500h5',
  hamma: 'M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z',
  guruh: 'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM2.500 20c.3-4 3-6 6.500-6s6.200 2 6.500 6M16 4.500a3.500 3.500 0 010 6.500M18 14.500c2 .8 3.300 2.600 3.500 5.500',
  varaq: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  admin: 'M12 3l8 3v6c0 4.500-3.200 7.800-8 9-4.800-1.200-8-4.500-8-9V6zM9 12l2 2 4-4',
  xato: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500M12 8v4.500l3 1.500',
  diag: 'M5 21V10M12 21V4M19 21v-7M3 21h18',
  qulf: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3',
  tayyor: 'M5 12.500l4.500 4.500L19 7.500',
};
export function Icon({ n, size = 21 }: { n: string; size?: number }) { return <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] ?? P.hamma} /></svg>; }
