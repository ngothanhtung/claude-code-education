'use client';

import { type KeyboardEvent, useEffect, useReducer, useRef, useState } from 'react';
import { type AssemblyAction, type AssemblyExperiment, type Component, componentTypeOf, ValidationError } from '@simbook/sim-core';
import { freeSpot, GRID, HALF, type Layout, place, type Point, settle, type Terminal } from './layout';
import type { LabStore } from '../storage';
import { nameOf } from './symbols';

export const MAX_COMPONENTS = 20;
/** Thả dây cách đầu nối trong khoảng này vẫn tính là trúng */
const REACH = 28;
const MARKS: Record<string, string> = { plus: 'cực dương', minus: 'cực âm', a: 'đầu trái', b: 'đầu phải' };
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-GRID, 0], ArrowRight: [GRID, 0], ArrowUp: [0, -GRID], ArrowDown: [0, GRID],
};

export type Target = { kind: 'component' | 'wire' | 'terminal'; id: string };

type Drag =
  | { kind: 'move'; id: string; start: Point; grab: Point; from: Point; to: Point; moved: boolean }
  | { kind: 'wire'; from: string };

/** Một bước hoàn tác: thao tác nằm trong Workbench, hoặc một lần di chuyển mà chỉ phần hiển thị biết */
type Step = { kind: 'bench' } | { kind: 'move'; id: string; from: Point; to: Point; byKey: boolean };

/** Bài đang làm: các bước đã làm theo thứ tự, và vị trí của mọi linh kiện */
interface Saved {
  steps: ({ act: AssemblyAction } | Extract<Step, { kind: 'move' }>)[];
  layout: Layout;
}

/**
 * Trạng thái và thao tác của một bàn mạch, không biết nó được vẽ 2D hay 3D.
 * Phần vẽ đổi vị trí con trỏ ra tọa độ bàn 800 × 500 rồi gọi press, drag, release.
 */
export function useCircuit({ definition, model, createWorkbench }: AssemblyExperiment, store?: LabStore) {
  const [bench] = useState(createWorkbench);
  const [tick, refresh] = useReducer((n: number) => n + 1, 0);
  // Vị trí thuộc phần hiển thị. Giữ cả vị trí của linh kiện đã bỏ để hoàn tác đưa nó về chỗ cũ.
  const [layout, setLayout] = useState<Layout>(() => {
    const spots: Record<string, Point> = {};
    for (const { id, position } of definition.components) {
      const others = Object.values(spots);
      const spare = freeSpot(others) ?? place({ x: 0, y: 0 });
      spots[id] = position ? settle({ x: position[0], y: position[1] }, spare, others) : spare;
    }
    return spots;
  });
  /** Thứ tự chung của thao tác lắp mạch và di chuyển */
  const [timeline] = useState<{ past: Step[]; future: Step[] }>(() => ({ past: [], future: [] }));
  const [selected, setSelected] = useState<string | null>(null);
  const [pending, setPending] = useState<{ from: string; at: Point } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const held = useRef<Drag | null>(null);

  const { assembly, result } = bench;
  const { components, connections } = assembly;
  const failed = new Set(result.issues.flatMap((i) => (i.severity === 'error' ? i.components : [])));
  const flowing = Object.values(result.connections).some((c) => c.I !== 0);

  const terminals: (Terminal & { label: string })[] = components.flatMap((c) =>
    componentTypeOf(model, c.type).terminals.map((t, i) => ({
      end: `${c.id}.${t}`,
      side: i === 0 ? -1 : 1,
      x: layout[c.id].x + (i === 0 ? -HALF : HALF),
      y: layout[c.id].y,
      label: `${MARKS[t]} của ${nameOf(c.id)}`,
    })));
  const terminalAt = (end: string) => terminals.find((t) => t.end === end)!;

  const attempt = (action: () => void) => {
    try {
      action();
      setError(null);
    } catch (e) {
      setError(e instanceof ValidationError ? `Không làm được: ${e.issues.map((i) => i.message).join('; ')}.` : String(e));
    }
    refresh();
  };
  const record = (step: Step) => {
    timeline.past.push(step);
    timeline.future = [];
    refresh();
  };
  const dispatch = (action: AssemblyAction, { merge = false } = {}) =>
    attempt(() => {
      const steps = bench.steps;
      // Có lần di chuyển xen giữa thì không gộp, nếu không thứ tự hoàn tác sẽ sai
      bench.dispatch(action, { merge: merge && timeline.past.at(-1)?.kind === 'bench' });
      if (bench.steps > steps) record({ kind: 'bench' });
      else timeline.future = [];
    });
  const othersOf = (id: string) => components.filter((c) => c.id !== id).map((c) => layout[c.id]);
  const put = (id: string, at: Point) => setLayout((l) => ({ ...l, [id]: at }));

  // ---------- thao tác ----------
  const add = (typeId: string) => {
    const id = bench.nextId(componentTypeOf(model, typeId).symbol);
    const spot = freeSpot(components.map((c) => layout[c.id]));
    if (!spot) return setError('Bàn đã kín chỗ. Hãy xếp các linh kiện gọn lại rồi thêm tiếp.');
    put(id, spot);
    dispatch({ type: 'add', component: { id, type: typeId } });
    setSelected(id);
  };
  const connect = (from: string, to: string) => {
    setPending(null);
    dispatch({ type: 'connect', connection: { id: bench.nextId('w'), from, to } });
  };
  const remove = (id: string) => {
    dispatch({ type: components.some((c) => c.id === id) ? 'remove' : 'disconnect', id });
    setSelected(null);
    setPending(null);
  };
  const toggle = (c: Component) => dispatch({ type: 'set', id: c.id, set: { closed: c.parameters.closed >= 0.5 ? 0 : 1 } });
  const setParameter = (id: string, name: string, value: number) => dispatch({ type: 'set', id, set: { [name]: value } }, { merge: true });
  /** Di chuyển bằng phím; bấm liên tiếp trên cùng linh kiện là một bước hoàn tác */
  const nudge = (id: string, dx: number, dy: number) => {
    const from = layout[id];
    const to = settle({ x: from.x + dx, y: from.y + dy }, from, othersOf(id));
    if (to.x === from.x && to.y === from.y) return;
    const last = timeline.past.at(-1);
    if (last?.kind === 'move' && last.byKey && last.id === id) {
      timeline.past.pop();
      record({ ...last, to });
    } else record({ kind: 'move', id, from, to, byKey: true });
    put(id, to);
  };
  const undo = () => {
    cancel();
    const step = timeline.past.pop();
    if (!step) return;
    timeline.future.push(step);
    if (step.kind === 'move') put(step.id, step.from);
    else attempt(() => bench.undo());
  };
  const redo = () => {
    cancel();
    const step = timeline.future.pop();
    if (!step) return;
    timeline.past.push(step);
    if (step.kind === 'move') put(step.id, step.to);
    else attempt(() => bench.redo());
  };
  /** Hoàn tác tới đầu, nên vẫn làm lại được */
  const restart = () => {
    while (timeline.past.length > 0) undo();
    setSelected(null);
  };

  // ---------- con trỏ ----------
  /** Bỏ thao tác đang dở; linh kiện đang kéo quay về chỗ cũ */
  const cancel = () => {
    const d = held.current;
    if (d?.kind === 'move' && d.moved) put(d.id, d.from);
    held.current = null;
    setPending(null);
  };
  /** Bấm xuống; trả về true nếu bàn giữ con trỏ cho tới khi nhả */
  const press = (target: Target | null, at: Point): boolean => {
    if (target?.kind === 'terminal') {
      if (pending) {
        if (pending.from === target.id) setPending(null);
        else connect(pending.from, target.id);
        return false;
      }
      setPending({ from: target.id, at });
      held.current = { kind: 'wire', from: target.id };
      return true;
    }
    cancel();
    setSelected(target?.id ?? null);
    if (target?.kind !== 'component') return false;
    const p = layout[target.id];
    held.current = { kind: 'move', id: target.id, start: at, grab: { x: p.x - at.x, y: p.y - at.y }, from: p, to: p, moved: false };
    return true;
  };
  const drag = (at: Point) => {
    const d = held.current;
    if (d?.kind === 'move') {
      d.moved ||= Math.hypot(at.x - d.start.x, at.y - d.start.y) > 6;
      if (!d.moved) return;
      d.to = settle({ x: at.x + d.grab.x, y: at.y + d.grab.y }, d.to, othersOf(d.id));
      put(d.id, d.to);
    } else {
      setPending((p) => p && { from: p.from, at });
    }
  };
  const release = (at: Point) => {
    const d = held.current;
    held.current = null;
    if (d?.kind === 'move' && !d.moved) {
      const c = components.find((x) => x.id === d.id);
      if (c?.type === 'switch') toggle(c);
    }
    if (d?.kind === 'move' && (d.to.x !== d.from.x || d.to.y !== d.from.y)) {
      record({ kind: 'move', id: d.id, from: d.from, to: d.to, byKey: false });
    }
    if (d?.kind === 'wire') {
      const distance = (t: Point) => Math.hypot(t.x - at.x, t.y - at.y);
      const target = terminals.filter((t) => distance(t) <= REACH).sort((a, b) => distance(a) - distance(b))[0];
      // Thả ngay tại chỗ là một cú bấm: giữ dây chờ bấm đầu thứ hai
      if (!target) setPending(null);
      else if (target.end !== d.from) connect(d.from, target.end);
    }
  };

  // ---------- bàn phím ----------
  const onItemKey = (e: KeyboardEvent, id: string) => {
    const c = components.find((x) => x.id === id);
    if (e.key === 'Delete' || e.key === 'Backspace') remove(id);
    else if (c && ARROWS[e.key]) nudge(id, ...ARROWS[e.key]);
    else if (c?.type === 'switch' && (e.key === 'Enter' || e.key === ' ')) toggle(c);
    else return;
    e.preventDefault();
  };
  const onTerminalKey = (e: KeyboardEvent, end: string) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!pending) setPending({ from: end, at: terminalAt(end) });
    else if (pending.from === end) setPending(null);
    else connect(pending.from, end);
  };
  const onBenchKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') cancel();
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
    e.preventDefault();
    (e.shiftKey ? redo : undo)();
  };

  // ---------- lưu bài ----------
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    const saved = store?.load<Saved>('bench');
    if (saved && timeline.past.length === 0) {
      try {
        for (const step of saved.steps) {
          if ('act' in step) bench.dispatch(step.act);
          timeline.past.push('act' in step ? { kind: 'bench' } : step);
        }
        setLayout((l) => ({ ...l, ...saved.layout }));
      } catch {
        // Bài lưu không còn hợp lệ: bắt đầu lại từ bàn ban đầu
        while (bench.canUndo) bench.undo();
        timeline.past = [];
      }
    }
    setRestored(true);
  }, [bench, store, timeline]);
  useEffect(() => {
    // Đang kéo dở thì chưa lưu, vì lần di chuyển chỉ thành một bước khi nhả
    if (!restored || !store || held.current?.kind === 'move') return;
    // Chưa làm gì thì không tạo bài lưu
    if (timeline.past.length === 0 && !store.load('bench')) return;
    const { actions } = bench.record();
    let next = 0;
    store.save('bench', { steps: timeline.past.map((s) => (s.kind === 'bench' ? { act: actions[next++] } : s)), layout } satisfies Saved);
  }, [bench, layout, restored, store, tick, timeline]);

  const status = pending
    ? `Đang nối dây từ ${terminalAt(pending.from).label}: chọn đầu nối thứ hai, hoặc bấm ra ngoài để bỏ.`
    : result.issues.length > 0 ? null : flowing ? 'Mạch kín, đang có dòng điện.' : 'Chưa có dòng điện trong dây nối.';

  return {
    definition, model, assembly, components, connections, result, layout, terminals, terminalAt, failed, selected, pending, error, status,
    canUndo: timeline.past.length > 0, canRedo: timeline.future.length > 0,
    add, remove, toggle, setParameter, undo, redo, restart, select: setSelected,
    press, drag, release, cancel, onItemKey, onTerminalKey, onBenchKey,
  };
}

export type Circuit = ReturnType<typeof useCircuit>;
