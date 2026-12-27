/**
 * Di truyền học dùng chung cho Sinh học 9: bổ sung base, phiên mã, bảng mã di truyền, giao tử, phép lai, rút gọn tỉ lệ.
 * Hàm thuần, không vẽ và không dùng React.
 */
const COMP: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
const TO_RNA: Record<string, string> = { A: 'U', T: 'A', G: 'C', C: 'G' };

/** Mạch DNA bổ sung (A–T, G–C) */
export const complement = (s: string) => [...s].map((b) => COMP[b]).join('');
/** mRNA tổng hợp từ mạch khuôn DNA (A–U, T–A, G–C, C–G) */
export const transcribe = (template: string) => [...template].map((b) => TO_RNA[b]).join('');
export const countOf = (s: string, b: string) => [...s].filter((x) => x === b).length;

// ------------------------------------------------------------ mã di truyền
/** Thứ tự base trong bảng mã di truyền */
export const RNA_BASES = ['U', 'C', 'A', 'G'] as const;
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const AA3: Record<string, string> = {
  F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg',
  I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly',
};
export const STOP = 'KT';

/** Amino acid (3 chữ cái) của một mã bộ ba trên mRNA; STOP với UAA, UAG, UGA */
export function aminoOf(codon: string): string {
  const [a, b, c] = [...codon].map((x) => RNA_BASES.indexOf(x as (typeof RNA_BASES)[number]));
  return AA3[CODE[a * 16 + b * 4 + c]] ?? STOP;
}

/** Các bộ ba đầy đủ của một trình tự, đọc từ đầu */
export const codonsOf = (s: string) => s.match(/.{3}/g) ?? [];

export interface Translation {
  /** các mã bộ ba được đọc, kể cả mã kết thúc nếu gặp */
  codons: string[];
  /** chuỗi amino acid, không kể mã kết thúc */
  chain: string[];
  /** có gặp mã kết thúc không */
  stopped: boolean;
}

/** Dịch mã từ bộ ba đầu tiên đến mã kết thúc (hoặc hết mRNA) */
export function translate(mrna: string): Translation {
  const codons: string[] = [];
  const chain: string[] = [];
  for (const c of codonsOf(mrna)) {
    codons.push(c);
    const aa = aminoOf(c);
    if (aa === STOP) return { codons, chain, stopped: true };
    chain.push(aa);
  }
  return { codons, chain, stopped: false };
}

/** "ATGC" → \text{A–T–G–C} */
export const seqTex = (s: string) => `\\text{${[...s].join('–')}}`;
/** "AUGGCU" → \text{AUG–GCU} */
export const codonTex = (s: string) => `\\text{${(s.match(/.{1,3}/g) ?? []).join('–')}}`;

// ------------------------------------------------------------ phép lai
/** Các cặp allele: "AaBb" → ["Aa", "Bb"] */
const pairsOf = (g: string) => g.match(/../g) ?? [];

/** Các loại giao tử khác nhau (tỉ lệ bằng nhau): "AaBb" → AB, Ab, aB, ab */
export const gametes = (g: string): string[] =>
  pairsOf(g).reduce<string[]>((acc, pr) => acc.flatMap((x) => [...new Set(pr)].map((a) => x + a)), ['']);

/** Ghép hai giao tử, viết allele trội trước */
const join = (x: string, y: string) => [...x].map((a, i) => [a, y[i]].sort().join('')).join('');

export interface Cross {
  rows: string[];
  cols: string[];
  /** cells[i][j]: kiểu gene của con từ giao tử rows[i] và cols[j] */
  cells: string[][];
}

export function cross(mother: string, father: string): Cross {
  const rows = gametes(mother);
  const cols = gametes(father);
  return { rows, cols, cells: rows.map((r) => cols.map((c) => join(r, c))) };
}

/** Kiểu hình trội hay lặn của từng cặp allele: "Aabb" → [true, false] */
export const dominant = (g: string) => pairsOf(g).map((pr) => pr[0] === pr[0].toUpperCase());

/** Đếm theo khóa, giữ thứ tự sắp xếp của khóa */
export function tally(keys: string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const k of keys) m.set(k, (m.get(k) ?? 0) + 1);
  return [...m].sort(([a], [b]) => (a < b ? -1 : 1));
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Rút gọn các số của một tỉ lệ: [8, 4, 4] → [2, 1, 1] */
export function reduceRatio(ns: number[]): number[] {
  const d = ns.reduce(gcd);
  return ns.map((n) => n / d);
}

/** Kiểu gene theo số allele trội: 2 → AA, 1 → Aa, 0 → aa */
export const GENOTYPES = ['aa', 'Aa', 'AA'] as const;

export const TRAITS = {
  hoa: { name: 'màu hoa', D: 'hoa tím', r: 'hoa trắng', plant: 'cây' },
  hat: { name: 'màu hạt', D: 'hạt vàng', r: 'hạt xanh', plant: 'cây' },
  vo: { name: 'hình dạng hạt', D: 'hạt trơn', r: 'hạt nhăn', plant: 'cây' },
} as const;
export type TraitId = keyof typeof TRAITS;
export const TRAIT_OPTIONS = [
  { value: 'hoa', label: 'Màu hoa' },
  { value: 'hat', label: 'Màu hạt' },
  { value: 'vo', label: 'Hình dạng hạt' },
] as const;

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ------------------------------------------------------------ bộ nhiễm sắc thể của các loài
export const SPECIES = {
  ruoi: { name: 'ruồi giấm', n2: 8 },
  dau: { name: 'đậu Hà Lan', n2: 14 },
  ngo: { name: 'ngô', n2: 20 },
  lua: { name: 'lúa', n2: 24 },
  nguoi: { name: 'người', n2: 46 },
  ga: { name: 'gà', n2: 78 },
} as const;
export type SpeciesId = keyof typeof SPECIES;
export const SPECIES_OPTIONS = (Object.keys(SPECIES) as SpeciesId[]).map((value) => ({ value, label: cap(SPECIES[value].name) }));
