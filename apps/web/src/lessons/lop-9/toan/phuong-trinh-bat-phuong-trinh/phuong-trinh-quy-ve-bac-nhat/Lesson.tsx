'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { lin, q, qTex, qUni, times, uni } from '@/lib/alg';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawEquation } from './sketch';

export interface Params {
  form: 'tich' | 'mau';
  a: number;
  b: number;
  c: number;
  d: number;
}

const FORMS = [
  { value: 'tich', label: 'Phương trình tích' },
  { value: 'mau', label: 'Chứa ẩn ở mẫu' },
] as const;
const LABELS = playLabels('Vẽ đồ thị', 'Vẽ tiếp', 'Vẽ lại');

/** Dạng tích cần a, c khác 0; dạng chứa ẩn ở mẫu cần hai tử khác nhau, khác 0 và hai mẫu khác nhau */
function fix(p: Params): Params {
  if (p.form === 'tich') return { ...p, a: p.a || 1, c: p.c || 1 };
  const a = p.a || 1;
  const b = p.b === 0 || p.b === a ? (a === 5 ? 4 : a + 1 || 1) : p.b;
  return { ...p, a, b, d: p.c === p.d ? (p.d === 5 ? 4 : p.d + 1) : p.d };
}

export default function QuyVeBacNhatLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, a, b, c, d } = ex.params;
  const tich = form === 'tich';
  const sim = useSimulation({ total: 3, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;

  const r1 = q(-b, a);
  const r2 = q(-d, c);
  const same = r1.n === r2.n && r1.d === r2.d;
  const K = a - b;
  const R = a * d - b * c;
  const x = q(R, K);
  const roots = tich ? (same ? [r1] : [r1, r2]) : [x];
  const den1 = lin(1, -c);
  const den2 = lin(1, -d);
  const frac = (n: number, den: string) => `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${den}}`;
  const zero = (k: number, m: number, r: string) => (
    <>
      <Step>{`Với $${lin(k, m)} = 0$ ta có ${k === 1 ? '' : `$${lin(k, 0)} = ${-m + 0}$, suy ra `}$x = ${B(show, r)}$.`}</Step>
    </>
  );

  return (
    <LessonLayout
      slug="phuong-trinh-quy-ve-bac-nhat"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          <Rich text={`Giải phương trình $${tich ? `(${lin(a, b)})(${lin(c, d)}) = 0` : `${frac(a, den1)} = ${frac(b, den2)}`}$.`} />
        </p>
      }
      draw={(p: p5) => drawEquation(p, {
        product: tich,
        f: tich ? (t) => a * t + b : (t) => a / (t - c),
        g: tich ? (t) => c * t + d : (t) => b / (t - d),
        names: tich ? [`y = ${uni(lin(a, b))}`, `y = ${uni(lin(c, d))}`] : ['y = vế trái', 'y = vế phải'],
        roots, holes: tich ? [] : [c, d], t: sim.t, done: sim.done,
      })}
      canvasLabel={tich ? 'Đồ thị hai nhân tử bậc nhất cắt trục Ox tại các nghiệm.' : 'Đồ thị hai vế của phương trình cắt nhau tại nghiệm; hai đường nét đứt là giá trị làm mẫu bằng 0.'}
      readout={
        tich
          ? [
              { label: 'Nhân tử thứ nhất', value: uni(lin(a, b)), tone: 'a' },
              { label: 'Nhân tử thứ hai', value: uni(lin(c, d)), tone: 'b' },
              { label: 'Nghiệm', value: show ? roots.map(qUni).join('; ') : '?', tone: 'time' },
            ]
          : [
              { label: 'Điều kiện xác định', value: uni(`x ≠ ${c}; x ≠ ${d}`), tone: 'a' },
              { label: 'Nghiệm', value: show ? qUni(x) : '?', tone: 'time' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="a" label={tich ? 'Hệ số của x (nhân tử 1)' : 'Tử của vế trái'} tone="a" min={-5} max={5} nonZero />
          <ParamField ex={ex} k={tich ? 'b' : 'c'} label={tich ? 'Hệ số tự do (nhân tử 1)' : 'Giá trị làm mẫu vế trái bằng 0'} tone="a" min={tich ? -9 : -5} max={tich ? 9 : 5} />
          <ParamField ex={ex} k={tich ? 'c' : 'b'} label={tich ? 'Hệ số của x (nhân tử 2)' : 'Tử của vế phải'} tone="b" min={-5} max={5} nonZero />
          <ParamField ex={ex} k="d" label={tich ? 'Hệ số tự do (nhân tử 2)' : 'Giá trị làm mẫu vế phải bằng 0'} tone="b" min={tich ? -9 : -5} max={tich ? 9 : 5} />
        </>
      }
      solution={
        tich ? (
          <>
            <Step>{`Tích bằng 0 khi $${lin(a, b)} = 0$ hoặc $${lin(c, d)} = 0$.`}</Step>
            {zero(a, b, qTex(r1))}
            {zero(c, d, qTex(r2))}
            <Answer lead="Vậy phương trình có" show={show} items={[same ? `một nghiệm $x = ${qTex(r1)}$` : `hai nghiệm $x = ${qTex(r1)}$ và $x = ${qTex(r2)}$`]} />
          </>
        ) : (
          <>
            <Step>{`Điều kiện xác định: $x \\ne ${c}$ và $x \\ne ${d}$.`}</Step>
            <Step>Quy đồng mẫu hai vế rồi khử mẫu:</Step>
            <Calc tex={`${times(a, 1, -d)} = ${times(b, 1, -c)}`} />
            <Calc tex={`${lin(a, -a * d)} = ${lin(b, -b * c)}`} />
            {K !== 1 && <Calc tex={`${lin(K, 0)} = ${B(show, String(R))}`} />}
            <Calc tex={`x = ${B(show, qTex(x))}`} />
            <Step>Giá trị này thỏa mãn điều kiện xác định.</Step>
            <Answer lead="Vậy phương trình có nghiệm" show={show} items={[`$x = ${qTex(x)}$`]} />
          </>
        )
      }
      rules={[
        { key: 'tich', term: 'Phương trình tích', text: '$(ax + b)(cx + d) = 0$ khi $ax + b = 0$ hoặc $cx + d = 0$' },
        { key: 'mau', term: 'Chứa ẩn ở mẫu', text: 'tìm điều kiện xác định, quy đồng rồi khử mẫu, giải phương trình, đối chiếu điều kiện' },
        { term: 'Điều kiện xác định', text: 'mọi mẫu thức đều khác 0' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
