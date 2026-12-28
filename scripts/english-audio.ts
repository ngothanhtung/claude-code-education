/**
 * Tạo tệp MP3 cho phần Tiếng Anh bằng Amazon Polly (cần AWS CLI đã đăng nhập, quyền polly:SynthesizeSpeech).
 *   pnpm audio:make    tạo các tệp còn thiếu, đo mốc từng từ của hội thoại và bài đọc (chữ chạy theo giọng đọc, cần ffmpeg), xóa tệp không còn dùng (chỉ tệp trong public/audio/en)
 *   pnpm audio:check   không gọi AWS: đếm ký tự, báo lỗi nếu thiếu hoặc thừa tệp
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { features, warp } from './align.ts';
import type { BookText } from '../apps/web/src/lib/english-work.ts';
import type { Line } from '../apps/web/src/lib/speech.ts';

const web = join(import.meta.dirname, '../apps/web');
const src = join(web, 'src');
const out = join(web, 'public/audio/en');
/** mốc bắt đầu (ms) của từng từ trong mỗi câu hội thoại, đoạn bài đọc */
const timingFile = join(src, 'lib/speech-timing.json');
registerHooks({
  resolve: (id, ctx, next) => next(id.startsWith('@/') ? pathToFileURL(join(src, `${id.slice(2)}.ts`)).href : /^\.\.?\/[\w-]+$/.test(id) ? `${id}.ts` : id, ctx),
});
const { audioFile, castOf, readerOf, turn } = await import(join(src, 'lib/speech.ts'));
const en = await import(join(src, 'lib/english.ts'));
const book = await import(join(src, 'lib/english-work.ts'));

const VOICE: Record<Line['voice'], string> = { nu: 'Amy', nam: 'Brian', nu2: 'Sadie', nam2: 'Arthur' };
/** Giọng Neural để lấy mốc từng từ: Sadie chỉ có Generative nên mượn Emma */
const MARKS: Record<Line['voice'], string> = { ...VOICE, nu2: 'Emma' };
/** Từ mà máy đọc khác phiên âm trong bảng từ (vd. estimate động từ hay danh từ): ép theo IPA */
const IPA: Record<string, string> = {
  estimate: 'ˈestɪmeɪt',
  economic: 'ˌiːkəˈnɒmɪk',
  communal: 'kəˈmjuːnl',
  aluminium: 'ˌæljəˈmɪniəm',
  use: 'juːz',
  permit: 'pəˈmɪt',
};

const lines = new Map<string, Line>();
/** các câu hội thoại và đoạn bài đọc, có chữ chạy theo giọng đọc */
const sung = new Set<string>();
function add(text: string, voice: Line['voice'] = 'nu') {
  const file = audioFile({ text, voice });
  const old = lines.get(file);
  if (old && (old.text !== text || old.voice !== voice)) throw new Error(`Trùng tên tệp: ${old.text} và ${text}`);
  lines.set(file, { text, voice });
}

/** Nguyên văn SGK của một Unit hoặc một bài Review: hội thoại, bài đọc, bài nghe, câu đọc theo */
function addBook(slug: string, raw: string) {
  for (const [key, t] of Object.entries(book.readText(raw)) as [string, BookText][]) {
    const talk: Line[] = book.talkLines(t);
    talk.forEach((line, i) => {
      if (en.wordsOf(t.talk[i][1]).length !== line.text.split(/\s+/).length) throw new Error(`${slug} ${key}: số từ hiện và đọc khác nhau: ${line.text}`);
      sung.add(audioFile(line));
    });
    const read: Line[] = book.readLines(t);
    read.forEach((line, i) => {
      if (en.wordsOf(t.read[i].replace(/^\d\. _{4} /, '')).length !== line.text.split(/\s+/).length) throw new Error(`${slug} ${key}: số từ hiện và đọc khác nhau: ${line.text}`);
      sung.add(audioFile(line));
    });
    for (const l of [...talk, ...read, ...book.scriptLines(t), ...book.sayLines(t)]) add(l.text, l.voice);
  }
}

for (let n = 1; n <= 4; n++) {
  const { TEXT } = await import(join(src, 'lessons/lop-9/tieng-anh', `tieng-anh-ki-${n <= 2 ? 1 : 2}`, `review-${n}`, 'sach.ts'));
  addBook(`review-${n}`, TEXT);
}

// Đề ôn tập: bài nghe
for (const hk of [1, 2]) {
  const { default: exams } = await import(join(src, `exams/lop-9/tieng-anh-hk${hk}.ts`));
  for (const { cau } of exams) for (const q of cau) for (const l of q.nghe ?? []) add(l.text, l.voice);
}

for (let n = 1; n <= 12; n++) {
  const slug = `unit-${n}`;
  const dir = join(src, 'lessons/lop-9/tieng-anh', `tieng-anh-ki-${n <= 6 ? 1 : 2}`, slug);
  // Bài học theo SGK: hội thoại, bài đọc, bài nghe, câu đọc theo; bảng từ, câu mẫu
  const { TEXT } = await import(join(dir, 'sach.ts'));
  addBook(slug, TEXT);
  const { BOOK } = await import(join(dir, 'bai-hoc.ts'));
  const { GLOSSARY } = await import(join(dir, 'bang-tu.ts'));
  for (const w of en.readWords(GLOSSARY)) add(en.glossarySpoken(w.word));
  for (const part of en.bookPeriods(BOOK).flatMap(en.readBook)) {
    for (const t of part.tasks) {
      t.says.forEach((s: { en: string }, i: number) => add(en.spoken(s.en), turn(i)));
      t.words.forEach((w: string, i: number) => add(en.spoken(w), /[.!?]$/.test(w) ? turn(i) : 'nu'));
    }
  }

  // Luyện tập thêm
  const { LECTURE: L } = await import(join(dir, 'luyen-them.ts'));
  const says = (raw: string, voice: (i: number) => Line['voice']) => en.readRows(raw).forEach(([s]: string[], i: number) => add(en.spoken(s), voice(i)));

  const talk: string[][] = en.readRows(L.start.talk);
  const cast = castOf(talk);
  for (const [i, [, s]] of talk.entries()) {
    const line: Line = { text: en.spoken(s), voice: cast[i] };
    if (en.wordsOf(s).length !== line.text.split(/\s+/).length) throw new Error(`Số từ hiện và đọc khác nhau: ${s}`);
    add(line.text, line.voice);
    sung.add(audioFile(line));
  }
  for (const [, , list] of en.readRows(L.sounds.rows)) for (const w of list.split(';')) add(en.spoken(w));
  for (const g of L.grammar) says(g.examples, turn);
  says(L.talk.ask, () => 'nu');
  says(L.talk.reply, () => 'nam');
  add(L.read.text, readerOf(slug).read);
  sung.add(audioFile({ text: L.read.text, voice: readerOf(slug).read }));
  add(L.write.sample, readerOf(slug).sample);

  for (const w of (await import(join(dir, 'tu-vung/notes.ts'))).WORDS) add(w.word);
  for (const part of ['tu-vung', 'ngu-phap']) {
    for (const e of (await import(join(dir, part, 'exercises.ts'))).EXERCISES) add(en.readSteps(e.buoc).last, 'nam');
  }
  for (const e of (await import(join(dir, 'phat-am/exercises.ts'))).EXERCISES) for (const w of en.soundWords(e)) add(w);
}

const chars = (sentence: boolean) => [...lines.values()].filter((l) => isSentence(l.text) === sentence).reduce((s, l) => s + l.text.length, 0);
/** Câu dùng Generative (ngữ điệu tự nhiên); từ đơn dùng Neural (đọc ổn định, nhận được IPA) */
function isSentence(text: string) {
  return /[.!?…”"]$/.test(text) || text.includes('\n');
}

mkdirSync(out, { recursive: true });
const missing = [...lines.keys()].filter((f) => !existsSync(join(out, f)));
const extra = readdirSync(out).filter((f) => f.endsWith('.mp3') && !lines.has(f));
const timing: Record<string, number[]> = existsSync(timingFile) ? JSON.parse(readFileSync(timingFile, 'utf8')) : {};
const untimed = [...sung].filter((f) => missing.includes(f) || timing[f]?.length !== lines.get(f)!.text.split(/\s+/).length);
const staleTiming = Object.keys(timing).filter((f) => !sung.has(f));
console.log(`${lines.size} đoạn: Generative ${chars(true)} ký tự, Neural ${chars(false)} ký tự; thiếu ${missing.length}, thừa ${extra.length}; chưa có mốc từng từ ${untimed.length}`);

if (process.argv.includes('--check')) {
  if (missing.length + extra.length + untimed.length + staleTiming.length) {
    console.error('Tệp âm thanh đã cũ. Chạy: pnpm audio:make');
    process.exit(1);
  }
} else {
  const run = promisify(execFile);
  const env = { ...process.env, AWS_RETRY_MODE: 'adaptive', AWS_MAX_ATTEMPTS: '8' };
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let done = 0;
  const failed: string[] = [];
  const work = async () => {
    for (let f = missing.pop(); f; f = missing.pop()) {
      const { text, voice } = lines.get(f)!;
      const ipa = IPA[text];
      const tmp = join(out, `${f}.tmp`);
      try {
        await run('aws', [
          'polly', 'synthesize-speech', '--language-code', 'en-GB', '--output-format', 'mp3',
          '--voice-id', VOICE[voice], '--engine', isSentence(text) || voice === 'nu2' ? 'generative' : 'neural',
          ...(ipa ? ['--text-type', 'ssml', '--text', `<speak><phoneme alphabet="ipa" ph="${ipa}">${esc(text)}</phoneme></speak>`] : ['--text', text]),
          tmp,
        ], { env });
        renameSync(tmp, join(out, f));
        if (++done % 100 === 0) console.log(`đã tạo ${done}`);
      } catch (e) {
        failed.push(`${text.slice(0, 60)}: ${String((e as { stderr?: string }).stderr ?? e).trim()}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
  console.log(`Đã tạo ${done} tệp`);
  if (failed.length) {
    console.error(`Lỗi ${failed.length} đoạn:\n${failed.join('\n')}`);
    process.exit(1);
  }

  // Polly không trả mốc từng từ cho Generative: đọc lại câu bằng Neural (có mốc) rồi khớp thời gian hai bản
  const tmpDir = mkdtempSync(join(tmpdir(), 'polly-'));
  const time = async () => {
    for (let f = untimed.pop(); f; f = untimed.pop()) {
      const { text, voice } = lines.get(f)!;
      const base = join(tmpDir, f);
      const polly = (file: string, ...more: string[]) =>
        run('aws', ['polly', 'synthesize-speech', '--language-code', 'en-GB', '--voice-id', MARKS[voice], '--engine', 'neural', '--text', text, ...more, file], { env });
      await polly(base, '--output-format', 'mp3');
      await polly(`${base}.json`, '--speech-mark-types', 'word', '--output-format', 'json');
      const marks: { time: number; start: number }[] = readFileSync(`${base}.json`, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
      // mốc của Polly tính vị trí theo byte UTF-8
      const at = [...text.matchAll(/\S+/g)].map((m) => {
        const from = Buffer.byteLength(text.slice(0, m.index));
        const to = from + Buffer.byteLength(m[0]);
        // dấu ba chấm hay gạch ngang đứng riêng không có mốc: sáng cùng lúc với từ sau (hoặc từ cuối)
        const mark = marks.find((k) => k.start >= from && k.start < to) ?? (/[\p{L}\p{N}]/u.test(m[0]) ? undefined : (marks.find((k) => k.start >= from) ?? marks.at(-1)));
        if (!mark) throw new Error(`Không có mốc cho "${m[0]}" trong: ${text}`);
        return mark.time;
      });
      timing[f] = warp(await features(base), await features(join(out, f)), at);
    }
  };
  await Promise.all(Array.from({ length: 4 }, time));
  rmSync(tmpDir, { recursive: true });
  for (const f of staleTiming) delete timing[f];
  writeFileSync(timingFile, `{\n${Object.keys(timing).sort().map((f) => `  "${f}": [${timing[f].join(', ')}]`).join(',\n')}\n}\n`);
  console.log(`Mốc từng từ: ${Object.keys(timing).length} câu, đoạn`);
  for (const f of extra) unlinkSync(join(out, f));
}
