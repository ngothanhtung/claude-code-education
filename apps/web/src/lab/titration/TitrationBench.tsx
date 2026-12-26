'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { checkStep, simulationBench } from '@simbook/sim-core';
import { Readout, Segmented } from '@/components/Controls';
import ProcedurePanel from '../ProcedurePanel';
import type { LabStore } from '../storage';
import BuretteScale from './BuretteScale';
import TitrationBoard from './TitrationBoard';
import { RATES, showPH, type TitrationExperiment, useTitration } from './useTitration';

const Titration3D = dynamic(() => import('./Titration3D'), { ssr: false, loading: () => <div className="lab3d" /> });

/** Phòng chuẩn độ. Thể tích không hiện bằng số: học sinh phải tự đọc trên vạch burette. */
export default function TitrationBench({ experiment, store }: { experiment: TitrationExperiment; store: LabStore }) {
  const { definition } = experiment;
  const [view, setView] = useState<'3d' | '2d'>('3d');
  const t = useTitration(experiment, store);
  const hasIndicator = t.outputs.drops > 0;

  return (
    <main className="workspace lab">
      <section className="stage" aria-label="Bàn chuẩn độ">
        <div className="problem"><p>{definition.description}</p></div>
        <div className="lab-view">
          <Segmented name="lab-view" legend="Cách nhìn" value={view} onChange={setView}
            options={[{ value: '3d', label: 'Bàn thí nghiệm' }, { value: '2d', label: 'Hình phẳng' }]} />
        </div>
        <div className="titration-view">
          {view === '3d' ? <Titration3D titration={t} /> : <TitrationBoard titration={t} />}
          <BuretteScale V={t.outputs.V} />
        </div>
        <div className="titration-bar" role="group" aria-label="Điều khiển burette">
          <button className="btn btn-primary" type="button" disabled={t.empty} onClick={t.toggle}>
            {t.empty ? 'Burette đã cạn' : t.open ? 'Đóng khóa burette' : 'Mở khóa burette'}
          </button>
          <button className="btn btn-secondary" type="button" disabled={t.open || t.empty} onClick={t.addDrop}>Thêm 1 giọt</button>
          <Segmented name="lab-rate" legend="Tốc độ chảy" value={t.rate} options={RATES} onChange={t.changeRate} />
        </div>
        <Readout items={[{ label: 'Máy đo pH', value: showPH(t.outputs.pH) }, { label: 'Màu dung dịch', value: t.color }]} />
      </section>
      <div className="lab-side">
        {definition.procedure && (
          <ProcedurePanel steps={definition.procedure} state={t.version} store={store} onRestart={t.renew}
            check={(step, answer) => checkStep(step, simulationBench(t.sim), answer)} />
        )}
        <section className="control-panel" aria-labelledby="lab-controls">
          <h2 id="lab-controls">Dụng cụ</h2>
          <button className="btn btn-secondary" type="button" disabled={hasIndicator} onClick={t.addIndicator}>
            {hasIndicator ? 'Đã nhỏ phenolphthalein' : 'Nhỏ phenolphthalein'}
          </button>
          <button className="btn btn-secondary" type="button" onClick={t.renew}>Lấy mẫu mới</button>
          <p className="lab-status">Lấy mẫu mới sẽ rửa bình và đổ đầy lại burette. Các nhiệm vụ đã đạt vẫn giữ nguyên.</p>
        </section>
      </div>
    </main>
  );
}
