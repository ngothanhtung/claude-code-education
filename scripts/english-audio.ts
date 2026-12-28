/**
 * Tạo tệp MP3 cho phần Tiếng Anh bằng Amazon Polly (cần AWS CLI đã đăng nhập, quyền polly:SynthesizeSpeech).
 *   pnpm audio:make    tạo các tệp còn thiếu, xóa tệp không còn dùng (chỉ tệp trong public/audio/en)
 *   pnpm audio:check   không gọi AWS: đếm ký tự, báo lỗi nếu thiếu hoặc thừa tệp
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, renameSync, unlinkSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import type { Line } from '../apps/web/src/lib/speech.ts';

const web = join(import.meta.dirname, '../apps/web');
const src = join(web, 'src');
const out = join(web, 'public/audio/en');
registerHooks({
  resolve: (id, ctx, next) => next(id.startsWith('@/') ? pathToFileURL(join(src, `${id.slice(2)}.ts`)).href : id, ctx),
});
const { audioFile, readerOf, turn, voiceOf } = await import(join(src, 'lib/speech.ts'));
const en = await import(join(src, 'lib/english.ts'));

const VOICE = { nu: 'Amy', nam: 'Brian' } as const;
/** Từ mà máy đọc khác phiên âm trong bảng từ (vd. estimate động từ hay danh từ): ép theo IPA */
const IPA: Record<string, string> = {};

const lines = new Map<string, Line>();
function add(text: string, voice: Line['voice'] = 'nu') {
  const file = audioFile({ text, voice });
  const old = lines.get(file);
  if (old && (old.text !== text || old.voice !== voice)) throw new Error(`Trùng tên tệp: ${old.text} và ${text}`);
  lines.set(file, { text, voice });
}

for (let n = 1; n <= 12; n++) {
  const slug = `unit-${n}`;
  const dir = join(src, 'lessons/lop-9/tieng-anh', `tieng-anh-ki-${n <= 6 ? 1 : 2}`, slug);
  const { LECTURE: L } = await import(join(dir, 'bai-hoc.ts'));
  const says = (raw: string, voice: (i: number) => Line['voice']) => en.readRows(raw).forEach(([s]: string[], i: number) => add(en.spoken(s), voice(i)));

  for (const [who, s] of en.readRows(L.start.talk)) add(en.spoken(s), voiceOf(who));
  for (const [, , list] of en.readRows(L.sounds.rows)) for (const w of list.split(';')) add(en.spoken(w));
  for (const g of L.grammar) says(g.examples, turn);
  says(L.talk.ask, () => 'nu');
  says(L.talk.reply, () => 'nam');
  add(L.read.text, readerOf(slug).read);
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
  return /[.!?”"]$/.test(text) || text.includes('\n');
}

mkdirSync(out, { recursive: true });
const missing = [...lines.keys()].filter((f) => !existsSync(join(out, f)));
const extra = readdirSync(out).filter((f) => f.endsWith('.mp3') && !lines.has(f));
console.log(`${lines.size} đoạn: Generative ${chars(true)} ký tự, Neural ${chars(false)} ký tự; thiếu ${missing.length}, thừa ${extra.length}`);

if (process.argv.includes('--check')) {
  if (missing.length + extra.length) {
    console.error('Tệp âm thanh đã cũ. Chạy: pnpm audio:make');
    process.exit(1);
  }
} else {
  const run = promisify(execFile);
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
          '--voice-id', VOICE[voice], '--engine', isSentence(text) ? 'generative' : 'neural',
          ...(ipa ? ['--text-type', 'ssml', '--text', `<speak><phoneme alphabet="ipa" ph="${ipa}">${esc(text)}</phoneme></speak>`] : ['--text', text]),
          tmp,
        ], { env: { ...process.env, AWS_RETRY_MODE: 'adaptive', AWS_MAX_ATTEMPTS: '8' } });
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
  for (const f of extra) unlinkSync(join(out, f));
}
