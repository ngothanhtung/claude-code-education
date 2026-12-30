/**
 * Tiếng Anh 9: dữ liệu bài tập viết bằng chuỗi (API lưu được) và cách đọc chuỗi đó.
 *
 * Bài giải từng bước (`buoc`, bài Từ vựng và Ngữ pháp), mỗi dòng một bước:
 *   dòng đầu: câu của đề; các dòng sau: `lời giải thích || câu sau bước đó`. Bài giải hiện các lời giải thích và câu của bước cuối.
 *   Trong câu: *từ* = mới thêm hoặc vừa đổi; ^từ^ = dấu hiệu; ~từ~ = gạch bỏ; *mới<cũ* = từ cũ đổi thành từ mới; ____ = chỗ trống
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

/** Một từ trong bảng từ vựng: từ, từ loại, phiên âm (Anh-Anh), nghĩa, ví dụ (bảng từ của SGK không có ví dụ) */
export interface Word { word: string; pos: string; ipa: string; mean: string; ex?: string }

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
// Bài giải từng bước
// ------------------------------------------------------------
/** Câu đọc được: bỏ từ bị gạch và các dấu đánh dấu */
const plainSentence = (s: string) =>
  s
    .replace(/[“"(]*~[^~]+~[.,?!;:”")]*/g, '')
    .replace(/\*([^*<]+)(?:<[^*]*)?\*/g, '$1')
    .replace(/\^([^^<]+)(?:<[^^]*)?\^/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

/** Lời giải thích của từng bước và câu hoàn chỉnh ở bước cuối */
export function readSteps(buoc: string): { notes: string[]; last: string } {
  const steps = buoc.trim().split('\n').slice(1).map((l) => l.split('||'));
  return { notes: steps.map(([note]) => note.trim()), last: plainSentence(steps[steps.length - 1][1]) };
}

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

export interface StressWord { word: string; ipa: string; at: number }

const syllables = (w: string) => w.split('-').map((s) => ({ text: s.replace(/^'/, ''), hit: s.startsWith("'") }));

export function readStress(e: SoundExercise): StressWord[] {
  return split(e.tu).map((x) => {
    const [, w, ipa] = /^(\S+) (\/.+\/)$/.exec(x)!;
    const syl = syllables(w);
    return { word: syl.map((s) => s.text).join(''), ipa, at: syl.findIndex((s) => s.hit) };
  });
}

/** Các từ của câu, mỗi từ là dãy âm tiết */
export const readRhythm = (e: SoundExercise) => e.tu.split(' ').map(syllables);

/** Những gì nghe được của bài phát âm: từng từ, hoặc cả câu; bài ngữ điệu thì không, vì giọng máy có thể lên, xuống không đúng */
export const soundWords = (e: SoundExercise): string[] =>
  e.kieu === 'xep' ? readSort(e).words.map((w) => w.word)
    : e.kieu === 'trong-am' ? readStress(e).map((w) => w.word)
      : e.kieu === 'nhip' ? [readRhythm(e).map((w) => w.map((s) => s.text).join('')).join(' ')] : [];

export const readTunes = (e: SoundExercise) =>
  split(e.tu).map((x) => ({ text: x.replace(/ (len|xuong)$/, ''), up: x.endsWith(' len') }));

// ------------------------------------------------------------
// Bài học: bám đúng SGK (unit-N/bai-hoc.ts, components/english/UnitBook)
// ------------------------------------------------------------
/**
 * Ghi mục, số bài, số trang, yêu cầu và quy tắc bằng tiếng Việt, đáp án (đối chiếu sách giáo viên) kèm giải thích.
 * Nguyên văn tiếng Anh của sách (đề, hội thoại, bài đọc, lời bài nghe) ở unit-N/sach.ts, xem lib/english-work.ts.
 * Tiếng Việt trong file này không hiện trên trang, trừ khi mở Answers; yêu cầu tiếng Việt còn dùng để suy ra dạng bài (workOf).
 * Mỗi tiết là một chuỗi, mỗi dòng:
 *   `## tên mục`                 mục của sách (Vocabulary, Pronunciation, tên điểm ngữ pháp…)
 *   `# số | trang | yêu cầu`     một bài của sách; các dòng sau thuộc bài đó
 *   `> lời dẫn`                  trước bài đầu tiên của mục: khung Remember! của sách, nguyên văn tiếng Anh, luôn hiện;
 *                               trong một bài: tóm tắt, gợi ý bằng tiếng Việt, chỉ hiện khi mở Answers (Notes)
 *   `= cấu trúc`                 mẫu câu
 *   `* ý`                        gạch đầu dòng
 *   `+ câu | ghi chú`            câu mẫu có nút nghe; ghi chú bằng tiếng Anh, có thể bỏ
 *   `~ từ; từ`                   các từ (câu ngắn) để nghe và đọc theo
 *   `nhãn | đáp án | giải thích` đáp án
 */
export interface UnitBook {
  /** trang mở đầu Unit trong SGK */
  page: number;
  title: string;
  /** khung THIS UNIT INCLUDES: `mục | nội dung; nội dung` */
  includes: string;
  start: string;
  look1: string;
  look2: string;
  talk: string;
  skills1: string;
  skills2: string;
  back: string;
  /** `tên dự án | trang`; cách làm ghi ở `# project` trong sach.ts */
  project: string;
  /** bảng Now I can, mỗi dòng một câu của sách */
  can: string;
}

/** Bài Review của SGK, hai trang: `language` và `skills` ghi như một tiết của UnitBook */
export interface ReviewBook {
  page: number;
  language: string;
  skills: string;
}

export interface BookTask {
  /** trống: phần dẫn trước bài đầu tiên của mục */
  no: string;
  page: number;
  ask: string;
  notes: string[];
  forms: string[];
  bullets: string[];
  says: { en: string; note: string }[];
  words: string[];
  answers: { label: string; text: string; why: string }[];
  /** lời dẫn viết sau đáp án */
  after: string[];
}

export interface BookPart { name: string; tasks: BookTask[] }

/** Đọc một tiết của UnitBook */
export function readBook(raw: string): BookPart[] {
  const parts: BookPart[] = [];
  let task: BookTask | null = null;
  const open = (no = '', page = 0, ask = '') => {
    if (!parts.length) parts.push({ name: '', tasks: [] });
    task = { no, page, ask, notes: [], forms: [], bullets: [], says: [], words: [], answers: [], after: [] };
    parts[parts.length - 1].tasks.push(task);
    return task;
  };
  for (const line of raw.trim().split('\n')) {
    const [, mark, body] = /^(##|[#>=+~]|\*(?!\*))? ?(.*)$/.exec(line)!;
    if (mark === '##') {
      parts.push({ name: body, tasks: [] });
      task = null;
    } else if (mark === '#') {
      const [no, page, ask] = split(body);
      open(no, Number(page), ask);
    } else {
      const t: BookTask = task ?? open();
      if (mark === '>') (t.answers.length ? t.after : t.notes).push(body);
      else if (mark === '=') t.forms.push(body);
      else if (mark === '*') t.bullets.push(body);
      else if (mark === '~') t.words.push(...body.split(';').map((w) => w.trim()));
      else if (mark === '+') {
        const [en, note = ''] = split(body);
        t.says.push({ en, note });
      } else {
        const [label, text, why = ''] = split(line);
        t.answers.push({ label, text, why });
      }
    }
  }
  return parts;
}

/** Các tiết của một UnitBook, theo thứ tự trong sách */
export const bookPeriods = (b: UnitBook) => [b.start, b.look1, b.look2, b.talk, b.skills1, b.skills2, b.back];

/** Từ trong bảng Glossary để máy đọc: bỏ phần viết đầy đủ trong ngoặc của từ viết tắt */
export const glossarySpoken = (w: string) => spoken(w.replace(/ \(application\)/, ''));

// ------------------------------------------------------------
// Luyện tập thêm: hội thoại, bài đọc, bài viết do SimBook soạn (unit-N/luyen-them.ts, components/english/UnitLecture)
// ------------------------------------------------------------
/** Một điểm ngữ pháp: khi nào dùng, cấu trúc (mỗi dòng một mẫu), ví dụ, lưu ý */
export interface GrammarPoint {
  name: string;
  use: string;
  form: string;
  /** mỗi dòng: `câu tiếng Anh | nghĩa` */
  examples: string;
  note: string;
}

/** Chuỗi nhiều dòng, các cột cách nhau bằng ` | ` (đọc bằng readRows); **tiếng Anh** in đậm */
export interface UnitLecture {
  /** mỗi dòng một mục tiêu, đọc tiếp sau "Học xong Unit này, em:" */
  goals: string;
  /** Getting Started: talk = `người nói | câu | nghĩa`; notice: mỗi dòng một điều cần để ý */
  start: { scene: string; talk: string; notice: string };
  /** A Closer Look 1, từ vựng: `nhóm từ | cách dùng` (bảng từ lấy ở tu-vung/notes.ts) */
  words: string;
  /** A Closer Look 1, phát âm: rows = `âm | cách đọc | ví dụ; ví dụ` */
  sounds: { rows: string; tip: string };
  /** A Closer Look 2 */
  grammar: GrammarPoint[];
  /** Communication, Everyday English: ask, reply = `câu | nghĩa` */
  talk: { title: string; vi: string; ask: string; reply: string; note: string };
  /** Skills 1: bài đọc và gợi ý đọc, nói */
  read: { title: string; text: string; vi: string; how: string };
  /** Skills 2: bài viết mẫu, cũng dùng để luyện nghe */
  write: { task: string; outline: string; sample: string };
}

export const readRows = (raw: string): string[][] => raw.trim().split('\n').map(split);

/** Câu tách thành từng từ (theo khoảng trắng), mỗi từ gồm các mảnh thường, **đậm**, [gạch chân]; số từ khớp với mốc thời gian của câu */
export function wordsOf(s: string): { text: string; bold: boolean; under: boolean }[][] {
  const words: { text: string; bold: boolean; under: boolean }[][] = [[]];
  let bold = false;
  let under = false;
  for (const part of s.split(/(\*\*|[[\]]|\s+)/)) {
    if (part === '**') bold = !bold;
    else if (part === '[' || part === ']') under = part === '[';
    else if (part && !part.trim()) words.push([]);
    else if (part) words[words.length - 1].push({ text: part, bold, under });
  }
  return words.filter((x) => x.length);
}

/** Phần đầu câu có hiện nhưng không đọc: câu gốc trước mũi tên, tên vai `A: `, số và chỗ trống `1. ____ ` */
export const leadOf = (s: string) => /^(?:.*→ |[AB]: |\d\. _{4} )/.exec(s)?.[0] ?? '';

/** Câu để máy đọc: bỏ dấu in đậm, dấu gạch chân, dấu ngoặc, phiên âm, và phần câu gốc trước mũi tên */
export const spoken = (s: string) => s.replace(/^.*→ /, '').replace(/\*\*/g, '').replace(/\/[^/\s]+\//g, '').replace(/[()[\]]/g, '').trim();
