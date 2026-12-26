import { describe, expect, it } from 'vitest';
import { type Assembly, assemble, type AssemblyModel, loadAssemblyExperiment, loadExperiment, ModelRegistry, Workbench } from './index.js';

/** Mô hình giả: đếm số dây để kiểm tra bàn lắp ráp độc lập với môn học */
const model: AssemblyModel = {
  kind: 'assembly', id: 'test.blocks', version: '1.0.0', title: 'Khối',
  componentTypes: [{
    id: 'block', symbol: 'B', label: 'Khối', terminals: ['a', 'b'], outputs: [],
    parameters: [{ id: 'size', label: 'Cỡ', unit: 'm', min: 1, max: 9, step: 1, default: 2 }],
  }],
  connectionOutputs: [],
  solve: (a: Assembly) => ({ components: {}, connections: {}, issues: a.connections.map((c) => ({ severity: 'warning', message: c.id, components: [] })) }),
};
const add = (id: string) => ({ type: 'add', component: { id, type: 'block' } }) as const;
const connect = (id: string, from: string, to: string) => ({ type: 'connect', connection: { id, from, to } }) as const;
const bench = () => {
  const b = new Workbench(model);
  [add('B1'), add('B2'), connect('w1', 'B1.a', 'B2.b')].forEach((a) => b.dispatch(a));
  return b;
};

describe('thao tác', () => {
  it.each([
    [add('B1'), 'đã có linh kiện'], [add('B.9'), 'chỉ gồm chữ và số'],
    [{ type: 'add', component: { id: 'X', type: 'la' } } as const, 'loại linh kiện'],
    [connect('w2', 'B1.a', 'B1.a'), 'trùng nhau'], [connect('w2', 'B2.b', 'B1.a'), 'đã được nối'],
    [connect('w2', 'B1.z', 'B2.a'), 'đầu nối'], [connect('w2', 'B7.a', 'B2.a'), 'không có linh kiện'],
    [{ type: 'set', id: 'B1', set: { size: 99 } } as const, 'khoảng'], [{ type: 'disconnect', id: 'w9' } as const, 'dây nối'],
  ])('từ chối %o', (action, message) => {
    const b = bench();
    const before = b.assembly;
    expect(() => b.dispatch(action)).toThrow(message);
    expect(b.assembly).toBe(before);
  });

  it('bỏ linh kiện thì bỏ luôn dây của nó, không nhầm B1 với B10', () => {
    const b = bench();
    b.dispatch(add('B10'));
    b.dispatch(connect('w2', 'B10.a', 'B2.a'));
    b.dispatch({ type: 'remove', id: 'B1' });
    expect(b.assembly.connections.map((c) => c.id)).toEqual(['w2']);
  });
});

describe('hoàn tác và phát lại', () => {
  it('hoàn tác hết rồi làm lại hết thì về đúng chỗ cũ', () => {
    const b = bench();
    b.dispatch({ type: 'remove', id: 'B2' });
    const end = b.assembly;
    while (b.canUndo) b.undo();
    expect(b.assembly.components).toEqual([]);
    while (b.canRedo) b.redo();
    expect(b.assembly).toEqual(end);
    expect(() => b.redo()).toThrow();
  });

  it('một lần kéo thanh trượt là một bước hoàn tác', () => {
    const b = bench();
    for (const size of [3, 4, 5]) b.dispatch({ type: 'set', id: 'B1', set: { size } }, { merge: true });
    expect(b.steps).toBe(4);
    b.undo();
    expect(b.steps).toBe(3);
    expect(b.assembly.components[0]!.parameters.size).toBe(2);
  });

  it('phát lại bản ghi JSON cho cùng kết quả', () => {
    const b = bench();
    b.dispatch({ type: 'set', id: 'B1', set: { size: 7 } });
    b.dispatch(add('B3'));
    b.undo();
    const r = JSON.parse(JSON.stringify(b.record()));
    expect(assemble(model, r.actions, r.initial)).toEqual(b.assembly);
  });

  it('không cấp lại tên đã dùng trong lịch sử', () => {
    const b = bench();
    b.dispatch({ type: 'remove', id: 'B2' });
    expect(b.nextId('B')).toBe('B3');
  });

  it('kết quả được tính lại sau mỗi thay đổi', () => {
    const b = bench();
    expect(b.result.issues).toHaveLength(1);
    b.dispatch({ type: 'disconnect', id: 'w1' });
    expect(b.result.issues).toHaveLength(0);
  });
});

describe('thí nghiệm tự lắp từ JSON', () => {
  const registry = new ModelRegistry().register(model);
  const json = {
    schemaVersion: 1, id: 'khoi', title: 'Khối', model: { id: 'test.blocks', version: '1.0.0' },
    components: [{ id: 'B1', type: 'block', position: [1, 2] }, { id: 'B2', type: 'block', parameters: { size: 5 } }],
    connections: [['B1.a', 'B2.b']], palette: ['block'],
  };
  it('nạp được', () => {
    expect(loadAssemblyExperiment(json, registry).createWorkbench().assembly).toEqual({
      components: [{ id: 'B1', type: 'block', parameters: { size: 2 } }, { id: 'B2', type: 'block', parameters: { size: 5 } }],
      connections: [{ id: 'w1', from: 'B1.a', to: 'B2.b' }],
    });
  });
  it('từ chối file sai và nhầm loại thí nghiệm', () => {
    expect(() => loadAssemblyExperiment({ ...json, connections: [['B1.a', 'B9.b']] }, registry)).toThrow('B9');
    expect(() => loadAssemblyExperiment({ ...json, palette: ['x'] }, registry)).toThrow('"x"');
    expect(() => loadExperiment({ schemaVersion: 1, id: 'k', title: 'k', model: json.model, outputs: ['a'] }, registry)).toThrow('lắp ráp');
  });
});
