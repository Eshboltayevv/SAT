import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
export function hashPassword(p: string) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(p, salt, 64).toString('hex')}`;
}
export function verifyPassword(p: string, stored: string) {
  const [salt, h] = stored.split(':');
  return timingSafeEqual(scryptSync(p, salt, 64), Buffer.from(h, 'hex'));
}
