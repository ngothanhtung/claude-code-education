'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { RangeField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Tex } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { FR, f5, readFraction } from '@/lib/num5';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawDecimalFraction } from './sketch';

type Form = 'nhan' | 'chia';

export interface Params {
  form: Form;
  a: number;
  b: number;
  /** số lần nhân hoặc chia; dạng "nhan" suy ra từ b */
  k: number;
}

const FORMS = [
  { value: 'nhan', label: 'Nhân cả tử số và mẫu số' },
  { value: 'chia', label: 'Chia cả tử số và mẫu số' },
] as const;

const SMALL = [2, 4, 5, 20, 25, 50].map((b) => ({ value: b, label: String(b) }));
const TARGET = [10, 100].map((b) => ({ value: b, label: String(b) }));
const TIMES = [2, 3, 4, 5, 6].map((k) => ({ value: k, label: String(k) }));

/** Mẫu số thập phân nhỏ nhất (10 hoặc 100) chia hết cho b */
const targetOf = (b: number) => (10 % b === 0 ? 10 : 100);

function fix(q: Params): Params {
  if (q.form === 'nhan') {
    const b = SMALL.some((o) => o.value === q.b) ? q.b : 5;
    return { ...q, b, a: Math.min(q.a, b - 1), k: targetOf(b) / b };
  }
  const b = q.b === 100 ? 100 : 10;
  return { ...q, b, a: Math.min(q.a, b - 1), k: q.k > 6 ? 4 : q.k };
}

const LIST = EXERCISES.map(fix);
const LABELS = playLabels('Chia ô', 'Chia tiếp', 'Xem lại');

export default function PhanSoThapPhanLesson() {
  const ex = useExercises(LIST, fix);
  const { form, a, b, k } = ex.params;
  const split = form === 'nhan';
  const sim = useSimulation({ total: 1, defaultDuration: 4, resetOn: ex.params });
  const show = sim.revealed;

  const [n0, d0] = split ? [a, b] : [a * k, b * k];
  const [n1, d1] = split ? [a * k, b * k] : [a, b];
  const op = split ? '\\times' : '\\chiaTH';

  return (
    <LessonLayout
      slug="phan-so-thap-phan"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          Viết phân số <Tex src={FR(n0, d0)} /> thành phân số thập phân có mẫu số là {d1}.
        </p>
      }
      draw={(p: p5) => drawDecimalFraction(p, { split, a, b, k, t: sim.t, done: sim.done })}
      canvasLabel={`Hình chữ nhật chia thành ${n0 === a ? b : b * k} phần, đổi thành ${d1} phần; phần tô màu giữ nguyên.`}
      readout={[
        { label: 'Phân số đã cho', value: `${f5(n0)}/${f5(d0)}`, tone: 'a' },
        { label: split ? 'Nhân cả tử và mẫu với' : 'Chia cả tử và mẫu cho', value: String(k), tone: 'time' },
        { label: 'Phân số thập phân', value: show ? `${n1}/${d1}` : `?/${d1}`, tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm(f === 'nhan' ? { form: f, a: 3, b: 5 } : { form: f, a: 7, b: 10, k: 3 }) })}
      mode={
        split ? (
          <Segmented name="b" legend="Mẫu số" options={SMALL} value={b} onChange={(v) => ex.edit({ b: v })} />
        ) : (
          <>
            <Segmented name="b" legend="Mẫu số cần có" options={TARGET} value={b} onChange={(v) => ex.edit({ b: v })} />
            <Segmented name="k" legend="Cùng chia cho" options={TIMES} value={k} onChange={(v) => ex.edit({ k: v })} />
          </>
        )
      }
      fields={
        <RangeField id="sA" label="Tử số" tone="a" min={1} max={b - 1} step={1} value={a} display={String(n0)} onChange={(v) => ex.edit({ a: v })} />
      }
      solution={
        <>
          <Step>{split ? `Ta có $${b} \\times ${k} = ${d1}$ nên nhân cả tử số và mẫu số với ${k}:` : `Ta có $${d0} \\chiaTH ${k} = ${d1}$ nên chia cả tử số và mẫu số cho ${k}:`}</Step>
          <Calc tex={`${FR(n0, d0)} = \\frac{${n0} ${op} ${k}}{${d0} ${op} ${k}} = ${FR(B(show, String(n1)), d1)}`} />
          {show && <Step>{`Đọc là: ${readFraction(n1, d1)}.`}</Step>}
          <Answer show={show} items={[`$${FR(n1, d1)}$`]} />
        </>
      }
      rules={[
        { term: 'Phân số thập phân', text: 'phân số có mẫu số là 10; 100; 1 000;…' },
        { key: 'nhan', term: 'Tìm phân số thập phân bằng phép nhân', text: 'tìm một số nhân với mẫu số để được 10; 100; 1 000;…, rồi nhân cả tử số và mẫu số với số đó' },
        { key: 'chia', term: 'Tìm phân số thập phân bằng phép chia', text: 'chia cả tử số và mẫu số cho cùng một số để mẫu số còn 10; 100; 1 000;…' },
        { term: 'Đọc', text: `$${FR(3, 10)}$ đọc là ${readFraction(3, 10)}` },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
