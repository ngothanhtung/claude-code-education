import { type DynamicModel, rk4 } from '@simbook/sim-core';

export type PendulumParameters = { L: number; angle0: number; g: number; b: number };
export type PendulumState = { t: number; theta: number; omega: number };

/**
 * Con lắc đơn, giải đúng phương trình phi tuyến θ'' = −(g/L)·sin θ − b·θ' (không dùng gần đúng góc nhỏ).
 * Phạm vi: dây không dãn, không khối lượng; thả không vận tốc đầu; độ cao tính từ vị trí thấp nhất.
 */
export const pendulum: DynamicModel<PendulumParameters, PendulumState> = {
  kind: 'dynamic',
  id: 'physics.pendulum',
  version: '1.0.0',
  title: 'Con lắc đơn',
  timeStep: 1 / 240,
  parameters: [
    { id: 'L', label: 'Chiều dài dây', unit: 'm', min: 0.1, max: 5, step: 0.1, default: 1, role: 'live' },
    { id: 'angle0', label: 'Góc thả', unit: '°', min: 1, max: 90, step: 1, default: 10, role: 'initial' },
    { id: 'g', label: 'Gia tốc rơi tự do', unit: 'm/s²', min: 1, max: 25, step: 0.1, default: 10, role: 'live' },
    { id: 'b', label: 'Hệ số tắt dần', unit: '1/s', min: 0, max: 2, step: 0.05, default: 0, role: 'live' },
  ],
  outputs: [
    { id: 't', label: 'Thời gian', unit: 's' },
    { id: 'angle', label: 'Góc lệch', unit: '°' },
    { id: 'v', label: 'Tốc độ quả nặng', unit: 'm/s' },
    { id: 'h', label: 'Độ cao quả nặng', unit: 'm' },
  ],
  initialize: ({ angle0 }) => ({ t: 0, theta: (angle0 * Math.PI) / 180, omega: 0 }),
  step({ t, theta, omega }, { L, g, b }, dt) {
    const next = rk4(([a, w]) => [w!, -(g / L) * Math.sin(a!) - b * w!], [theta, omega], dt);
    return { t: t + dt, theta: next[0]!, omega: next[1]! };
  },
  observe: ({ t, theta, omega }, { L }) => ({
    t, angle: (theta * 180) / Math.PI, v: Math.abs(L * omega), h: L * (1 - Math.cos(theta)),
  }),
};
