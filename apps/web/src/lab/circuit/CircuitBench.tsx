'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { type AssemblyExperiment, assemblyBench, checkStep } from '@simbook/sim-core';
import { Segmented } from '@/components/Controls';
import ProcedurePanel from '../ProcedurePanel';
import type { LabStore } from '../storage';
import CircuitBoard from './CircuitBoard';
import CircuitPanel from './CircuitPanel';
import { useCircuit } from './useCircuit';

// Babylon.js chỉ tải ở trang có bàn 3D
const Circuit3D = dynamic(() => import('./Circuit3D'), { ssr: false, loading: () => <div className="lab3d" /> });

/** Bàn mạch điện tự nối. Chỉ gửi thao tác cho Workbench và vẽ kết quả; mọi số đo do mô hình tính. */
export default function CircuitBench({ experiment, store, with3D = false }: { experiment: AssemblyExperiment; store?: LabStore; with3D?: boolean }) {
  const circuit = useCircuit(experiment, store);
  const { procedure } = experiment.definition;
  const [view, setView] = useState<'3d' | '2d'>(with3D ? '3d' : '2d');

  return (
    <main className="workspace lab" onKeyDown={circuit.onBenchKey}>
      <section className="stage" aria-label="Bàn mạch điện">
        <div className="problem"><p>{experiment.definition.description}</p></div>
        {with3D && (
          <div className="lab-view">
            <Segmented name="lab-view" legend="Cách nhìn" value={view} onChange={setView}
              options={[{ value: '3d', label: 'Bàn thí nghiệm' }, { value: '2d', label: 'Sơ đồ mạch' }]} />
          </div>
        )}
        {view === '3d' ? <Circuit3D circuit={circuit} /> : <CircuitBoard circuit={circuit} />}
        <div className="bench-status" role="status">
          {circuit.status && <p>{circuit.status}</p>}
          {circuit.result.issues.map((i) => <p key={i.message} className="notice">{i.message}</p>)}
        </div>
      </section>
      <div className="lab-side">
        {procedure && (
          <ProcedurePanel steps={procedure} state={circuit.assembly} store={store} onRestart={circuit.restart}
            check={(step, answer) => checkStep(step, assemblyBench(circuit.model, circuit.assembly, circuit.result), answer)} />
        )}
        <CircuitPanel circuit={circuit} />
      </div>
    </main>
  );
}
