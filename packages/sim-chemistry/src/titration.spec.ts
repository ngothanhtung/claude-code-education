import { type DynamicModel, ModelRegistry, type Numbers, replay, Simulation } from '@simbook/sim-core';
import { describe, expect, it } from 'vitest';
import { chemistryPlugin, titration } from './index.js';

const model = titration as DynamicModel;
const at = (V: number, p: Numbers = {}, drops = 2) =>
  titration.observe({ V, drops }, { Ca: 0.1, Va: 10, pKa: 4.76, Cb: 0.1, flow: 0, ...p }) as { pH: number; pink: number };
const STRONG = { pKa: -7 };

describe('pH so với nghiệm giải tích', () => {
  it('acid mạnh: pH = −lg C trước, 7 tại, 14 + lg C sau điểm tương đương', () => {
    expect(at(0, STRONG).pH).toBeCloseTo(1, 4);
    expect(at(5, STRONG).pH).toBeCloseTo(-Math.log10(0.5 / 15), 4);
    expect(at(10, STRONG).pH).toBeCloseTo(7, 6);
    expect(at(15, STRONG).pH).toBeCloseTo(14 + Math.log10(0.5 / 25), 4);
  });
  it('acid yếu lúc đầu: nghiệm phương trình bậc hai', () => {
    const Ka = 10 ** -4.76;
    expect(at(0).pH).toBeCloseTo(-Math.log10((-Ka + Math.sqrt(Ka * Ka + 0.4 * Ka)) / 2), 5);
  });
  it('acid yếu ở nửa điểm tương đương: pH ≈ pKa', () => {
    expect(at(5).pH).toBeCloseTo(4.76, 2);
  });
  it('acid yếu tại điểm tương đương: thủy phân của muối', () => {
    expect(at(10).pH).toBeCloseTo(7 + (4.76 + Math.log10(0.05)) / 2, 3);
  });
  it('trung hòa điện tích và pH tăng đều trên toàn khoảng thông số', () => {
    for (const Ca of [0.001, 0.1, 1]) for (const Cb of [0.01, 0.1, 1]) for (const pKa of [-7, 0, 4.76, 10]) for (const Va of [5, 50]) {
      let last = -Infinity;
      for (let V = 0; V <= 50; V += 2.5) {
        const { pH } = at(V, { Ca, Cb, pKa, Va });
        const h = 10 ** -pH;
        const Ka = 10 ** -pKa;
        const [plus, minus] = [(Cb * V) / (Va + V) + h, 1e-14 / h + (((Ca * Va) / (Va + V)) * Ka) / (Ka + h)];
        expect(Math.abs(plus - minus) / plus).toBeLessThan(1e-6);
        expect(pH).toBeGreaterThanOrEqual(last - 1e-9);
        last = pH;
      }
    }
  });
});

describe('thao tác chuẩn độ', () => {
  const start = (p: Numbers = {}, timeStep?: number) => {
    const sim = new Simulation(model, { parameters: p, timeStep });
    sim.start();
    return sim;
  };
  it('phenolphthalein: không màu tới gần điểm tương đương, đổi màu trong một hai giọt', () => {
    const vinegar = { Ca: 0.084 };
    expect(at(8.35, vinegar).pink).toBeLessThan(1);
    expect(at(8.4, vinegar).pink).toBeGreaterThan(10);
    expect(at(8.5, vinegar).pink).toBeGreaterThan(80);
    expect(at(8.5, vinegar, 0).pink).toBe(0);
  });
  it('thể tích chảy ra không phụ thuộc bước thời gian; burette cạn thì dừng', () => {
    for (const timeStep of [1 / 30, 1 / 120, 1 / 1000]) {
      const sim = start({ flow: 1 }, timeStep);
      sim.runSteps(Math.round(4 / timeStep));
      expect(sim.outputs.V).toBeCloseTo(4, 9);
    }
    const empty = start({ flow: 2 });
    empty.runSteps(120 * 40);
    expect(empty.outputs.V).toBe(50);
  });
  it('mở khóa, đóng khóa, thêm từng giọt; phát lại trùng khớp', () => {
    const sim = start();
    sim.act('indicator');
    sim.setParameters({ flow: 1 });
    sim.runSteps(600);
    sim.setParameters({ flow: 0 });
    sim.runSteps(100);
    sim.act('drop');
    expect(sim.outputs).toMatchObject({ V: expect.closeTo(5.05, 9), drops: 2 });
    expect(replay(model, sim.record()).outputs).toEqual(sim.outputs);
  });
  it('đăng ký được vào registry', () => {
    expect(new ModelRegistry().use(chemistryPlugin).get('chemistry.titration', '1.0.0')).toBe(titration);
  });
});
