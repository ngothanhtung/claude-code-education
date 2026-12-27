'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { subs, sum } from '@/lib/alg';
import { fmtG } from '@/lib/format';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawPair } from './sketch';

export interface Params {
  form: 'pt' | 'he';
  a1: number;
  b1: number;
  c1: number;
  a2: number;
  b2: number;
  c2: number;
  x0: number;
  y0: number;
}

const FORMS = [
  { value: 'pt', label: 'Nghiệm của phương trình' },
  { value: 'he', label: 'Nghiệm của hệ' },
] as const;
const LABELS = playLabels('Vẽ hình', 'Vẽ tiếp', 'Vẽ lại');

export default function KhaiNiemHeLesson() {
  const ex = useExercises(EXERCISES);
  const { form, a1, b1, c1, a2, b2, c2, x0, y0 } = ex.params;
  const he = form === 'he';
  const sim = useSimulation({ total: 2, defaultDuration: 5, resetOn: ex.params });
  const show = sim.revealed;
  const v1 = a1 * x0 + b1 * y0;
  const v2 = a2 * x0 + b2 * y0;
  const ok = he ? [v1 === c1, v2 === c2] : [v1 === c1];
  const all = ok.every(Boolean);
  const eq1 = `${sum([[a1, 'x'], [b1, 'y']])} = ${c1}`;
  const eq2 = `${sum([[a2, 'x'], [b2, 'y']])} = ${c2}`;
  const target = he ? 'hệ phương trình' : 'phương trình';
  const check = (a: number, b: number, c: number, v: number) => `${subs([[a, x0], [b, y0]])} = ${B(show, String(v))}${show ? (v === c ? '' : ` \\ne ${c}`) : ''}`;

  return (
    <LessonLayout
      slug="khai-niem-he-phuong-trinh"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          <Rich text={he ? `Cho hệ phương trình $\\begin{cases} ${eq1} \\\\ ${eq2} \\end{cases}$. ` : `Cho phương trình $${eq1}$. `} />
          <Rich text={`Cặp số $(${x0};\\, ${y0})$ có là nghiệm của ${target} đó không?`} />
        </p>
      }
      draw={(p: p5) => drawPair(p, { lines: [{ a: a1, b: b1, c: c1 }, ...(he ? [{ a: a2, b: b2, c: c2 }] : [])], x0, y0, ok, t: sim.t, done: sim.done })}
      canvasLabel="Đường thẳng biểu diễn các nghiệm của phương trình và điểm biểu diễn cặp số đã cho."
      readout={[
        { label: 'Cặp số', value: `(${fmtG(x0)}; ${fmtG(y0)})`, tone: 'time' },
        { label: 'Vế trái phương trình 1', value: show ? fmtG(v1) : '?', sub: `vế phải: ${fmtG(c1)}`, tone: 'a' },
        ...(he ? [{ label: 'Vế trái phương trình 2', value: show ? fmtG(v2) : '?', sub: `vế phải: ${fmtG(c2)}`, tone: 'b' as const }] : []),
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="x0" label="Giá trị của x" min={-6} max={6} />
          <ParamField ex={ex} k="y0" label="Giá trị của y" min={-4} max={4} />
          <ParamField ex={ex} k="c1" label="Vế phải phương trình 1" tone="a" min={-9} max={9} />
          {he && <ParamField ex={ex} k="c2" label="Vế phải phương trình 2" tone="b" min={-9} max={9} />}
        </>
      }
      solution={
        <>
          <Step>{`Thay $x = ${x0}$, $y = ${y0}$ vào vế trái của phương trình${he ? ' thứ nhất' : ''}:`}</Step>
          <Calc tex={check(a1, b1, c1, v1)} />
          {he && (
            <>
              <Step>Thay vào vế trái của phương trình thứ hai:</Step>
              <Calc tex={check(a2, b2, c2, v2)} />
            </>
          )}
          {show && <Step>{all ? `Cặp số thỏa mãn ${he ? 'cả hai phương trình' : 'phương trình'}.` : `Cặp số không thỏa mãn phương trình${he ? (ok[0] ? ' thứ hai' : ' thứ nhất') : ''}.`}</Step>}
          <Answer lead={`Vậy cặp số $(${x0};\\, ${y0})$`} show={show} items={[`${all ? 'là' : 'không là'} nghiệm của ${target}`]} />
        </>
      }
      rules={[
        { key: 'pt', term: 'Phương trình bậc nhất hai ẩn', text: '$ax + by = c$ với $a \\ne 0$ hoặc $b \\ne 0$' },
        { term: 'Nghiệm của phương trình', text: 'cặp số $(x_0;\\, y_0)$ thỏa mãn $ax_0 + by_0 = c$' },
        { key: 'he', term: 'Nghiệm của hệ', text: 'cặp số là nghiệm chung của cả hai phương trình' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
