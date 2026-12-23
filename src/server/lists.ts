import { SKILLS } from '../lib/domain';
import { db } from '../lib/db';
import { visible } from './content';
export async function skillList(section?: string) { const have = new Set((await db.questionVersion.findMany({ where: { isCurrent: true, question: { bank: { in: ['LESSON', 'REVIEW'] }, ownerId: null }, ...visible() }, distinct: ['skillCode'], select: { skillCode: true } })).map((q) => q.skillCode)); return SKILLS.filter((s) => have.has(s[0]) && (!section || s[1] === section)).map((s) => ({ code: s[0], section: s[1], domain: s[2], name: s[3] })); }
