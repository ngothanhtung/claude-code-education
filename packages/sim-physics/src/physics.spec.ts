import { type DynamicModel, ModelRegistry, type Numbers, Simulation } from '@simbook/sim-core';
import { describe, expect, it } from 'vitest';
import { fallingBody, pendulum, physicsPlugin, resistorsInParallel, resistorsInSeries } from './index.js';

const run = (model: unknown, parameters: Numbers, options = {}) => {
  const sim = new Simulation(model as DynamicModel, { parameters, ...options });
  sim.start();
  return sim;
};

it('mọi mô hình đăng ký được', () => {
  expect(() => new ModelRegistry().use(physicsPlugin)).not.toThrow();
});

describe('vật rơi', () => {
  it('không cản: khớp h = h₀ + v₀t − gt²/2 ở mọi bước và bảo toàn cơ năng', () => {
    const sim = run(fallingBody, { h0: 20, v0: 5, m: 2, g: 9.8 });
    const W0 = sim.outputs.W!;
    sim.events.on('step', () => {
      const { t, h, W } = sim.outputs as { t: number; h: number; W: number };
      expect(h).toBeCloseTo(Math.max(0, 20 + 5 * t - 4.9 * t * t), 9);
      expect(W).toBeCloseTo(W0, 8);
    });
    sim.runSteps(1e5);
    expect(sim.status).toBe('finished');
  });

  it.each([1 / 30, 1 / 120, 1 / 1000])('chạm đất sau √(2h/g) với tốc độ √(2gh), timeStep %d', (timeStep) => {
    const sim = run(fallingBody, { h0: 45, g: 10 }, { timeStep });
    sim.runSteps(1e6);
    expect(sim.outputs.t).toBeCloseTo(3, 9);
    expect(sim.outputs.v).toBeCloseTo(30, 9);
  });

  it('có cản: khớp nghiệm giải tích v = v∞·tanh(gt/v∞)', () => {
    const p = { h0: 100, m: 1, g: 10, k: 0.1 };
    const limit = Math.sqrt((p.m * p.g) / p.k);
    const sim = run(fallingBody, p);
    sim.events.on('step', () => {
      const { t, v } = sim.outputs as { t: number; v: number };
      expect(v).toBeCloseTo(limit * Math.tanh((p.g * t) / limit), 6);
    });
    sim.runSteps(1e5);
    expect(sim.outputs.v).toBeCloseTo(limit, 3);
  });

  it('có cản thì cơ năng chỉ giảm', () => {
    const sim = run(fallingBody, { h0: 50, v0: 10, k: 0.05 });
    let last = sim.outputs.W!;
    sim.events.on('step', () => {
      expect(sim.outputs.W).toBeLessThan(last);
      last = sim.outputs.W!;
    });
    sim.runSteps(1e5);
  });
});

describe('con lắc đơn', () => {
  /** Chu kì đúng theo trung bình cộng–nhân: T = 2π√(L/g) / AGM(1, cos(θ₀/2)) */
  const exactPeriod = (L: number, g: number, degrees: number) => {
    let [a, b] = [1, Math.cos((degrees * Math.PI) / 360)];
    for (let i = 0; i < 20; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
    return (2 * Math.PI * Math.sqrt(L / g)) / a;
  };
  /** Đo từ hai lần liên tiếp đi qua vị trí cân bằng cùng chiều, nội suy tuyến tính */
  const measuredPeriod = (parameters: Numbers) => {
    const sim = run(pendulum, parameters);
    const crossings: number[] = [];
    let last = sim.outputs;
    sim.events.on('step', () => {
      const now = sim.outputs;
      if (last.angle! > 0 && now.angle! <= 0) {
        crossings.push(last.t! + ((now.t! - last.t!) * last.angle!) / (last.angle! - now.angle!));
      }
      last = now;
      if (crossings.length === 2) sim.stop();
    });
    sim.runSteps(1e5);
    return crossings[1]! - crossings[0]!;
  };

  it.each([[1, 10, 5], [2, 9.8, 45], [0.5, 1.6, 90]])('chu kì đúng với L = %d, g = %d, góc %d°', (L, g, angle0) => {
    expect(measuredPeriod({ L, g, angle0 })).toBeCloseTo(exactPeriod(L, g, angle0), 5);
  });

  it('không cản: năng lượng không trôi quá 1e-6 sau 60 giây', () => {
    const sim = run(pendulum, { L: 1, g: 10, angle0: 90 });
    const energy = () => sim.outputs.v! ** 2 / 2 + 10 * sim.outputs.h!;
    const E0 = energy();
    sim.runSteps(60 * 240);
    expect(Math.abs(energy() / E0 - 1)).toBeLessThan(1e-6);
  });
});

describe('hai điện trở', () => {
  it('thỏa định luật Ohm, tổng hiệu điện thế và tổng cường độ', () => {
    for (const p of [{ U: 12, R1: 10, R2: 20 }, { U: 5, R1: 1, R2: 100 }]) {
      const s = resistorsInSeries.solve(p) as Record<string, number>;
      const q = resistorsInParallel.solve(p) as Record<string, number>;
      expect(s.U1! + s.U2!).toBeCloseTo(p.U, 12);
      expect(q.I1! + q.I2!).toBeCloseTo(q.I!, 12);
      for (const r of [s, q]) {
        expect(r.I1! * p.R1).toBeCloseTo(r.U1!, 12);
        expect(r.I2! * p.R2).toBeCloseTo(r.U2!, 12);
        expect(r.P).toBeCloseTo(r.I1! ** 2 * p.R1 + r.I2! ** 2 * p.R2, 12);
      }
    }
    expect(resistorsInParallel.solve({ U: 12, R1: 10, R2: 10 })).toMatchObject({ R: 5, I: 2.4 });
  });
});
