import { type DynamicModel, rk4 } from '@simbook/sim-core';

export type FallingBodyParameters = { h0: number; v0: number; m: number; g: number; k: number };
/** y: độ cao (m); v: vận tốc, dương là đi lên (m/s) */
export type FallingBodyState = { t: number; y: number; v: number };

const move = (y: number, v: number, { m, g, k }: FallingBodyParameters, dt: number) =>
  rk4(([, u]) => [u!, -g - (k / m) * u! * Math.abs(u!)], [y, v], dt) as [number, number];

/**
 * Vật rơi hoặc ném thẳng đứng, lực cản F = k·v². Phạm vi: g không đổi, vật là chất điểm, không có gió, lực đẩy
 * Archimedes. Dừng khi chạm đất; thời điểm chạm được tìm trong lòng bước thời gian nên không phụ thuộc timeStep.
 */
export const fallingBody: DynamicModel<FallingBodyParameters, FallingBodyState> = {
  kind: 'dynamic',
  id: 'physics.falling-body',
  version: '1.0.0',
  title: 'Vật rơi',
  timeStep: 1 / 120,
  parameters: [
    { id: 'h0', label: 'Độ cao ban đầu', unit: 'm', min: 1, max: 100, step: 1, default: 20, role: 'initial' },
    { id: 'v0', label: 'Vận tốc ban đầu (dương: ném lên)', unit: 'm/s', min: -20, max: 20, step: 1, default: 0, role: 'initial' },
    { id: 'm', label: 'Khối lượng', unit: 'kg', min: 0.01, max: 100, step: 0.01, default: 1, role: 'initial' },
    { id: 'g', label: 'Gia tốc rơi tự do', unit: 'm/s²', min: 1, max: 25, step: 0.1, default: 10, role: 'live' },
    { id: 'k', label: 'Hệ số cản', unit: 'kg/m', min: 0, max: 1, step: 0.01, default: 0, role: 'live' },
  ],
  outputs: [
    { id: 't', label: 'Thời gian', unit: 's' },
    { id: 'h', label: 'Độ cao', unit: 'm' },
    { id: 'v', label: 'Tốc độ', unit: 'm/s' },
    { id: 'Wt', label: 'Thế năng', unit: 'J' },
    { id: 'Wd', label: 'Động năng', unit: 'J' },
    { id: 'W', label: 'Cơ năng', unit: 'J' },
  ],
  initialize: ({ h0, v0 }) => ({ t: 0, y: h0, v: v0 }),
  step(s, p, dt) {
    const [y, v] = move(s.y, s.v, p, dt);
    if (y > 0) return { t: s.t + dt, y, v };
    let before = 0;
    let after = dt;
    for (let i = 0; i < 50; i++) {
      const middle = (before + after) / 2;
      if (move(s.y, s.v, p, middle)[0] > 0) before = middle;
      else after = middle;
    }
    return { t: s.t + after, y: 0, v: move(s.y, s.v, p, after)[1] };
  },
  observe({ t, y, v }, { m, g }) {
    const Wt = m * g * y;
    const Wd = (m * v * v) / 2;
    return { t, h: y, v: Math.abs(v), Wt, Wd, W: Wt + Wd };
  },
  isFinished: ({ y }) => y <= 0,
};
