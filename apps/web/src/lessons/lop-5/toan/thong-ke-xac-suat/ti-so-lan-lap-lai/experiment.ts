export type TrialForm = 'dongxu' | 'bong';

export interface Outcome {
  name: string;
  /** cụm từ trong câu: "xuất hiện mặt sấp" */
  event: string;
  fill: string;
  text: string;
  /** số quả bóng trong hộp (đồng xu: mỗi mặt 1) */
  weight: number;
}

export const OUTCOMES: Record<TrialForm, readonly Outcome[]> = {
  dongxu: [
    { name: 'Mặt sấp', event: 'xuất hiện mặt sấp', fill: '#F9D9A8', text: '#8A4B00', weight: 1 },
    { name: 'Mặt ngửa', event: 'xuất hiện mặt ngửa', fill: '#CFC6F2', text: '#3B2A8C', weight: 1 },
  ],
  bong: [
    { name: 'Bóng đỏ', event: 'lấy được bóng đỏ', fill: '#F08A86', text: '#C2302B', weight: 3 },
    { name: 'Bóng xanh', event: 'lấy được bóng xanh', fill: '#7CC4B8', text: '#08776A', weight: 2 },
    { name: 'Bóng vàng', event: 'lấy được bóng vàng', fill: '#F3CB5B', text: '#8A4B00', weight: 1 },
  ],
};

/** Dãy kết quả ngẫu nhiên lặp lại được theo `seed` (cùng lượt thí nghiệm thì cùng kết quả) */
export function runTrials(form: TrialForm, n: number, seed: number): number[] {
  const list = OUTCOMES[form];
  const total = list.reduce((a, o) => a + o.weight, 0);
  let s = (seed * 2654435761 + (form === 'bong' ? 97 : 11)) >>> 0;
  // mulberry32
  const random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: n }, () => {
    let x = random() * total;
    return Math.max(0, list.findIndex((o) => (x -= o.weight) < 0));
  });
}
