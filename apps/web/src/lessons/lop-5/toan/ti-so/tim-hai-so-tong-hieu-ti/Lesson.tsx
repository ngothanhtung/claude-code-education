'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Tex } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { FR } from '@/lib/num5';
import { B, U } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawTape } from './sketch';

type Form = 'tong' | 'hieu';

export interface Params {
  form: Form;
  /** tỉ số của số bé và số lớn là m/n */
  m: number;
  n: number;
  /** giá trị của một phần (để tổng, hiệu luôn chia hết) */
  unit: number;
}

const FORMS = [
  { value: 'tong', label: 'Biết tổng và tỉ số' },
  { value: 'hieu', label: 'Biết hiệu và tỉ số' },
] as const;

/** Số cây lớp 5A luôn ít hơn lớp 5B */
const fix = (q: Params): Params => (q.m >= q.n ? { ...q, m: q.n - 1 } : q);
const LABELS = playLabels('Vẽ sơ đồ', 'Tiếp tục', 'Xem lại');

export default function TongHieuTiLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, m, n, unit } = ex.params;
  const sum = form === 'tong';
  const parts = sum ? m + n : n - m;
  const given = parts * unit;
  const small = m * unit;
  const big = n * unit;
  const sim = useSimulation({ total: 3, defaultDuration: 8, resetOn: ex.params });
  const show = sim.revealed;

  return (
    <LessonLayout
      slug="tim-hai-so-tong-hieu-ti"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          {sum ? (
            <>Hai lớp 5A và 5B trồng được tất cả <Num tone="t">{given} cây</Num>. </>
          ) : (
            <>Lớp 5A trồng được ít hơn lớp 5B <Num tone="t">{given} cây</Num>. </>
          )}
          Số cây lớp 5A trồng được bằng <Tex src={FR(m, n)} /> số cây lớp 5B trồng được. Hỏi mỗi lớp trồng được bao nhiêu cây?
        </p>
      }
      draw={(p: p5) => drawTape(p, { sum, m, n, unit, t: sim.t, done: sim.done })}
      canvasLabel={`Sơ đồ đoạn thẳng: lớp 5A ${m} phần, lớp 5B ${n} phần bằng nhau, ${sum ? 'tổng' : 'hiệu'} là ${given} cây.`}
      readout={[
        { label: sum ? 'Tổng hai số' : 'Hiệu hai số', value: `${given} cây`, tone: 'time' },
        { label: sum ? 'Tổng số phần' : 'Hiệu số phần', value: show ? `${parts} phần` : '? phần', tone: 'time' },
        { label: 'Lớp 5A', value: show ? `${small} cây` : '? cây', tone: 'a' },
        { label: 'Lớp 5B', value: show ? `${big} cây` : '? cây', tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <RangeField id="sG" label={sum ? 'Tổng số cây' : 'Hiệu số cây'} tone="t" min={2} max={40} step={1} value={unit} display={`${given} cây`} onChange={(v) => ex.edit({ unit: v })} />
          <RangeField id="sM" label="Số phần của lớp 5A" tone="a" min={1} max={n - 1} step={1} value={m} display={`${m} phần`} onChange={(v) => ex.edit({ m: v })} />
          <RangeField id="sN" label="Số phần của lớp 5B" tone="b" min={2} max={8} step={1} value={n} display={`${n} phần`} onChange={(v) => ex.edit({ n: v })} />
        </>
      }
      solution={
        <>
          <Step>{`Theo sơ đồ, ${sum ? 'tổng' : 'hiệu'} số phần bằng nhau là:`}</Step>
          <Calc tex={`${sum ? `${m} + ${n}` : `${n} - ${m}`} = ${B(show, String(parts))}${U('phần')}`} />
          <Step>Lớp 5A trồng được số cây là:</Step>
          <Calc tex={`${given} \\chiaTH ${B(show, String(parts))} \\times ${m} = ${B(show, String(small))}${U('cây')}`} />
          <Step>Lớp 5B trồng được số cây là:</Step>
          <Calc tex={`${sum ? `${given} - ${B(show, String(small))}` : `${B(show, String(small))} + ${given}`} = ${B(show, String(big))}${U('cây')}`} />
          <Answer show={show} items={[`Lớp 5A: ${small} cây`, `lớp 5B: ${big} cây`]} />
        </>
      }
      rules={[
        { term: 'Bước 1', text: 'vẽ sơ đồ đoạn thẳng theo tỉ số đã cho' },
        { key: 'tong', term: 'Biết tổng', text: 'tìm tổng số phần bằng nhau, lấy tổng chia cho tổng số phần rồi nhân với số phần của mỗi số' },
        { key: 'hieu', term: 'Biết hiệu', text: 'tìm hiệu số phần bằng nhau, lấy hiệu chia cho hiệu số phần rồi nhân với số phần của mỗi số' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
