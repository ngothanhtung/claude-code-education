'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { par, surd, surdTex, uni } from '@/lib/alg';
import { fmt } from '@/lib/format';
import { B, N } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawCirclePoint } from './sketch';

export interface Params {
  form: 'diem' | 'doi-xung';
  R: number;
  x: number;
  y: number;
}

const FORMS = [
  { value: 'diem', label: 'Vị trí của một điểm' },
  { value: 'doi-xung', label: 'Tính đối xứng' },
] as const;
const LABELS = playLabels('Vẽ hình', 'Vẽ tiếp', 'Vẽ lại');

/** Tìm điểm đối xứng thì M không nằm trên trục tọa độ */
const fix = (q: Params): Params => (q.form === 'doi-xung' ? { ...q, x: q.x || 1, y: q.y || 1 } : q);

export default function MoDauDuongTronLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, R, x, y } = ex.params;
  const sym = form === 'doi-xung';
  const sim = useSimulation({ total: sym ? 3 : 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const d2 = x * x + y * y;
  const { k, m } = surd(d2);
  const whole = m === 1 || d2 === 0;
  const om = Math.sqrt(d2);
  const omTex = surdTex(k, m);
  const omUni = whole ? String(om) : `√${d2}`;
  const cmp = d2 === R * R ? 0 : d2 > R * R ? 1 : -1;
  const sign = ['<', '=', '>'][cmp + 1];
  const where = ['nằm trong', 'nằm trên', 'nằm ngoài'][cmp + 1];
  const point = (a: number, b: number) => `(${a};\\, ${b})`;

  return (
    <LessonLayout
      slug="mo-dau-duong-tron"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          <Rich
            text={sym
              ? `Trong mặt phẳng tọa độ $Oxy$, cho điểm $M${point(x, y)}$ và đường tròn tâm $O$ đi qua $M$. Tìm tọa độ các điểm $A$, $B$, $C$ lần lượt đối xứng với $M$ qua tâm $O$, qua trục $Ox$, qua trục $Oy$. Các điểm đó có nằm trên đường tròn không?`
              : `Trong mặt phẳng tọa độ $Oxy$, cho đường tròn $(O;\\, ${R})$ và điểm $M${point(x, y)}$. Điểm $M$ nằm trong, nằm trên hay nằm ngoài đường tròn?`}
          />
        </p>
      }
      draw={(p: p5) => drawCirclePoint(p, {
        symmetric: sym, R: sym ? om : R, x, y, distance: `OM = ${omUni}`, verdict: `OM ${sign} R: M ${where} đường tròn`, t: sim.t, done: sim.done,
      })}
      canvasLabel={sym ? 'Đường tròn tâm O đi qua M và các điểm đối xứng với M.' : 'Đường tròn tâm O và điểm M trên mặt phẳng tọa độ.'}
      readout={
        sym
          ? [
              { label: 'Đối xứng qua O', value: show ? uni(`(${-x}; ${-y})`) : '?', tone: 'time' },
              { label: 'Đối xứng qua Ox', value: show ? uni(`(${x}; ${-y})`) : '?', tone: 'a' },
              { label: 'Đối xứng qua Oy', value: show ? uni(`(${-x}; ${y})`) : '?', tone: 'plain' },
            ]
          : [
              { label: 'Bán kính R', value: String(R), tone: 'b' },
              { label: 'Khoảng cách OM', value: show ? (whole ? omUni : `≈ ${fmt(om)}`) : '?', tone: 'a' },
              { label: 'Điểm M', value: show ? where : '?', tone: 'time' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          {!sym && <ParamField ex={ex} k="R" label="Bán kính R" tone="b" min={1} max={6} />}
          <ParamField ex={ex} k="x" label="Hoành độ của M" tone="a" min={sym ? -4 : -7} max={sym ? 4 : 7} nonZero={sym} />
          <ParamField ex={ex} k="y" label="Tung độ của M" tone="a" min={sym ? -4 : -5} max={sym ? 4 : 5} nonZero={sym} />
        </>
      }
      solution={
        sym ? (
          <>
            <Step>{`Đối xứng qua $O$ thì hoành độ và tung độ đều đổi dấu: $A${B(show, point(-x, -y))}$.`}</Step>
            <Step>{`Đối xứng qua $Ox$ thì tung độ đổi dấu: $B${B(show, point(x, -y))}$.`}</Step>
            <Step>{`Đối xứng qua $Oy$ thì hoành độ đổi dấu: $C${B(show, point(-x, y))}$.`}</Step>
            <Step>Khoảng cách từ mỗi điểm đến tâm:</Step>
            <Calc tex={`OA = OB = OC = OM = \\sqrt{${par(x)}^2 + ${par(y)}^2} = ${B(show, omTex)}`} />
            <Answer lead="Vậy ba điểm A, B, C" show={show} items={['đều nằm trên đường tròn']} />
          </>
        ) : (
          <>
            <Step>Khoảng cách từ M đến tâm O:</Step>
            <Calc tex={`OM = \\sqrt{${par(x)}^2 + ${par(y)}^2} = \\sqrt{${B(show, String(d2))}}${show && whole ? ` = ${N(om)}` : ''}`} />
            <Step>{`Bán kính $R = ${R} = \\sqrt{${R * R}}$. So sánh:`}</Step>
            <Calc tex={`OM ${B(show, sign)} R`} />
            <Answer lead="Vậy điểm M" show={show} items={[`${where} đường tròn`]} />
          </>
        )
      }
      rules={[
        { term: 'Đường tròn tâm O bán kính R', text: 'gồm tất cả các điểm cách O một khoảng bằng R' },
        { key: 'diem', term: 'Vị trí của điểm M', text: '$OM < R$: nằm trong; $OM = R$: nằm trên; $OM > R$: nằm ngoài đường tròn' },
        { key: 'doi-xung', term: 'Tính đối xứng', text: 'tâm của đường tròn là tâm đối xứng; mỗi đường thẳng đi qua tâm là một trục đối xứng' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
