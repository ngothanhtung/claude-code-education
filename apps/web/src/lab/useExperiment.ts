'use client';

import { useCallback, useEffect, useReducer, useState } from 'react';
import type { Experiment, Numbers, Simulation } from '@simbook/sim-core';

type Dynamic = Extract<Experiment, { kind: 'dynamic' }>;

/**
 * Nối Simulation với React: requestAnimationFrame chỉ báo thời gian thực đã trôi qua, core tự chia thành các bước cố định.
 * Đổi thí nghiệm thì đặt `key` khác cho component.
 */
export function useExperiment(experiment: Dynamic) {
  const [sim] = useState<Simulation>(() => experiment.createSimulation());
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const [error, setError] = useState<string | null>(null);

  const attempt = useCallback((action: () => void) => {
    try {
      action();
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    refresh();
  }, []);

  const running = sim.status === 'running';
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const elapsed = Math.max(0, now - last) / 1000;
      last = now;
      attempt(() => sim.advance(elapsed));
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [sim, running, attempt]);

  /** Thông số live đổi ngay khi đang chạy; điều kiện ban đầu thì đưa mô phỏng về đầu */
  const change = (set: Numbers) =>
    attempt(() => {
      const live = Object.keys(set).every((id) => sim.model.parameters.find((p) => p.id === id)?.role === 'live');
      if (sim.status === 'idle' || (live && (sim.status === 'running' || sim.status === 'paused'))) sim.setParameters(set);
      else sim.reset(set);
    });

  const toggle = () =>
    attempt(() => {
      if (sim.status === 'running') return sim.pause();
      if (sim.status === 'paused') return sim.resume();
      if (sim.status !== 'idle') sim.reset();
      sim.start();
    });

  return { sim, error, attempt, change, toggle };
}
