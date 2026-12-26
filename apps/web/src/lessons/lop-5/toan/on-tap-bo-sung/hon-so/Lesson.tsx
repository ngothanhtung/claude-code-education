'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Tex } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { FR, readFraction, readInt } from '@/lib/num5';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawMixed } from './sketch';

type Form = 'hinh' | 'thapphan';

export interface Params {
  form: Form;
  /** phần nguyên, tử số và mẫu số của phần phân số */
  w: number;
  n: number;
  d: number;
}

const FORMS = [
  { value: 'hinh', label: 'Viết hỗn số theo hình' },
  { value: 'thapphan', label: 'Phân số thập phân thành hỗn số' },
] as const;
const options = (list: number[]) => list.map((d) => ({ value: d, label: String(d) }));
const DENOMS: Record<Form, { value: number; label: string }[]> = { hinh: options([2, 3, 4, 5, 6, 8]), thapphan: options([10, 100]) };

function fix(q: Params): Params {
  const d = DENOMS[q.form].some((o) => o.value === q.d) ? q.d : DENOMS[q.form][0].value;
  return { ...q, d, n: Math.min(q.n, d - 1) };
}

const LABELS = playLabels('Tô màu', 'Tô tiếp', 'Xem lại');

export default function HonSoLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, w, n, d } = ex.params;
  const decimal = form === 'thapphan';
  const sim = useSimulation({ total: w + 1, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;
  const mixed = `${w}${FR(n, d)}`;
  const read = `${readInt(w)} và ${readFraction(n, d)}`;

  return (
    <LessonLayout
      slug="hon-so"
      sim={sim}
      exercises={ex}
      problem={
        decimal ? (
          <p>
            Viết phân số thập phân <Tex src={FR(w * d + n, d)} /> thành hỗn số.
          </p>
        ) : (
          <p>
            Có <Num tone="a">{w} cái bánh</Num> còn nguyên và <Num tone="b">{n} phần</Num> của một cái bánh nữa đã cắt thành{' '}
            {d} phần bằng nhau. Viết hỗn số chỉ số bánh đó.
          </p>
        )
      }
      draw={(p: p5) => drawMixed(p, { decimal, w, n, d, t: sim.t, done: sim.done })}
      canvasLabel={`${w} hình tô kín và một hình tô ${n} trong ${d} phần bằng nhau.`}
      readout={[
        { label: 'Phần nguyên', value: show ? String(w) : '?', tone: 'a' },
        { label: 'Phần phân số', value: show ? `${n}/${d}` : '?', tone: 'b' },
        { label: 'Đọc là', value: show ? read : '?' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm(f === 'hinh' ? { form: f, d: 4, n: 3 } : { form: f, d: 10, n: 7 }) })}
      mode={<Segmented name="d" legend="Mẫu số" options={DENOMS[form]} value={d} onChange={(v) => ex.edit({ d: v })} />}
      fields={
        <>
          <RangeField id="sW" label={decimal ? 'Số lần đủ 1' : 'Số bánh còn nguyên'} tone="a" min={1} max={4} step={1} value={w} display={String(w)} onChange={(v) => ex.edit({ w: v })} />
          <RangeField id="sN" label={decimal ? 'Số phần còn lại' : 'Số phần của bánh đã cắt'} tone="b" min={1} max={d - 1} step={1} value={n} display={String(n)} onChange={(v) => ex.edit({ n: v })} />
        </>
      }
      solution={
        decimal ? (
          <>
            <Step>Tách tử số thành phần đủ 1 và phần còn lại:</Step>
            <Calc tex={`${FR(w * d + n, d)} = ${FR(w * d, d)} + ${FR(n, d)} = ${B(show, `${w} + ${FR(n, d)} = ${mixed}`)}`} />
            {show && <Step>{`Đọc là: ${read}.`}</Step>}
            <Answer show={show} items={[`$${mixed}$`]} />
          </>
        ) : (
          <>
            <Step>{`Có ${w} cái bánh và $${FR(n, d)}$ cái bánh, viết gọn là:`}</Step>
            <Calc tex={`${w} + ${FR(n, d)} = ${B(show, mixed)}`} />
            {show && <Step>{`Đọc là: ${read}.`}</Step>}
            <Answer show={show} items={[`$${mixed}$ cái bánh`]} />
          </>
        )
      }
      rules={[
        { term: 'Hỗn số', text: 'gồm phần nguyên và phần phân số' },
        { term: 'Phần phân số', text: 'bao giờ cũng bé hơn 1' },
        { term: 'Cách đọc', text: 'đọc phần nguyên, đọc “và”, rồi đọc phần phân số' },
      ]}
      playLabels={LABELS}
    />
  );
}
