import { describe, expect, it } from 'vitest';
import { assemble, assemblyBench, type AssemblyModel, checkStep, loadAssemblyExperiment, ModelRegistry, stepSchema } from './index.js';

/** Mô hình giả: đo được cỡ của khối; "touching" là có dây nối trực tiếp */
const model: AssemblyModel = {
  kind: 'assembly', id: 'test.blocks', version: '1.0.0', title: 'Khối',
  componentTypes: [{
    id: 'block', symbol: 'B', label: 'Khối', terminals: ['a', 'b'], outputs: [{ id: 'V', label: 'Thể tích', unit: 'm³' }],
    parameters: [{ id: 'size', label: 'Cỡ', unit: 'm', min: 1, max: 9, step: 1, default: 2 }],
  }],
  connectionOutputs: [],
  relations: [{
    id: 'touching', label: 'Chạm nhau',
    holds: (a, [x, y]) => a.connections.some((c) => c.from.startsWith(`${x}.`) && c.to.startsWith(`${y}.`)),
  }],
  solve: (a) => ({ components: Object.fromEntries(a.components.map((c) => [c.id, { V: c.parameters.size! ** 3 }])), connections: {}, issues: [] }),
};
const apart = assemble(model, ['B1', 'B2'].map((id) => ({ type: 'add', component: { id, type: 'block' } }) as const));
const joined = assemble(model, [{ type: 'connect', connection: { id: 'w1', from: 'B1.a', to: 'B2.a' } }], apart);
const check = (step: unknown, assembly = apart, answer?: number) => checkStep(stepSchema.parse(step), assemblyBench(model, assembly, model.solve(assembly)), answer);
const base = { title: 't', text: 't' };
const touching = { label: 'chạm', relation: 'touching', of: ['B1', 'B2'] };

describe('chấm một bước', () => {
  it('quan hệ, thông số và số đo; báo riêng từng điều kiện', () => {
    const step = { ...base, goals: [touching, { label: 'cỡ 2', parameters: { 'B1.size': 2 } }, { label: 'V', read: 'B1.V', min: 9 }] };
    expect(check(step, joined)).toEqual({ passed: false, goals: [{ label: 'chạm', met: true }, { label: 'cỡ 2', met: true }, { label: 'V', met: false }] });
    expect(check({ ...base, goals: [touching] }, joined).passed).toBe(true);
  });

  it('linh kiện đã bị bỏ thì không đạt, không lỗi', () => {
    const without = assemble(model, [{ type: 'remove', id: 'B1' }], joined);
    const goals = [touching, { label: 'p', parameters: { 'B1.size': 2 } }, { label: 'r', read: 'B1.V' }];
    expect(check({ ...base, goals }, without).goals.map((g) => g.met)).toEqual([false, false, false]);
    expect(check({ ...base, question: { prompt: '?', read: 'B1.V' } }, without, 8).answer).toBe('wrong');
  });

  it('đáp số so với số đo đang có, trong dung sai', () => {
    const step = { ...base, question: { prompt: 'V?', read: 'B1.V', tolerance: 0.1 } };
    expect([8, 8.1, 7.9, 8.11, undefined, NaN].map((a) => check(step, apart, a).answer)).toEqual(['right', 'right', 'right', 'wrong', 'missing', 'missing']);
  });

  it('bàn chưa đạt thì chưa chấm đáp số, kể cả đáp số đúng', () => {
    expect(check({ ...base, goals: [touching], question: { prompt: '?', value: 3 } }, apart, 3)).toMatchObject({ passed: false, answer: 'skipped' });
  });
});

describe('nạp quy trình từ JSON', () => {
  const load = (procedure: unknown) =>
    loadAssemblyExperiment({
      schemaVersion: 1, id: 'k', title: 'k', model: { id: 'test.blocks', version: '1.0.0' }, components: [{ id: 'B1', type: 'block' }], procedure,
    }, new ModelRegistry().register(model));
  it('nạp được', () => {
    expect(load([{ ...base, question: { prompt: '?', value: 1 } }]).definition.procedure).toHaveLength(1);
  });
  it.each([
    [[base], 'goals hoặc question'], [[], 'procedure'],
    [[{ ...base, goals: [{ label: 'x', relation: 'la', of: ['B1'] }] }], '"la"'],
    [[{ ...base, goals: [touching] }], 'B2'],
    [[{ ...base, goals: [{ label: 'x', parameters: { 'B1.V': 1 } }] }], 'thông số V'],
    [[{ ...base, question: { prompt: '?', read: 'B1.size' } }], 'đại lượng size'],
    [[{ ...base, question: { prompt: '?', read: 'B1.V', value: 1 } }], 'read, value'],
  ])('từ chối %j', (procedure, message) => {
    expect(() => load(procedure)).toThrow(message);
  });
});
