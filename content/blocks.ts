import type { Figure } from './types';
// Dars va qo‘llanmalar uchun umumiy matn bloklari. Matnda **qalin** va $formula$ ishlaydi.
export type Block =
  | string
  | { h: string }
  | { ul: string[] }
  | { rule: string }
  | { fig: Figure }
  | { tbl: { head: string[]; rows: string[][] } }
  | { ex: string; steps: string[] }
  | { q: [question: string, answer: string][] };
export type LessonDef = {
  id: string; course: string; skill: string; title: string; position: number; isFree: boolean; minutes: number;
  goal: string; prior: string; terms: [en: string, uz: string][]; explain: Block[]; examples: { ex: string; steps: string[] }[];
  prefix: string; // savollar: PREFIX-G1.. (yo‘naltirilgan), I1.. (mustaqil), F1.. (yakuniy)
};
export type Handbook = { id: string; title: string; subtitle: string; version: string; sample: boolean; chapters: { title: string; blocks: Block[] }[] };
