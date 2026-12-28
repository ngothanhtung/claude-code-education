/**
 * Tiếng Anh 9: đọc nguyên văn SGK (unit-N/sach.ts) và biến mỗi bài thành câu hỏi làm, chấm ngay trên trang.
 *
 * `TEXT` ghi theo `# tiết.số bài` (vd. `# look2.1` = A Closer Look 2, bài 1), mỗi dòng của bài:
 *   `! đề bài`                 câu lệnh tiếng Anh của sách
 *   `= tựa đề`                 tựa của bài đọc, bảng
 *   `@ người nói | câu`        hội thoại (chữ chạy theo giọng đọc); `@ đoạn văn` = bài đọc; **từ tô màu**
 *   `& người nói | câu`        lời bài nghe (chỉ hiện khi học sinh mở)
 *   `+ câu`                    câu để nghe và đọc theo; [từ gạch chân]
 *   `[ từ; từ`                 khung từ
 *   `a. định nghĩa`            cột B của bài nối
 *   `* ý`                      câu hỏi thảo luận, gợi ý, ví dụ
 * Các dòng khác là câu hỏi; đáp án lấy từ dòng cùng thứ tự trong bai-hoc.ts:
 *   `câu có ____`              gõ đáp án (đáp án T, F thì chọn; đáp án là cả câu thì ghép câu hoặc viết)
 *   `câu | A; B; C`            chọn, giữ thứ tự của sách; `=B` tự đánh dấu đáp án đúng; ý có dấu `;` thì cách nhau bằng `;;`;
 *                             đáp án `A, C`: đánh dấu mọi ý đúng
 *   `câu | =đáp án`            gõ, tự ghi đáp án
 *   `câu | c`                  nối với định nghĩa c
 * Bài chỉ có tranh thì suy ra câu hỏi từ đáp án; tranh ghi ở unit-N/tranh.ts (đọc bằng readPictures).
 *
 * `WORK` (unit-N/bai-lam.ts) là câu hỏi do SimBook viết cho phần Luyện tập thêm; `# talk`, `# read`, `# listen` hỏi về hội thoại,
 * bài đọc, bài nghe của SimBook, các mục còn lại luyện cùng dạng với bài của sách:
 *   `câu có ____ | sai; sai`   chọn; đáp án đúng lấy từ bai-hoc.ts
 *   `câu | =đúng; sai | vì sao`, `câu | T | vì sao`
 */
import { spoken, type BookTask } from './english';
import { plain } from './plain';
import { castOf, turn, type Line } from './speech';

/** Tranh cắt từ SGK */
export interface Picture { src: string; width: number; height: number; alt: string }

export interface Item {
  /** tick: đánh dấu mọi ý đúng */
  kind: 'pick' | 'tick' | 'type' | 'order' | 'write';
  prompt: string;
  /** đáp án hiện ra khi mở đáp án */
  answer: string;
  /** các cách viết được chấm đúng */
  accept: string[];
  options: string[];
  why: string;
  /** từ hoặc câu có nút nghe */
  say?: string;
  /** tranh của câu hỏi */
  pic?: Picture;
}
export interface Work {
  items: Item[];
  /** bài nối: các ý để kéo vào từng câu (components/english/Match) */
  defs?: { key: string; text: string; pic?: Picture }[];
  /** khung từ để chọn */
  bank?: string[];
  /** câu hỏi ngắn, xếp hai cột */
  sheet?: boolean;
  /** hướng dẫn cách làm trên trang; rỗng khi thao tác đã rõ (gõ vào chỗ trống) */
  how: string;
}

export const PERIOD_KEYS = ['start', 'look1', 'look2', 'talk', 'skills1', 'skills2', 'back'] as const;

const cut = (s: string, by = '|') => s.split(by).map((x) => x.trim());

export function readWork(raw: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  let key = '';
  for (const line of raw.trim().split('\n')) {
    if (line.startsWith('# ')) out[(key = line.slice(2).trim())] = [];
    else out[key].push(line);
  }
  return out;
}

/** Nguyên văn một bài của SGK */
export interface BookText {
  ask: string;
  title: string;
  /** hội thoại, lời kể của từng người: [người nói, câu] */
  talk: string[][];
  read: string[];
  script: string[][];
  says: string[];
  box: string[];
  defs: { key: string; text: string }[];
  notes: string[];
  items: string[];
}

export function readText(raw: string): Record<string, BookText> {
  return Object.fromEntries(Object.entries(readWork(raw)).map(([key, lines]) => {
    const t: BookText = { ask: '', title: '', talk: [], read: [], script: [], says: [], box: [], defs: [], notes: [], items: [] };
    for (const line of lines) {
      const [, mark, body] = /^([!=@&+]|\[(?= )|\*(?!\*))? ?(.*)$/.exec(line)!;
      const def = /^([a-h])\. (.+)$/.exec(line);
      if (def) t.defs.push({ key: def[1], text: def[2] });
      else if (mark === '!') t.ask = body;
      else if (mark === '=') t.title = body;
      else if (mark === '@' && body.includes(' | ')) t.talk.push(cut(body));
      else if (mark === '@') t.read.push(body);
      else if (mark === '&') t.script.push(cut(body));
      else if (mark === '+') t.says.push(body);
      else if (mark === '[' && !line.includes('____')) t.box = cut(body, ';');
      else if (mark === '*') t.notes.push(body);
      else t.items.push(line);
    }
    return [key, t];
  }));
}

/**
 * PICTURES (unit-N/tranh.ts), mỗi dòng: `tiết.số bài | nhãn | rộng x cao | chữ thay tranh`; bài Project có khóa `project`.
 * Nhãn: `1`, `2`… = tranh của câu 1, 2…; `a`, `b`… = tranh a, b… để nối; `-` = tranh minh họa của bài.
 * File ảnh: public/sgk/tieng-anh-9/<bài>/<khóa>-<thứ tự trong khóa>.webp. Tranh của câu hỏi bỏ trống chữ thay tranh thì dùng nghĩa ở bai-hoc.ts.
 */
export type Pictures = Record<string, (Picture & { label: string })[]>;
export function readPictures(slug: string, raw = ''): Pictures {
  const out: Pictures = {};
  for (const line of raw.trim().split('\n').filter(Boolean)) {
    const [key, label, size, alt = ''] = cut(line);
    const list = (out[key] ??= []);
    const [width, height] = size.split('x').map(Number);
    list.push({ label, width, height, alt, src: `/sgk/tieng-anh-9/${slug}/${key}-${list.length + 1}.webp` });
  }
  return out;
}

/** Trang Project của sách: `! câu dẫn`, `1. việc`, `- ý nhỏ`, `| ô; ô` (một hàng của bảng) */
export interface ProjectStep { text: string; points: string[]; rows: string[][] }
export function readProject(raw: string): { lead: string; steps: ProjectStep[] } {
  let lead = '';
  const steps: ProjectStep[] = [];
  for (const line of readWork(raw).project ?? []) {
    const last = steps[steps.length - 1];
    if (line.startsWith('! ')) lead = line.slice(2);
    else if (line.startsWith('- ')) last.points.push(line.slice(2));
    else if (line.startsWith('| ')) last.rows.push(cut(line.slice(2), ';'));
    else steps.push({ text: line.replace(/^\d+\. /, ''), points: [], rows: [] });
  }
  return { lead, steps };
}

/** Các đoạn máy đọc của một bài; hội thoại hoặc bài đọc còn chỗ trống thì không đọc */
const voiced = (rows: string[][]): Line[] => {
  const cast = castOf(rows);
  return rows.map(([, s], i) => ({ text: spoken(s), voice: cast[i] }));
};
export const talkLines = (t: BookText): Line[] => (t.talk.some(([, s]) => s.includes('____')) ? [] : voiced(t.talk));
export const readLines = (t: BookText): Line[] => t.read.map((s) => ({ text: spoken(s.replace(/^\d\. _{4} /, '')), voice: 'nu' }));
export const scriptLines = (t: BookText): Line[] => voiced(t.script);
/** `A: …`, `B: …`: tên vai không đọc */
export const sayLines = (t: BookText): Line[] => t.says.map((s, i) => ({ text: spoken(s.replace(/^[AB]: /, '')), voice: turn(i) }));

/** `9 HOẶC nine`, `one (1)`, `(should) reduce` → các cách viết đúng */
function variants(text: string): string[] {
  return text.split(' HOẶC ').flatMap((v) => {
    const inside = /\(([^)]*)\)/.exec(v)?.[1];
    if (!inside) return [v];
    const list = [v.replace(/[()]/g, ''), v.replace(/\([^)]*\)/, '')];
    return /^\d+$/.test(inside) ? [...list, inside] : list;
  });
}

/** Trộn cố định theo nội dung: tải lại trang vẫn cùng thứ tự */
function shuffle<T>(list: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0;
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const k = Math.floor((h / 2 ** 32) * (i + 1));
    [out[i], out[k]] = [out[k], out[i]];
  }
  return out;
}

const pick = (prompt: string, answer: string, options: string[], why = '', say?: string): Item =>
  ({ kind: 'pick', prompt, answer, accept: [answer], options, why, say });
/** Chữ cái đầu cho sẵn (`w____`): gõ cả từ hoặc chỉ phần còn thiếu đều đúng */
const type = (prompt: string, answer: string, why = ''): Item =>
  ({ kind: 'type', prompt, answer, accept: [...variants(answer), ...(/(^|\s)[a-z]____/i.test(prompt) ? [answer.slice(1)] : [])], options: [], why });

const TF = ['T', 'F'];
/** `B. when` → `when` */
const bare = (s: string) => s.replace(/^[A-Da-d]\. /, '');

/** Các câu tự viết trong WORK; `answers`: đáp án của bài trong SGK, cùng thứ tự */
export function writtenItems(lines: string[], answers: BookTask['answers'] = []): Item[] {
  return lines.map((line, i) => {
    const [prompt, opts = '', why = ''] = cut(line);
    if (TF.includes(opts)) return pick(prompt, opts, TF, why);
    const list = opts ? cut(opts, ';') : [];
    const own = list[0]?.startsWith('=');
    const answer = own ? list[0].slice(1) : bare(answers[i]?.text ?? '');
    const wrong = own ? list.slice(1) : list;
    return wrong.length ? pick(prompt, answer, shuffle([answer, ...wrong], prompt), why) : type(prompt, answer, why);
  });
}

const words = (items: Item[]) => [...new Set(items.map((x) => x.answer))].sort((a, b) => a.localeCompare(b));

/** Câu luyện thêm của SimBook, cùng dạng với một bài của sách */
export function practiceOf(lines: string[], t?: BookTask): Work {
  const items = writtenItems(lines, t?.answers);
  const typed = items.every((x) => x.kind === 'type');
  return { items, how: how(items), bank: typed && /khung|bài \d/.test(t?.ask ?? '') ? words(items) : undefined };
}

/** Câu dài gộp thành nhiều nhất 10 mảnh để ghép */
function chunks(text: string): string[] {
  const words = text.split(' ');
  const size = Math.ceil(words.length / 10);
  return Array.from({ length: Math.ceil(words.length / size) }, (_, i) => words.slice(i * size, (i + 1) * size).join(' '));
}

/** Câu có một cách viết đúng và đủ ngắn để ghép từ các mảnh */
const fixed = (a: string) => !/[–…(]|HOẶC|[.?!] /.test(a);
const isSentence = (s: string) => /[.?!…]$/.test(s) || s.split(' ').length > 9;
const LETTER = /^[a-h]$/;

/** Câu hỏi nguyên văn của sách, đáp án ở bai-hoc.ts */
function bookItems(period: string, t: BookTask, text: BookText): Item[] {
  const ticks = t.answers.some((a) => /^[A-C](, [A-C])+$/.test(a.text));
  return text.items.map((line, i) => {
    const [prompt, opts = ''] = cut(line);
    const a = t.answers[i];
    const why = a?.why ?? '';
    if (opts && LETTER.test(opts)) return pick(prompt, opts, text.defs.map((d) => d.key), why);
    if (opts) {
      const list = cut(opts, opts.includes(';;') ? ';;' : ';');
      if (ticks) return { kind: 'tick', prompt, answer: a.text, accept: [a.text], options: list, why };
      const own = list.find((o) => o.startsWith('='))?.slice(1);
      const names = list.map((o) => o.replace(/^=/, ''));
      if (own && list.length === 1) return type(prompt, own, why);
      const answer = own ?? bare(a?.text ?? '');
      return pick(prompt, names.find((o) => plain(o) === plain(answer)) ?? answer, names, why);
    }
    const answer = a?.text ?? '';
    if (LETTER.test(answer) && text.defs.length) return pick(prompt, answer, text.defs.map((d) => d.key), why);
    if (TF.includes(answer) || ['True', 'False'].includes(answer)) return pick(prompt, answer[0], TF, why);
    const list = answer.includes(', ') && !prompt.includes('____');
    if (isSentence(answer) || list || !answer) {
      const order = /^(look2|back|language)$/.test(period) && Boolean(answer) && !list && fixed(answer) && !/ý em|tình huống/.test(t.ask);
      return order
        ? { kind: 'order', prompt, answer, accept: [answer], options: shuffle(chunks(answer), answer), why }
        : { kind: 'write', prompt, answer, accept: [], options: [], why };
    }
    return type(prompt, answer, why);
  });
}

const how = (items: Item[]) => {
  const has = (k: Item['kind']) => items.some((x) => x.kind === k);
  return has('tick') ? 'Tick all the correct boxes, then press Check.'
    : has('order') ? 'Tap the pieces in order to make a correct sentence.'
    : has('write') ? 'Write your answer, then open Answers to compare.'
      : has('type') ? '' : 'Tap the correct answer.';
};

/** Câu hỏi của một bài trong SGK; null: bài nói, bài đọc theo, trò chơi (không chấm được) */
export function workOf(key: string, t: BookTask, text?: BookText): Work | null {
  const A = t.answers;
  if (text?.items.length) {
    const items = bookItems(key.split('.')[0], t, text);
    const typed = items.every((x) => x.kind === 'type');
    const bank = text.box.length ? text.box : typed && /bài \d/.test(t.ask) ? words(items) : undefined;
    const short = items.every((x) => x.kind === 'pick' && x.prompt.length < 40 && x.options.join('').length < 40);
    return { items, how: how(items), bank, defs: text.defs.length ? text.defs : undefined, sheet: short };
  }
  if (!A.length) return null;
  const all = (test: (a: BookTask['answers'][number]) => boolean) => A.every(test);

  // nghe hai từ gần giống, chọn từ nghe được
  const pair = A.map((a) => /^cặp với \*\*(.+)\*\*$/.exec(a.why)?.[1]);
  if (pair.every(Boolean)) {
    return { how: 'Listen, then choose the word you hear.', items: A.map((a, i) => pick('', bare(a.text), [bare(a.text), pair[i]!].sort(), '', bare(a.text))) };
  }
  // xếp từ theo âm ghi ở phần giải thích
  if (A.length > 2 && all((a) => /^\/[^/]+\/$/.test(a.why))) {
    const cols = [...new Set(A.map((a) => a.why))];
    return { how: 'Listen to each word, then choose its sound.', items: A.map((a) => pick(a.text, a.why, cols, '', a.text)) };
  }
  // xếp vào cột
  if (A.length > 1 && all((a) => !/^(\d|[a-h]$|a\.|Đáp án|Gợi ý)/.test(a.label)) && A.some((a) => /[,;]/.test(a.text)) && !/dạng đúng/.test(t.ask)) {
    const cols = A.map((a) => a.label);
    const items = A.flatMap((a) => {
      const keys = a.text.split(/[,;] /);
      const coded = keys.every((k) => /^[a-h\d]$/.test(k));
      const parts = !coded ? keys : a.why.split(/(?<=[.!?]) |, /);
      const names = parts.length === keys.length ? parts : keys.map((k) => `Item ${k}`);
      return names.map((x) => pick(x, a.label, cols, '', t.words.includes(x) ? x : undefined));
    });
    return { how: 'Choose the correct column for each item.', sheet: items.some((x) => x.prompt.startsWith('Item ')), items: shuffle(items, key + t.ask) };
  }
  // nối
  const halves = A.map((a) => /^\*\*(.+?)\*\*: (.+)$/.exec(a.why) ?? /^(.+?) → (.+)$/.exec(a.why) ?? /^(.+?): (.+)$/.exec(a.why));
  if (all((a) => /^[a-h]$/.test(a.text)) && halves.every(Boolean)) {
    const defs = A.map((a, i) => ({ key: a.text, text: halves[i]![2] })).sort((x, y) => x.key.localeCompare(y.key));
    const own = text?.defs.length ? text.defs : defs;
    return { how: '', defs: own, items: A.map((a, i) => pick(halves[i]![1], a.text, defs.map((d) => d.key))) };
  }
  if (/^look1\.[45]$/.test(key)) return null;

  const no = (a: BookTask['answers'][number]) => (/^(\d+$|Đáp án|Gợi ý)/.test(a.label) ? '' : a.label);
  // câu trọn vẹn hoặc danh sách nhiều ý: có nhiều cách viết đúng nên không chấm từng chữ
  const long = (s: string) => /[.?!…]$/.test(s) || /[,;] /.test(s) || s.split(' ').length > 9;
  if (A.some((a) => long(a.text))) {
    // chỉ ghép được câu có một cách viết đúng
    if (/^(look2|back)\./.test(key) && all((a) => fixed(a.text)) && !/ý em|tình huống/.test(t.ask)) {
      return { how: 'Tap the pieces in order to make a correct sentence.', items: A.map((a) => ({ kind: 'order', prompt: '', answer: a.text, accept: [a.text], options: shuffle(chunks(a.text), a.text), why: a.why })) };
    }
    return { how: 'Write your answer, then open Answers to compare.', items: A.map((a) => ({ kind: 'write', prompt: no(a), answer: a.text, accept: [], options: [], why: '' })) };
  }
  // gõ từ theo nhãn hoặc theo tranh của sách
  return { how: 'Write the correct word or phrase.', bank: text?.box.length ? text.box : undefined, items: A.map((a) => type(no(a), a.text, a.why)) };
}

/** Câu hỏi của một bài kèm tranh của sách; `art`: tranh minh họa, đứng trên bài.
 *  Trang theo sách chỉ có tiếng Anh, nên giải thích tiếng Việt không đi theo câu hỏi mà nằm trong phần Answers */
export function pictured(key: string, t: BookTask, text?: BookText, pictures: Pictures[string] = []): { work: Work | null; art: Picture[] } {
  const made = workOf(key, t, text);
  if (!made) return { work: made, art: pictures };
  const work: Work = { ...made, items: made.items.map((x) => ({ ...x, why: '' })) };
  const of = (label: string, meaning: string): Picture | undefined => {
    const p = pictures.find((x) => x.label === label);
    return p && { ...p, alt: p.alt || meaning };
  };
  const art = pictures.filter((p) => p.label === '-');
  if (art.length === pictures.length) return { work, art };
  const items = work.items.map((x, i): Item => {
    const pic = of(String(i + 1), made.items[i].why || x.prompt);
    return pic ? { ...x, pic } : x;
  });
  const named = items.every((x) => x.pic && !x.prompt);
  return { art, work: { ...work, items, defs: work.defs?.map((d) => ({ ...d, pic: of(d.key, d.text) })), how: named ? 'Look at the pictures and write the words or phrases.' : work.how } };
}
