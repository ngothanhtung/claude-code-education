import { describe, expect, it } from 'vitest';
import { convert, type DirectModel, loadExperiment, ModelRegistry, Random, rk4, satisfies, ValidationError } from './index.js';

describe('đơn vị', () => {
  it.each([
    [72, 'km/giờ', 'm/s', 20], [1, 'kWh', 'J', 3.6e6], [25, '°C', 'K', 298.15], [300, 'K', '°C', 26.85],
    [180, '°', 'rad', Math.PI], [2, 'mm²', 'm²', 2e-6], [500, 'mL', 'L', 0.5],
  ])('%d %s = %s', (v, from, to, expected) => expect(convert(v, from, to)).toBeCloseTo(expected, 9));

  it('từ chối khác thứ nguyên và đơn vị lạ', () => {
    expect(() => convert(1, 'kg', 'm')).toThrow('Không đổi được');
    expect(() => convert(1, 'dặm', 'm')).toThrow('Không có đơn vị');
    expect(() => convert(1, 'toString', 'm')).toThrow('Không có đơn vị');
  });
});

it('phiên bản tương thích như dấu ^', () => {
  expect(satisfies('1.4.0', '1.2.3')).toBe(true);
  expect(satisfies('1.2.2', '1.2.3')).toBe(false);
  expect(satisfies('2.0.0', '1.2.3')).toBe(false);
  expect(satisfies('0.3.0', '0.2.0')).toBe(false);
});

it('Random: đều và chuẩn đúng trung bình, phương sai', () => {
  const r = new Random(3);
  const n = 50_000;
  const u = Array.from({ length: n }, () => r.next());
  const g = Array.from({ length: n }, () => r.normal(2, 3));
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  expect(mean(u)).toBeCloseTo(0.5, 2);
  expect(mean(g)).toBeCloseTo(2, 1);
  expect(Math.sqrt(mean(g.map((x) => (x - 2) ** 2)))).toBeCloseTo(3, 1);
});

it('rk4 hội tụ bậc 4 trên y\' = y', () => {
  const error = (n: number) => {
    let y = [1];
    for (let i = 0; i < n; i++) y = rk4(([v]) => [v!], y, 1 / n);
    return Math.abs(y[0]! - Math.E);
  };
  expect(Math.log2(error(10) / error(20))).toBeCloseTo(4, 0);
});

describe('thí nghiệm từ JSON', () => {
  const ohm: DirectModel<{ U: number; R: number }> = {
    kind: 'direct', id: 'test.ohm', version: '1.0.0', title: 'Ohm',
    parameters: [
      { id: 'U', label: 'U', unit: 'V', min: 0, max: 24, step: 1, default: 12, role: 'live' },
      { id: 'R', label: 'R', unit: 'Ω', min: 1, max: 100, step: 1, default: 10, role: 'live' },
    ],
    outputs: [{ id: 'I', label: 'I', unit: 'A' }],
    solve: ({ U, R }) => ({ I: U / R }),
  };
  const registry = new ModelRegistry().register(ohm);
  const base = { schemaVersion: 1, id: 'ohm', title: 'Ohm', model: { id: 'test.ohm', version: '1.0.0' }, outputs: ['I'] };
  const issuesOf = (json: unknown) => {
    try { loadExperiment(json, registry); } catch (e) {
      if (e instanceof ValidationError) return e.issues.map((i) => i.path);
      throw e;
    }
    return [];
  };

  it('ghép mặc định với số liệu và giải', () => {
    const e = loadExperiment({ ...base, parameters: { U: { value: 6 } } }, registry);
    if (e.kind !== 'direct') throw new Error();
    expect(e.solve()).toEqual({ I: 0.6 });
    expect(e.solve({ R: 2 })).toEqual({ I: 3 });
    expect(() => e.solve({ R: 0 })).toThrow('R');
  });

  it('báo mọi lỗi cùng lúc, đúng chỗ', () => {
    expect(issuesOf({
      ...base, parameters: { U: { value: 99 }, R: { value: 1, unit: 'kg' }, X: { value: 1 } },
      controls: ['Z'], outputs: ['P'], run: { duration: 1 },
    })).toEqual(['parameters.R.unit', 'parameters.X', 'parameters.U', 'controls.0', 'outputs.0', 'run']);
  });

  it('từ chối schemaVersion lạ, khóa thừa và phiên bản mô hình không khớp', () => {
    expect(issuesOf({ ...base, schemaVersion: 2 })).toEqual(['schemaVersion']);
    expect(issuesOf({ ...base, oops: 1 })).toHaveLength(1);
    expect(() => loadExperiment({ ...base, model: { id: 'test.ohm', version: '2.0.0' } }, registry)).toThrow('2.0.0');
  });

  it('không cho đăng ký trùng hoặc dùng đơn vị lạ', () => {
    expect(() => registry.register(ohm)).toThrow('đã được đăng ký');
    expect(() => new ModelRegistry().register({ ...ohm, outputs: [{ id: 'I', label: 'I', unit: 'ampe' }] })).toThrow('ampe');
  });
});
