import { describe, expect, it } from 'vitest';
import { type DynamicModel, Random, replay, Simulation, type Snapshot } from './index.js';

type P = { x0: number; rate: number };
type S = { x: number; noise: number };
/** x tăng đều, kèm nhiễu để kiểm tra nguồn ngẫu nhiên */
const model: DynamicModel<P, S> = {
  kind: 'dynamic', id: 'test.linear', version: '1.0.0', title: 'Tăng đều', timeStep: 1 / 120,
  parameters: [
    { id: 'x0', label: 'x0', unit: 'm', min: 0, max: 10, step: 1, default: 0, role: 'initial' },
    { id: 'rate', label: 'v', unit: 'm/s', min: -10, max: 1e308, step: 1, default: 1, role: 'live' },
  ],
  outputs: [{ id: 'x', label: 'x', unit: 'm' }, { id: 'noise', label: 'n', unit: '' }],
  initialize: ({ x0 }) => ({ x: x0, noise: 0 }),
  step: (s, { rate }, dt, { random }) => ({ x: s.x + rate * dt, noise: s.noise + random.normal() }),
  observe: (s) => ({ ...s }),
  isFinished: (s) => s.x >= 100,
  actions: [{
    id: 'push', label: 'Đẩy', parameters: [{ id: 'by', label: 'thêm', unit: 'm', min: 0, max: 5, step: 1, default: 2 }],
    apply: (s, { rate }, { by }) => ({ ...s, x: s.x + by! * Math.sign(rate) }),
  }],
};
const make = (o = {}) => new Simulation(model as DynamicModel, o);
const running = (o = {}) => {
  const sim = make(o);
  sim.start();
  return sim;
};

describe('đồng hồ mô phỏng', () => {
  it('cho cùng kết quả ở 30, 60, 144 FPS và khi FPS thất thường', () => {
    const jitter = new Random(7);
    const results = [() => 1 / 30, () => 1 / 60, () => 1 / 144, () => jitter.next() / 10].map((frame) => {
      const sim = running({ duration: 2 });
      while (sim.status === 'running') sim.advance(frame());
      return { step: sim.step, ...sim.outputs };
    });
    expect(results[0]!.step).toBe(240);
    for (const r of results) expect(r).toEqual(results[0]);
  });

  it('không mất bước vì sai số dấu phẩy động', () => {
    const sim = running();
    for (let i = 0; i < 600; i++) sim.advance(1 / 60);
    expect(sim.step).toBe(1200);
    expect(sim.time).toBe(10);
  });

  it('timeScale đổi nhịp phát, không đổi bước tính', () => {
    const slow = running({ timeScale: 0.5 });
    const fast = running({ timeScale: 2 });
    for (let i = 0; i < 60; i++) { slow.advance(1 / 60); fast.advance(1 / 60); }
    expect([slow.step, fast.step]).toEqual([60, 240]);
  });

  it('cắt khung hình quá dài thay vì tính bù', () => {
    expect(running().advance(3600)).toBe(30);
  });
});

describe('vòng đời', () => {
  it('đi đúng các trạng thái và phát sự kiện', () => {
    const sim = make();
    const seen: string[] = [];
    sim.events.on('status', ({ to }) => seen.push(to));
    sim.start(); sim.pause(); sim.resume(); sim.stop(); sim.reset();
    expect(seen).toEqual(['running', 'paused', 'running', 'stopped', 'idle']);
  });

  it('từ chối thao tác sai trạng thái', () => {
    const sim = make();
    expect(() => sim.pause()).toThrow('Không thể pause khi đang idle');
    expect(() => sim.resume()).toThrow();
    sim.start();
    expect(() => sim.start()).toThrow();
    sim.stop();
    expect(() => sim.setParameters({ rate: 2 })).toThrow('reset');
  });

  it('không tính khi tạm dừng; tự kết thúc theo mô hình', () => {
    const sim = running({ parameters: { rate: 200 } });
    sim.pause();
    expect(sim.advance(0.1)).toBe(0);
    sim.resume();
    sim.runSteps(1e6);
    expect(sim.status).toBe('finished');
    expect(sim.outputs.x).toBeCloseTo(100, 0);
  });

  it('người nghe tạm dừng được đúng bước', () => {
    const sim = running();
    sim.events.on('step', ({ step }) => { if (step === 5) sim.pause(); });
    sim.runSteps(100);
    expect(sim.step).toBe(5);
  });

  it('dừng và báo lỗi khi kết quả không hữu hạn', () => {
    const sim = running({ parameters: { rate: 1e308 }, timeStep: 1e3 });
    expect(() => sim.runSteps(10)).toThrow('không hữu hạn');
    expect(sim.status).toBe('stopped');
  });
});

describe('thông số', () => {
  it('kiểm tra khoảng và tên', () => {
    expect(() => make({ parameters: { x0: 99 } })).toThrow('x0: phải trong khoảng 0 đến 10 m');
    expect(() => make({ parameters: { la: 1 } })).toThrow('la');
    expect(() => make({ parameters: { x0: NaN } })).toThrow('phải là một số');
  });

  it('đổi thông số live khi chạy, chặn điều kiện ban đầu', () => {
    const sim = running();
    sim.runSteps(120);
    sim.setParameters({ rate: 3 });
    sim.runSteps(120);
    expect(sim.outputs.x).toBeCloseTo(4, 9);
    expect(() => sim.setParameters({ x0: 5 })).toThrow('Điều kiện ban đầu');
  });

  it('reset giữ lựa chọn của người dùng nhưng bỏ thay đổi hẹn trước', () => {
    const sim = running({ schedule: [{ at: 0.5, set: { rate: 5 } }] });
    sim.runSteps(120);
    expect(sim.outputs.x).toBeCloseTo(0.5 + 2.5, 9);
    sim.reset();
    expect(sim.parameters.rate).toBe(1);
    sim.setParameters({ x0: 4 });
    expect(sim.outputs.x).toBe(4);
    sim.reset();
    expect(sim.outputs.x).toBe(4);
  });
});

describe('snapshot và phát lại', () => {
  const session = () => {
    const sim = running({ seed: 42, schedule: [{ at: 0.25, set: { rate: 2 } }] });
    sim.runSteps(50);
    sim.setParameters({ rate: 4 });
    sim.runSteps(10);
    return sim;
  };

  it('khôi phục rồi chạy tiếp thì trùng với chạy liền mạch', () => {
    const a = session();
    const saved = JSON.parse(JSON.stringify(a.snapshot())) as Snapshot;
    a.runSteps(200);
    const b = make({ seed: 42 });
    b.restore(saved);
    expect(b.status).toBe('paused');
    b.resume();
    b.runSteps(200);
    expect(b.outputs).toEqual(a.outputs);
    expect(b.record()).toEqual(a.record());
  });

  it('phát lại trùng khớp từng bit, kể cả thay đổi ở bước cuối', () => {
    const sim = session();
    sim.setParameters({ rate: 7 });
    const again = replay(model as DynamicModel, sim.record());
    expect(again.outputs).toEqual(sim.outputs);
    expect(again.parameters).toEqual(sim.parameters);
  });

  it('khác seed thì khác nhiễu', () => {
    const [a, b] = [1, 2].map((seed) => { const s = running({ seed }); s.runSteps(10); return s.outputs.noise; });
    expect(a).not.toBe(b);
  });

  it('từ chối bản ghi của phiên bản mô hình khác', () => {
    const rec = session().record();
    expect(() => replay({ ...model, version: '1.1.0' } as DynamicModel, rec)).toThrow('1.0.0');
  });
});

describe('thao tác khi đang chạy', () => {
  it('có hiệu lực ngay, kể cả lúc tạm dừng, và phát lại trùng khớp cùng các lần đổi thông số', () => {
    const sim = running({ seed: 5 });
    sim.runSteps(60);
    sim.act('push');
    expect(sim.outputs.x).toBeCloseTo(2.5, 9);
    sim.setParameters({ rate: -1 });
    sim.act('push', { by: 1 });
    sim.runSteps(30);
    sim.pause();
    sim.act('push', { by: 0.25 });
    expect(sim.outputs.x).toBeCloseTo(1, 9);
    const recording = JSON.parse(JSON.stringify(sim.record()));
    expect(replay(model as DynamicModel, recording).outputs).toEqual(sim.outputs);
    const other = make({ seed: 5 });
    other.restore(JSON.parse(JSON.stringify(sim.snapshot())));
    expect(other.record()).toEqual(sim.record());
  });
  it('từ chối thao tác lạ, giá trị ngoài khoảng, hoặc khi chưa bắt đầu; trạng thái giữ nguyên', () => {
    expect(() => make().act('push')).toThrow('idle');
    const sim = running();
    expect(() => sim.act('la')).toThrow('không có thao tác');
    expect(() => sim.act('push', { by: 9 })).toThrow('khoảng');
    expect(sim.outputs.x).toBe(0);
    expect(sim.record().changes).toEqual([]);
  });
});
