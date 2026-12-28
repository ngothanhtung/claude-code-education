/**
 * Giọng đọc phần Tiếng Anh: tệp MP3 tạo sẵn bằng Amazon Polly (scripts/english-audio.ts, `pnpm audio:make`),
 * đặt ở public/audio/en. Tên tệp suy ra từ giọng và nội dung, nên sửa câu nào thì phải tạo lại câu đó.
 */
export type Voice = 'nu' | 'nam';
export interface Line { text: string; voice: Voice }

/** Nhân vật nam trong các hội thoại; các nhân vật còn lại dùng giọng nữ (mỗi hội thoại có một nam, một nữ) */
const MEN = ['Nam', 'Phong', 'An', 'Bình', 'Khang', 'Quân', 'Đức', 'Huy', 'Sơn', 'Tú', 'Dũng', 'Kiên'];
export const voiceOf = (who: string): Voice => (MEN.includes(who) ? 'nam' : 'nu');

/** Các câu ví dụ đọc luân phiên nữ, nam */
export const turn = (i: number): Voice => (i % 2 ? 'nam' : 'nu');

/** Bài đọc và bài mẫu của một Unit dùng hai giọng khác nhau, đổi vai theo Unit */
export const readerOf = (slug: string): { read: Voice; sample: Voice } =>
  Number(slug.replace('unit-', '')) % 2 ? { read: 'nam', sample: 'nu' } : { read: 'nu', sample: 'nam' };

export function audioFile({ text, voice }: Line): string {
  // hai mã 32 bit ghép lại; script tạo tệp cũng dùng hàm này
  let a = 2166136261;
  let b = 5381;
  for (const c of text) {
    const n = c.codePointAt(0)!;
    a = Math.imul(a ^ n, 16777619) >>> 0;
    b = (Math.imul(b, 33) + n) >>> 0;
  }
  return `${voice}-${a.toString(36)}${b.toString(36)}.mp3`;
}
export const audioUrl = (l: Line) => `/audio/en/${audioFile(l)}`;
