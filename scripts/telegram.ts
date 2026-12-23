// Soatiga bir marta: rozilik bergan foydalanuvchilarga kunlik xabarlar. Token va TELEGRAM_SEND=1 bo‘lmasa hech narsa yuborilmaydi.
import 'dotenv/config';
import { db } from '../src/lib/db';
import { daily, flush } from '../src/server/telegram';
console.log(`navbat: ${await daily()}, natija:`, await flush());
await db.$disconnect();
