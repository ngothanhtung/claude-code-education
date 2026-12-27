/** Dãy số liệu thô dựng từ bảng tần số: giá trị thứ i xuất hiện m[i] lần, xáo trộn giống nhau ở mọi lần mở bài */
export function shuffled(m: readonly number[]): number[] {
  const list = m.flatMap((count, i) => Array.from({ length: count }, () => i));
  // bộ sinh số giả ngẫu nhiên đồng dư, hạt giống cố định
  let seed = 2026;
  for (let i = list.length - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export const total = (m: readonly number[]) => m.reduce((a, b) => a + b, 0);

/** Đổi một phần tử của mảng số liệu */
export const setAt = (m: readonly number[], i: number, x: number) => m.map((v, j) => (j === i ? x : v));
