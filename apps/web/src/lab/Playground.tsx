'use client';

import { useState } from 'react';
import { type Experiment, type Numbers, replay, type Snapshot } from '@simbook/sim-core';
import { RangeField, Readout, Segmented } from '@/components/Controls';
import SimCanvas from '@/components/SimCanvas';
import { fmtG } from '@/lib/format';
import { EXPERIMENTS } from './catalog';
import CircuitBench from './circuit/CircuitBench';
import { useExperiment } from './useExperiment';
import { VIEWS } from './views';

const STATUS = { idle: 'Sẵn sàng', running: 'Đang chạy', paused: 'Tạm dừng', stopped: 'Đã dừng', finished: 'Kết thúc' };
const TOGGLE = { idle: 'Bắt đầu', running: 'Tạm dừng', paused: 'Tiếp tục', stopped: 'Chạy lại', finished: 'Chạy lại' };

const withUnit = (value: number, unit: string) => `${fmtG(value)}${unit === '°' ? '' : ' '}${unit}`.trimEnd();

/** Thanh trượt sinh từ khai báo thông số của mô hình */
function Fields({ experiment, values, onChange }: { experiment: Experiment; values: Readonly<Numbers>; onChange: (set: Numbers) => void }) {
  return (
    <div className="fields">
      {experiment.definition.controls.map((id) => {
        const s = experiment.model.parameters.find((p) => p.id === id)!;
        return (
          <RangeField key={id} id={`lab-${id}`} label={s.label} tone="t" min={s.min} max={s.max} step={s.step}
            value={values[id]} display={withUnit(values[id], s.unit)} onChange={(v) => onChange({ [id]: v })} />
        );
      })}
    </div>
  );
}

function Outputs({ experiment, values }: { experiment: Experiment; values: Numbers }) {
  return (
    <Readout items={experiment.definition.outputs.map((id) => {
      const s = experiment.model.outputs.find((o) => o.id === id)!;
      return { label: s.label, value: withUnit(values[id], s.unit) };
    })} />
  );
}

function DynamicPlayer({ experiment }: { experiment: Extract<Experiment, { kind: 'dynamic' }> }) {
  const { sim, error, attempt, change, toggle } = useExperiment(experiment);
  const [saved, setSaved] = useState<Snapshot | null>(null);
  const [check, setCheck] = useState<{ step: number; text: string } | null>(null);
  const view = VIEWS[experiment.model.id];
  const outputs = sim.outputs;

  const verify = () => {
    const again = replay(experiment.model, sim.record());
    const same = JSON.stringify(again.outputs) === JSON.stringify(sim.outputs);
    setCheck({ step: sim.step, text: same ? 'Phát lại trùng khớp' : 'Phát lại cho kết quả khác' });
  };

  return (
    <main className="workspace lab">
      <section className="stage" aria-label="Mô phỏng">
        <div className="problem"><p>{experiment.definition.description}</p></div>
        {view && <SimCanvas draw={(p) => view(p, outputs, sim.parameters)} label={experiment.definition.title} />}
        <Outputs experiment={experiment} values={outputs} />
      </section>
      <section className="control-panel" aria-labelledby="lab-controls">
        <h2 id="lab-controls">Điều chỉnh</h2>
        <div className="actions">
          <button className="btn btn-primary" type="button" onClick={toggle}>{TOGGLE[sim.status]}</button>
          <button className="btn btn-secondary" type="button" onClick={() => attempt(() => sim.reset())}>Làm lại</button>
          <Segmented className="rate" name="lab-rate" legend="Tốc độ phát" value={sim.timeScale}
            options={[{ value: 0.25, label: '¼×' }, { value: 1, label: '1×' }, { value: 2, label: '2×' }]}
            onChange={(v) => attempt(() => { sim.timeScale = v; })} />
        </div>
        <div className="controls">
          <Fields experiment={experiment} values={sim.parameters} onChange={change} />
        </div>
        <div className="lab-tools">
          <button className="btn btn-secondary" type="button" onClick={() => setSaved(sim.snapshot())}>Lưu trạng thái</button>
          <button className="btn btn-secondary" type="button" disabled={!saved}
            onClick={() => saved && attempt(() => sim.restore(saved))}>Khôi phục</button>
          <button className="btn btn-secondary" type="button" disabled={sim.step === 0} onClick={verify}>Kiểm tra phát lại</button>
        </div>
        <p className="lab-status" role="status">
          {STATUS[sim.status]}, bước {fmtG(sim.step)}{check?.step === sim.step && `. ${check.text}`}
        </p>
        {error && <p className="notice" role="alert">{error}</p>}
      </section>
    </main>
  );
}

function DirectPlayer({ experiment }: { experiment: Extract<Experiment, { kind: 'direct' }> }) {
  const [values, setValues] = useState(experiment.parameters);
  return (
    <main className="workspace lab">
      <section className="stage" aria-label="Kết quả">
        <div className="problem"><p>{experiment.definition.description}</p></div>
        <Outputs experiment={experiment} values={experiment.solve(values)} />
      </section>
      <section className="control-panel" aria-labelledby="lab-controls">
        <h2 id="lab-controls">Điều chỉnh</h2>
        <div className="controls">
          <Fields experiment={experiment} values={values} onChange={(set) => setValues((v) => ({ ...v, ...set }))} />
        </div>
      </section>
    </main>
  );
}

/** Nơi kiểm chứng Simulation Core bằng thí nghiệm thật, chưa phải Lab Player cho học sinh */
export default function Playground() {
  const [id, setId] = useState(EXPERIMENTS[0].definition.id);
  const experiment = EXPERIMENTS.find((e) => e.definition.id === id)!;
  return (
    <>
      <div className="lab-picker">
        <Segmented name="lab-experiment" legend="Thí nghiệm" value={id} onChange={setId}
          options={EXPERIMENTS.map((e) => ({ value: e.definition.id, label: e.definition.title }))} />
      </div>
      {experiment.kind === 'dynamic' && <DynamicPlayer key={id} experiment={experiment} />}
      {experiment.kind === 'direct' && <DirectPlayer key={id} experiment={experiment} />}
      {experiment.kind === 'assembly' && <CircuitBench key={id} experiment={experiment} />}
    </>
  );
}
