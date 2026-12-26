'use client';

import { useEffect, useReducer, useState } from 'react';
import type { Experiment, Simulation, Snapshot } from '@simbook/sim-core';
import type { LabStore } from '../storage';

export type TitrationExperiment = Extract<Experiment, { kind: 'dynamic' }>;
export const RATES = [{ value: 1, label: 'Nhanh' }, { value: 0.2, label: 'Chậm' }];
export const CAPACITY = 50;

/** Màu dung dịch theo phần chất chỉ thị ở dạng hồng (%) */
const NAMES: [below: number, name: string][] = [[3, 'Không màu'], [40, 'Hồng nhạt'], [80, 'Hồng'], [Infinity, 'Hồng đậm']];
export const colorName = (pink: number) => NAMES.find(([below]) => pink < below)![1];
/** Máy đo pH luôn hiện một chữ số thập phân, kể cả 12,0 */
export const showPH = (pH: number) => pH.toFixed(1).replace('.', ',');
/** 0 → 1: mắt thấy màu hồng từ khá sớm nên độ đậm tăng nhanh lúc đầu */
export const tint = (pink: number) => (pink < 3 ? 0 : (pink / 100) ** 0.6);

/** Mô phỏng chỉ chạy khi khóa mở; lúc khác tạm dừng nên trang không tính toán gì */
const begin = (sim: Simulation) => {
  sim.start();
  sim.pause();
};

export function useTitration(experiment: TitrationExperiment, store?: LabStore) {
  const [sim] = useState(() => {
    const s = experiment.createSimulation();
    begin(s);
    return s;
  });
  const [version, refresh] = useReducer((n: number) => n + 1, 0);
  const [rate, setRate] = useState(RATES[0].value);
  const { outputs } = sim;
  const open = sim.parameters.flow > 0;
  const empty = outputs.V >= CAPACITY;

  const save = () => store?.save('bench', sim.snapshot());
  const setFlow = (flow: number) => {
    sim.setParameters({ flow });
    if (flow > 0 && sim.status === 'paused') sim.resume();
    if (flow === 0 && sim.status === 'running') sim.pause();
    save();
    refresh();
  };
  const act = (id: 'drop' | 'indicator') => {
    sim.act(id);
    save();
    refresh();
  };

  useEffect(() => {
    const saved = store?.load<Snapshot>('bench');
    if (!saved) return;
    try {
      sim.restore(saved);
      sim.setParameters({ flow: 0 });
    } catch {
      sim.reset({ flow: 0 });
      begin(sim);
    }
    refresh();
  }, [sim, store]);

  useEffect(() => {
    if (!open) return;
    let last = performance.now();
    let frame = 0;
    let raf = requestAnimationFrame(function tick(now) {
      sim.advance(Math.max(0, now - last) / 1000);
      last = now;
      if (sim.outputs.V >= CAPACITY) {
        sim.setParameters({ flow: 0 });
        sim.pause();
      }
      if (++frame % 30 === 0) store?.save('bench', sim.snapshot());
      refresh();
      if (sim.parameters.flow > 0) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, sim, store]);

  return {
    sim, version, outputs, open, empty, rate, flow: sim.parameters.flow,
    color: outputs.drops > 0 ? colorName(outputs.pink) : 'Không màu',
    toggle: () => setFlow(open ? 0 : empty ? 0 : rate),
    changeRate: (value: number) => {
      setRate(value);
      if (open) setFlow(value);
    },
    addDrop: () => act('drop'),
    addIndicator: () => outputs.drops === 0 && act('indicator'),
    /** Rửa bình, đổ đầy burette và lấy mẫu mới */
    renew: () => {
      sim.reset({ flow: 0 });
      begin(sim);
      save();
      refresh();
    },
  };
}

export type Titration = ReturnType<typeof useTitration>;
