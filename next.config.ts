import type { NextConfig } from 'next';
const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];
export default {
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  turbopack: { root: import.meta.dirname },
  serverExternalPackages: ['pg', 'tesseract.js', 'exceljs', 'playwright-core'],
  headers: async () => [{ source: '/:path*', headers }],
} satisfies NextConfig;
