import { type Assembly, type AssemblyAction, assemble, type Numbers, Random } from '@simbook/sim-core';
import { describe, expect, it } from 'vitest';
import { circuit, resistorsInParallel, resistorsInSeries } from './index.js';

type Parts = Record<string, [type: string, parameters?: Numbers]>;
const build = (parts: Parts, wires: string[]): Assembly =>
  assemble(circuit, [
    ...Object.entries(parts).map(([id, [type, parameters]]): AssemblyAction => ({ type: 'add', component: { id, type, parameters } })),
    ...wires.map((w, i): AssemblyAction => {
      const [from, to] = w.split(' ') as [string, string];
      return { type: 'connect', connection: { id: `w${i}`, from, to } };
    }),
  ]);
const solve = (parts: Parts, wires: string[]) => circuit.solve(build(parts, wires));
const N: Parts[string] = ['battery', { U: 12 }];
const R = (value: number): Parts[string] => ['resistor', { R: value }];

describe('mạch quen thuộc', () => {
  it('nối tiếp có khóa, ampe kế, vôn kế: khớp mô hình hai điện trở', () => {
    const wires = ['N.plus K.a', 'K.b A.plus', 'A.minus R1.a', 'R1.b R2.a', 'R2.b N.minus', 'V.plus R2.a', 'V.minus R2.b'];
    const parts = (closed: number): Parts => ({ N, K: ['switch', { closed }], A: ['ammeter'], V: ['voltmeter'], R1: R(10), R2: R(20) });
    const expected = resistorsInSeries.solve({ U: 12, R1: 10, R2: 20 });
    const on = solve(parts(1), wires).components;
    expect(on.A!.I).toBeCloseTo(expected.I!, 6);
    expect(on.V!.U).toBeCloseTo(expected.U2!, 6);
    expect(on.N!.P).toBeCloseTo(expected.P!, 5);
    const off = solve(parts(0), wires).components;
    expect([off.A!.I, off.V!.U, off.R1!.P, off.N!.U]).toEqual([0, 0, 0, 12]);
  });

  it('song song: khớp mô hình hai điện trở', () => {
    const c = solve({ N, R1: R(10), R2: R(20) }, ['N.plus R1.a', 'N.minus R1.b', 'R1.a R2.a', 'R1.b R2.b']).components;
    const e = resistorsInParallel.solve({ U: 12, R1: 10, R2: 20 });
    expect(c.R1!.I).toBeCloseTo(e.I1!, 6);
    expect(c.R2!.I).toBeCloseTo(e.I2!, 6);
    expect(c.N!.I).toBeCloseTo(e.I!, 6);
  });

  it('điện trở trong: U = E·R/(R + r)', () => {
    const c = solve({ N: ['battery', { U: 12, r: 2 }], R1: R(4) }, ['N.plus R1.a', 'N.minus R1.b']).components;
    expect(c.N!.U).toBeCloseTo(8, 6);
  });

  it('hai pin nối tiếp cộng hiệu điện thế; mắc ngược thì trừ', () => {
    const parts: Parts = { N1: ['battery', { U: 9 }], N2: ['battery', { U: 3 }], R1: R(6) };
    expect(solve(parts, ['N1.minus N2.plus', 'N1.plus R1.a', 'N2.minus R1.b']).components.R1!.I).toBeCloseTo(2, 6);
    expect(solve(parts, ['N1.minus N2.minus', 'N1.plus R1.a', 'N2.plus R1.b']).components.R1!.I).toBeCloseTo(1, 6);
  });

  it('cầu Wheatstone không cân bằng, không quy được về nối tiếp hay song song', () => {
    const c = solve(
      { N: ['battery', { U: 10 }], R1: R(1), R2: R(2), R3: R(3), R4: R(4), R5: R(5) },
      ['N.plus R1.a', 'N.plus R2.a', 'R1.b R3.a', 'R2.b R4.a', 'R3.b N.minus', 'R4.b N.minus', 'R5.a R1.b', 'R5.b R2.b'],
    ).components;
    // Giải tay hai phương trình nút: 23x − 3y = 150 và −4x + 19y = 100
    const D = 23 * 19 - 12;
    const x = (150 * 19 + 300) / D;
    const y = (2300 + 600) / D;
    expect(c.R3!.U).toBeCloseTo(x, 6);
    expect(c.R4!.U).toBeCloseTo(y, 6);
    expect(c.R5!.I).toBeCloseTo((x - y) / 5, 6);
  });

  it('đèn đúng định mức sáng bình thường, quá áp thì cảnh báo', () => {
    const lamp = (U: number) => solve({ N: ['battery', { U }], D: ['lamp', { Un: 6, Pn: 3 }] }, ['N.plus D.a', 'N.minus D.b']);
    expect(lamp(6).components.D).toMatchObject({ P: expect.closeTo(3, 5), I: expect.closeTo(0.5, 6) });
    expect(lamp(6).issues).toEqual([]);
    expect(lamp(12).issues).toMatchObject([{ severity: 'warning', components: ['D'] }]);
  });
});

describe('lắp sai hoặc chưa xong vẫn trả lời được', () => {
  it('bàn trống, linh kiện rời', () => {
    expect(solve({}, [])).toEqual({ components: {}, connections: {}, issues: [] });
    expect(solve({ N, R1: R(5), V: ['voltmeter'] }, ['V.plus R1.a']).components).toMatchObject({ R1: { I: 0 }, V: { U: 0 }, N: { U: 12, I: 0 } });
  });

  it.each([
    ['dây', {}, ['N.plus N.minus']],
    ['ampe kế', { A: ['ammeter'] }, ['N.plus A.plus', 'A.minus N.minus']],
    ['khóa đóng', { K: ['switch', { closed: 1 }] }, ['N.plus K.a', 'K.b N.minus']],
  ] as [string, Parts, string[]][])('báo đoản mạch qua %s, kể cả khi có tải song song', (_, extra, wires) => {
    const r = solve({ N, R1: R(10), ...extra }, [...wires, 'N.plus R1.a', 'N.minus R1.b']);
    expect(r.issues[0]).toMatchObject({ severity: 'error', components: ['N'] });
    expect(r.components).toEqual({});
  });

  it('vôn kế mắc nối tiếp làm mạch hở và chỉ hiệu điện thế nguồn', () => {
    const c = solve({ N, V: ['voltmeter'], R1: R(10) }, ['N.plus V.plus', 'V.minus R1.a', 'R1.b N.minus']).components;
    expect(c.V!.U).toBeCloseTo(12, 9);
    expect(c.R1!.I).toBe(0);
  });

  it('nguồn song song: bằng nhau thì được, khác nhau thì báo lỗi', () => {
    const wires = ['N1.plus N2.plus', 'N1.minus N2.minus', 'N1.plus R1.a', 'N1.minus R1.b'];
    const at = (U: number) => solve({ N1: N, N2: ['battery', { U }], R1: R(10) }, wires);
    expect(at(12).components.R1!.I).toBeCloseTo(1.2, 6);
    expect(at(6).issues[0]!.message).toContain('khác nhau');
  });

  it('vòng dây thừa và ampe kế bị nối tắt không làm hỏng phép tính', () => {
    const c = solve({ N, A: ['ammeter'], R1: R(10) }, ['N.plus A.plus', 'A.minus R1.a', 'A.plus R1.a', 'N.plus R1.a', 'R1.b N.minus']).components;
    expect(c.R1!.I).toBeCloseTo(1.2, 6);
  });
});

it('300 mạch ngẫu nhiên: thỏa định luật nút và bảo toàn năng lượng', () => {
  const random = new Random(2026);
  const pick = <T>(a: readonly T[]): T => a[Math.floor(random.next() * a.length)]!;
  let solved = 0;
  for (let k = 0; k < 300; k++) {
    const parts: Parts = { N1: ['battery', { U: 1 + Math.floor(random.next() * 23), r: random.next() }] };
    const count = 3 + Math.floor(random.next() * 8);
    for (let i = 0; i < count; i++) {
      const type = pick(['resistor', 'resistor', 'lamp', 'switch', 'ammeter', 'voltmeter']);
      parts[`X${i}`] = [type, type === 'resistor' ? { R: 1 + Math.floor(random.next() * 99) } : type === 'switch' ? { closed: pick([0, 1]) } : {}];
    }
    const terminals = Object.entries(parts).flatMap(([id, [type]]) => circuit.componentTypes.find((t) => t.id === type)!.terminals.map((t) => `${id}.${t}`));
    const wires = new Set<string>();
    for (let i = 0; i < terminals.length * 1.2; i++) {
      const [a, b] = [pick(terminals), pick(terminals)].sort() as [string, string];
      if (a !== b) wires.add(`${a} ${b}`);
    }
    const assembly = build(parts, [...wires]);
    const r = circuit.solve(assembly);
    if (r.issues.some((i) => i.severity === 'error')) continue;
    solved++;
    const net = new Map<string, number>(terminals.map((t) => [t, 0]));
    const leave = (t: string, i: number) => net.set(t, net.get(t)! + i);
    for (const w of assembly.connections) { leave(w.from, r.connections[w.id]!.I!); leave(w.to, -r.connections[w.id]!.I!); }
    let supplied = 0;
    let used = 0;
    for (const c of assembly.components) {
      const [a, b] = circuit.componentTypes.find((t) => t.id === c.type)!.terminals as [string, string];
      const q = r.components[c.id]!;
      const inside = (c.type === 'battery' ? -1 : 1) * (q.I ?? 0);
      leave(`${c.id}.${a}`, inside);
      leave(`${c.id}.${b}`, -inside);
      if (c.type === 'battery') supplied += q.P!;
      else used += q.P ?? 0;
    }
    for (const i of net.values()) expect(Math.abs(i)).toBeLessThan(1e-6);
    expect(Math.abs(supplied - used)).toBeLessThan(1e-4);
  }
  expect(solved).toBeGreaterThan(50);
});

describe('nhận ra cách mắc', () => {
  const holds = (id: string, assembly: Assembly, ...of: string[]) => circuit.relations!.find((r) => r.id === id)!.holds(assembly, of);
  const parts: Parts = { N, K: ['switch', { closed: 0 }], A: ['ammeter'], V: ['voltmeter'], R1: R(10), R2: R(20), R3: R(30) };
  const series = build(parts, ['N.plus K.a', 'K.b A.plus', 'A.minus R1.a', 'R1.b R2.a', 'R2.b N.minus', 'V.plus R1.a', 'V.minus R1.b']);
  const parallel = build(parts, ['N.plus K.a', 'K.b A.plus', 'A.minus R1.a', 'R1.a R2.b', 'R1.b R2.a', 'R1.b N.minus']);

  it('nối tiếp, kể cả khi khóa còn mở', () => {
    expect(holds('series', series, 'R1', 'R2')).toBe(true);
    expect(holds('series', series, 'N', 'K', 'A', 'R1', 'R2')).toBe(true);
    expect(holds('parallel', series, 'R1', 'R2')).toBe(false);
  });
  it('song song, kể cả khi đảo đầu điện trở', () => {
    expect(holds('parallel', parallel, 'R1', 'R2')).toBe(true);
    expect(holds('series', parallel, 'R1', 'R2')).toBe(false);
    expect(holds('series', parallel, 'N', 'K', 'A')).toBe(true);
    expect(holds('series', parallel, 'A', 'R1')).toBe(false);
  });
  it('vôn kế: đo song song, không tính là nối tiếp', () => {
    expect(holds('parallel', series, 'V', 'R1')).toBe(true);
    expect(holds('parallel', series, 'V', 'R2')).toBe(false);
    expect(holds('series', build(parts, ['N.plus V.plus', 'V.minus R1.a', 'R1.b N.minus']), 'V', 'R1')).toBe(false);
  });
  it('nối tiếp dù ở giữa có một cụm song song', () => {
    const a = build(parts, ['N.plus R1.a', 'R1.b R2.a', 'R1.b R3.a', 'R2.b R3.b', 'R3.b N.minus']);
    expect(holds('series', a, 'R1', 'N')).toBe(true);
    expect(holds('series', a, 'R1', 'R2')).toBe(false);
    expect(holds('parallel', a, 'R2', 'R3')).toBe(true);
  });
  it('chưa kín mạch hoặc bị nối tắt thì không phải nối tiếp hay song song', () => {
    const open = build(parts, ['N.plus R1.a', 'R1.b R2.a']);
    expect(holds('series', open, 'R1', 'R2')).toBe(false);
    const shorted = build(parts, ['N.plus R1.a', 'R1.b R2.a', 'R2.b N.minus', 'R2.a R2.b']);
    expect(holds('series', shorted, 'R1', 'R2')).toBe(false);
    expect(holds('parallel', build(parts, []), 'R1', 'R2')).toBe(false);
  });
});
