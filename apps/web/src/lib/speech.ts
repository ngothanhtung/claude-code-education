/**
 * Giọng đọc phần Tiếng Anh: tệp MP3 tạo sẵn bằng Amazon Polly (scripts/english-audio.ts, `pnpm audio:make`),
 * đặt ở public/audio/en. Tên tệp suy ra từ giọng và nội dung, nên sửa câu nào thì phải tạo lại câu đó.
 */
/** Hai giọng nữ, hai giọng nam; `nu2`, `nam2` chỉ dùng khi một hội thoại có nhiều người cùng giới (xem `castOf`) */
export type Voice = 'nu' | 'nam' | 'nu2' | 'nam2';
export interface Line { text: string; voice: Voice }

/** Người nói là nam trong các hội thoại, theo tên đứng đầu; những người còn lại dùng giọng nữ */
const MEN = [
  'Nam', 'Phong', 'An', 'Bình', 'Khang', 'Quân', 'Đức', 'Huy', 'Sơn', 'Tú', 'Dũng', 'Kiên',
  // SGK
  'Mr', 'Tom', 'Nick', 'Ben', 'Mike', 'Mark', 'Jack', 'Minh', 'Duong', 'Hoang', 'Binh', 'Thanh', 'Haruto', 'Sanjay', 'Asim',
  'Dad', 'Son', 'Brother', 'Grandpa', 'Customer', 'Employee', 'Guard', 'Guide', 'President', 'Stranger', 'Student', 'Local',
];
const isMan = (who: string) => MEN.includes(who.split(/[ ’,]/)[0]);

/**
 * Giọng của từng lượt lời trong một hội thoại ([người nói, câu]): hai người cùng giới có hai giọng khác nhau.
 * Từ người thứ ba cùng giới thì dùng lại giọng nào ít đứng cạnh người đó nhất.
 */
export function castOf(talk: string[][]): Voice[] {
  const cast = new Map<string, Voice>();
  for (const [who] of talk) {
    if (cast.has(who)) continue;
    const pair: Voice[] = isMan(who) ? ['nam', 'nam2'] : ['nu', 'nu2'];
    const used = [...cast.values()];
    const near = (v: Voice) => talk.filter(([a], i) => i > 0 && [[a, talk[i - 1][0]], [talk[i - 1][0], a]].some(([x, y]) => x === who && y !== who && cast.get(y) === v)).length;
    cast.set(who, pair.find((v) => !used.includes(v)) ?? (near(pair[1]) < near(pair[0]) ? pair[1] : pair[0]));
  }
  return talk.map(([who]) => cast.get(who)!);
}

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
