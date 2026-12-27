'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { par, q, qTex, qUni, qVal } from '@/lib/alg';
import { fmtG } from '@/lib/format';
import { B, N } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawParabola } from './sketch';

export interface Params {
  form: 'do-thi' | 'tim-a';
  a: number;
  x0: number;
  y0: number;
}

const FORMS = [
  { value: 'do-thi', label: 'Vẽ đồ thị' },
  { value: 'tim-a', label: 'Tìm hệ số a' },
] as const;
const LABELS = playLabels('Vẽ parabol', 'Vẽ tiếp', 'Vẽ lại');

export default function HamSoBacHaiLesson() {
  const ex = useExercises(EXERCISES);
  const { form, x0, y0 } = ex.params;
  const find = form === 'tim-a';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  // a nhập theo bước 0,25 nên luôn là phân số có mẫu 4
  const aq = find ? q(y0, x0 * x0) : q(Math.round(ex.params.a * 4), 4);
  const a = qVal(aq);
  const ax = (tex: string) => (tex === '1' ? '' : tex === '-1' ? '-' : tex);
  const fn = `y = ${ax(qTex(aq))}x^2`;
  const uq = qUni(aq);
  const fnUni = `y = ${uq === '1' ? '' : uq === '−1' ? '−' : aq.d === 1 ? uq : `(${uq})`}x²`;
  const xs = [-2, -1, 0, 1, 2];
  const side = a > 0 ? 'trên' : 'dưới';

  return (
    <LessonLayout
      slug="ham-so-bac-hai"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          <Rich
            text={find
              ? `Biết đồ thị của hàm số $y = ax^2$ $(a \\ne 0)$ đi qua điểm $M(${x0};\\, ${y0})$. Tìm hệ số $a$ và cho biết đồ thị nằm phía trên hay phía dưới trục hoành.`
              : `Lập bảng giá trị và vẽ đồ thị của hàm số $${fn}$.`}
          />
        </p>
      }
      draw={(p: p5) => drawParabola(p, { a, point: find ? [x0, y0] : null, name: fnUni, t: sim.t, done: sim.done })}
      canvasLabel="Parabol có đỉnh là gốc tọa độ O và trục đối xứng là trục tung."
      readout={[
        { label: 'Hệ số a', value: find && !show ? '?' : uq, tone: 'a' },
        find ? { label: 'Điểm đã cho', value: `(${fmtG(x0)}; ${fmtG(y0)})`, tone: 'b' as const } : { label: 'Đỉnh', value: '(0; 0)', tone: 'b' as const },
        { label: 'So với trục Ox', value: show ? `phía ${side}` : '?', tone: 'time' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        find ? (
          <>
            <ParamField ex={ex} k="x0" label="Hoành độ của M" tone="b" min={-4} max={4} nonZero />
            <ParamField ex={ex} k="y0" label="Tung độ của M" tone="b" min={-16} max={16} nonZero />
          </>
        ) : (
          <ParamField ex={ex} k="a" label="Hệ số a" tone="a" min={-3} max={3} step={0.25} nonZero />
        )
      }
      solution={
        find ? (
          <>
            <Step>{`Đồ thị đi qua $M(${x0};\\, ${y0})$ nên thay $x = ${x0}$, $y = ${y0}$ vào $y = ax^2$:`}</Step>
            <Calc tex={`${y0} = a \\times ${par(x0)}^2 \\text{ hay } ${x0 * x0 === 1 ? '' : x0 * x0}a = ${y0}`} />
            <Calc tex={`a = ${B(show, qTex(aq))}`} />
            {show && <Step>{`Vì $a ${a > 0 ? '>' : '<'} 0$ nên đồ thị nằm phía ${side} trục hoành.`}</Step>}
            <Answer show={show} items={[`$a = ${qTex(aq)}$`, `phía ${side} trục hoành`]} />
          </>
        ) : (
          <>
            <Step>Bảng giá trị:</Step>
            <Calc tex={`x:\\quad ${xs.join(';\\quad ')}`} />
            <Calc tex={`y:\\quad ${xs.map((x) => B(show, N(a * x * x))).join(';\\quad ')}`} />
            <Step>Đánh dấu các điểm có tọa độ trong bảng rồi nối lại, ta được một parabol.</Step>
            <Answer lead="Đồ thị là parabol đỉnh O," show={show} items={[`trục đối xứng Oy, nằm phía ${side} trục hoành`]} />
          </>
        )
      }
      rules={[
        { term: 'Đồ thị hàm số y = ax²', text: 'parabol có đỉnh là gốc tọa độ $O$ và trục đối xứng là trục $Oy$' },
        { key: 'duong', term: 'Khi a > 0', text: 'đồ thị nằm phía trên trục hoành, $O$ là điểm thấp nhất' },
        { key: 'am', term: 'Khi a < 0', text: 'đồ thị nằm phía dưới trục hoành, $O$ là điểm cao nhất' },
      ]}
      activeRule={a > 0 ? 'duong' : 'am'}
      playLabels={LABELS}
    />
  );
}
