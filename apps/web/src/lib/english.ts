/**
 * Tiếng Anh 9: dữ liệu bài tập viết bằng chuỗi (API lưu được) và cách đọc chuỗi đó thành hình minh họa.
 *
 * Câu biến đổi từng bước (`buoc`, bài Từ vựng và Ngữ pháp), mỗi dòng một bước:
 *   dòng đầu: câu của đề; các dòng sau: `lời giải thích || câu sau bước đó`
 *   *từ* đỏ = mới thêm hoặc vừa đổi; ^từ^ xanh = dấu hiệu; ~từ~ gạch bỏ; *mới<cũ* = từ cũ biến thành từ mới; ____ = chỗ trống
 *   Từ giống nhau ở hai bước liền kề là cùng một thẻ chữ, tự chạy tới chỗ mới.
 * Phát âm (`tu`): xem SoundExercise.
 * Trong lời văn: **tiếng Anh** in đậm (trong bài giải thì bị che tới khi hiện đáp án), [a] gạch chân.
 */
export type SentenceExercise = {
  /** tên dạng bài, hiện trên đề */
  dang: string;
  de: string;
  buoc: string;
  /** các lựa chọn, ngăn bằng ` | `, đáp án đúng viết đầu tiên */
  dap: string;
  /** vì sao đúng, vì sao các lựa chọn kia sai */
  vi: string;
};

/**
 * kieu 'xep':       tu = `h[a]ndicraft /ˈhændikrɑːft/ 1 | …` (từ, phiên âm, cột), cot = `/æ/ | /ɑː/`; từ đầu tiên là từ khác các từ còn lại
 * kieu 'trong-am':  tu = `e-co-'nom-ic /…/ | …` (âm tiết cách bằng -, ' trước âm tiết nhấn); từ đầu tiên có trọng âm khác
 * kieu 'nhip':      tu = `The 'po-lar 'bears are in 'dan-ger.`; các lựa chọn ở dap
 * kieu 'ngu-dieu':  tu = `You are a mechanic? len | You are a mechanic. xuong`; các lựa chọn ở dap
 */
export type SoundExercise = {
  kieu: 'xep' | 'trong-am' | 'nhip' | 'ngu-dieu';
  de: string;
  tu: string;
  cot: string;
  dap: string;
  vi: string;
};

/** Một từ trong bảng từ vựng: từ, từ loại, phiên âm (Anh-Anh), nghĩa, ví dụ */
export interface Word { word: string; pos: string; ipa: string; mean: string; ex: string }

const split = (s: string) => s.split('|').map((x) => x.trim());

export const readWords = (raw: string): Word[] =>
  raw.trim().split('\n').map((l) => {
    const [word, pos, ipa, mean, ex] = split(l);
    return { word, pos, ipa, mean, ex };
  });

// ------------------------------------------------------------
// Lựa chọn: đáp án đúng viết đầu, xáo theo chính nội dung nên lần nào mở cũng như nhau
// ------------------------------------------------------------
export interface Option { text: string; ok: boolean }

export function optionsOf(list: readonly string[], key: string): Option[] {
  let h = 2166136261;
  for (const c of key + list.join('|')) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0;
  const next = (n: number) => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return Math.floor((h / 2 ** 32) * n);
  };
  const out = list.map((text, i) => ({ text, ok: i === 0 }));
  for (let i = out.length - 1; i > 0; i--) {
    const j = next(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const sentenceOptions = (e: SentenceExercise) => optionsOf(split(e.dap), e.de);
export const soundOptions = (e: SoundExercise) =>
  optionsOf(e.kieu === 'xep' ? readSort(e).words.map((w) => w.mark) : e.kieu === 'trong-am' ? readStress(e).map((w) => w.word) : split(e.dap), e.tu);

// ------------------------------------------------------------
// Câu biến đổi từng bước
// ------------------------------------------------------------
export type TileTone = 'plain' | 'new' | 'clue' | 'drop';
export interface Tile { text: string; tone: TileTone; from?: string }
export interface Stage {
  note: string;
  tiles: Tile[];
  /** với mỗi thẻ: thứ tự của thẻ tương ứng ở bước trước, -1 nếu mới */
  prev: number[];
}

const TOKEN = /([“"(]*)(?:\*([^*]+)\*|\^([^^]+)\^|~([^~]+)~)([.,?!;:”")]*)|(\S+)/g;

function readTiles(line: string): Tile[] {
  return [...line.matchAll(TOKEN)].map(([, pre, fresh, clue, drop, post, plain]) => {
    if (plain !== undefined) return { text: plain, tone: 'plain' };
    const tone: TileTone = fresh !== undefined ? 'new' : clue !== undefined ? 'clue' : 'drop';
    const [text, from] = (fresh ?? clue ?? drop).split('<');
    return { text: pre + text + post, tone, ...(from ? { from } : {}) };
  });
}

const norm = (s: string) => s.toLowerCase().replace(/[.,?!;:“”"()]/g, '');

/** Ghép thẻ của hai bước: dãy chung dài nhất giữ nguyên thứ tự trước, từ còn lại trùng chữ thì coi là đổi chỗ */
function match(a: Tile[], b: Tile[]): number[] {
  const same = (i: number, j: number) => norm(a[i].text) === norm(b[j].from ?? b[j].text);
  const L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) L[i][j] = same(i, j) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  }
  const out = b.map(() => -1);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (same(i, j)) out[j++] = i++;
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  const used = new Set(out);
  b.forEach((_, j) => {
    if (out[j] >= 0) return;
    const i = a.findIndex((_x, k) => !used.has(k) && same(k, j));
    if (i >= 0) {
      out[j] = i;
      used.add(i);
    }
  });
  return out;
}

export function readStages(buoc: string): Stage[] {
  const stages: Stage[] = [];
  for (const line of buoc.trim().split('\n')) {
    const cut = line.indexOf('||');
    const tiles = readTiles(cut < 0 ? line : line.slice(cut + 2));
    const last = stages[stages.length - 1];
    stages.push({ note: cut < 0 ? '' : line.slice(0, cut).trim(), tiles, prev: last ? match(last.tiles, tiles) : tiles.map(() => -1) });
  }
  return stages;
}

/** Câu của một bước, bỏ các từ bị gạch */
export const sentenceOf = (s: Stage) => s.tiles.filter((t) => t.tone !== 'drop').map((t) => t.text).join(' ');

// ------------------------------------------------------------
// Phát âm
// ------------------------------------------------------------
export interface SortWord { mark: string; word: string; ipa: string; col: number }

export function readSort(e: SoundExercise): { cols: string[]; words: SortWord[] } {
  const words = split(e.tu).map((x) => {
    const [, mark, ipa, col] = /^(.+?) (\/.+\/) (\d)$/.exec(x)!;
    return { mark, word: mark.replace(/[[\]]/g, ''), ipa, col: Number(col) - 1 };
  });
  return { cols: split(e.cot), words };
}

export interface StressWord { word: string; syl: string[]; ipa: string; at: number }

const syllables = (w: string) => w.split('-').map((s) => ({ text: s.replace(/^'/, ''), hit: s.startsWith("'") }));

export function readStress(e: SoundExercise): StressWord[] {
  return split(e.tu).map((x) => {
    const [, w, ipa] = /^(\S+) (\/.+\/)$/.exec(x)!;
    const syl = syllables(w);
    return { word: syl.map((s) => s.text).join(''), syl: syl.map((s) => s.text), ipa, at: syl.findIndex((s) => s.hit) };
  });
}

/** Các từ của câu, mỗi từ là dãy âm tiết */
export const readRhythm = (e: SoundExercise) => e.tu.split(' ').map(syllables);

export const readTunes = (e: SoundExercise) =>
  split(e.tu).map((x) => ({ text: x.replace(/ (len|xuong)$/, ''), up: x.endsWith(' len') }));
