'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { LAB_EXPERIMENTS } from './catalog';
import { LabStore } from './storage';

const CircuitBench = dynamic(() => import('./circuit/CircuitBench'));
const TitrationBench = dynamic(() => import('./titration/TitrationBench'));

/** Chọn bàn thí nghiệm theo mô hình. Nạp ở phía trình duyệt vì mô hình có hàm, không truyền được từ trang máy chủ. */
export default function LabRunner({ id }: { id: string }) {
  const experiment = LAB_EXPERIMENTS.find((e) => e.definition.id === id);
  if (!experiment) throw new Error(`Không có thí nghiệm "${id}"`);
  const [store] = useState(() => new LabStore(experiment.definition));
  // Có bài vừa lấy từ máy chủ thì dựng lại bàn từ bài đó
  const [round, setRound] = useState(0);
  useEffect(() => {
    void store.open().then((fetched) => fetched && setRound((n) => n + 1));
  }, [store]);

  if (experiment.kind === 'assembly') return <CircuitBench key={round} experiment={experiment} store={store} with3D />;
  if (experiment.kind === 'dynamic' && experiment.model.id === 'chemistry.titration') {
    return <TitrationBench key={round} experiment={experiment} store={store} />;
  }
  throw new Error(`Chưa có bàn thí nghiệm cho "${id}"`);
}
