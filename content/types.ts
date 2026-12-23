export type Bank = 'DIAGNOSTIC' | 'LESSON' | 'REVIEW' | 'EXAM';
export type Figure =
  | { kind: 'tape'; parts: { label: string; value: number; tone?: 'on' | 'off' }[]; caption?: string }
  | { kind: 'table'; head: string[]; rows: (string | number)[][]; caption?: string }
  | { kind: 'bars'; unit: string; bars: [string, number][]; caption?: string }
  | { kind: 'line'; m: number; b: number; xMax: number; yMax: number; xLabel: string; yLabel: string; caption?: string }
  | { kind: 'numline'; from: number; to: number; at: number; closed: boolean; dir: 'left' | 'right'; caption?: string }
  | { kind: 'triangle'; a: string; b: string; c: string; caption?: string };
export type Item = {
  id: string; bank: Bank; skill: string; diff: 1 | 2 | 3; slot?: string;
  passage?: string; stem: string; fig?: Figure;
  choices?: [text: string, why: string][]; a?: string; // MC
  values?: string[]; // SPR
  calc?: number; // Math: mustaqil hisoblangan javob, testda kalit bilan solishtiriladi
  en: string; uz: string; hints: [ishora: string, qadam: string];
};
type Rest = Omit<Item, 'id' | 'bank' | 'skill' | 'diff' | 'slot'>;
export const maker = (bank: Bank) => (id: string, skill: string, diff: 1 | 2 | 3, slot: string, r: Rest): Item => ({ id, bank, skill, diff, slot, ...r });
