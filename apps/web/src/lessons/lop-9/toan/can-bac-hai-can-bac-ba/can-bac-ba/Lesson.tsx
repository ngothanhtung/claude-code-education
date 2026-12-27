'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { lin, par, uni } from '@/lib/alg';
import { fmtG, isExact } from '@/lib/format';
import { B, N, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawCube, drawCubeRoot } from './sketch';

export interface Params {
  form: 'canh' | 'gia-tri';
  V: number;
  a: number;
  b: number;
  x: number;
}

const FORMS = [
  { value: 'canh', label: 'Cạnh của hình lập phương' },
  { value: 'gia-tri', label: 'Giá trị của căn thức' },
] as const;
const STACK = playLabels('Xếp từng lớp', 'Xếp tiếp', 'Xếp lại');
const GRAPH = playLabels('Vẽ đồ thị', 'Vẽ tiếp', 'Vẽ lại');

export default function CanBacBaLesson() {
  const ex = useExercises(EXERCISES);
  const { form, V, a, b, x } = ex.params;
  const canh = form === 'canh';
  const sim = useSimulation({ total: canh ? 1 : 2, defaultDuration: 5, resetOn: ex.params });
  const show = sim.revealed;

  const inside = canh ? V : a * x + b;
  const root = Math.cbrt(inside);
  const exact = isExact(root);
  const rootText = `${exact ? '' : '≈ '}${fmtG(root)}`;
  const reason = exact && show && <Step>{`Vì $${par(root)}^3 = ${N(inside)}$.`}</Step>;

  return (
    <LessonLayout
      slug="can-bac-ba"
      sim={sim}
      exercises={ex}
      problem={
        canh ? (
          <p>
            Một khối gỗ hình lập phương có thể tích <Num tone="t">{V} cm³</Num>. Tính độ dài cạnh của khối gỗ{exact ? '' : ' (làm tròn đến hàng phần trăm)'}.
          </p>
        ) : (
          <p><Rich text={`Tính giá trị của căn thức $\\sqrt[3]{${lin(a, b)}}$ tại $x = ${x}$${exact ? '' : ' (làm tròn đến hàng phần trăm)'}.`} /></p>
        )
      }
      draw={(p: p5) => canh
        ? drawCube(p, { V, edge: root, edgeText: rootText, t: sim.t, done: sim.done })
        : drawCubeRoot(p, { a, b, x, name: `y = ∛(${uni(lin(a, b))})`, result: rootText, t: sim.t, done: sim.done })}
      canvasLabel={canh ? 'Hình lập phương được xếp từng lớp cao 1 cm.' : 'Đồ thị của căn thức bậc ba và điểm ứng với giá trị x đã cho.'}
      readout={
        canh
          ? [
              { label: 'Thể tích', value: `${V} cm³`, tone: 'time' },
              { label: 'Cạnh', value: show ? `${rootText} cm` : '? cm', tone: 'a' },
            ]
          : [
              { label: 'Giá trị của x', value: fmtG(x), tone: 'b' },
              { label: 'Dưới dấu căn', value: show ? fmtG(inside) : '?', tone: 'a' },
              { label: 'Giá trị căn thức', value: show ? rootText : '?', tone: 'time' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        canh ? (
          <ParamField ex={ex} k="V" label="Thể tích" min={1} max={1000} unit="cm³" />
        ) : (
          <>
            <ParamField ex={ex} k="a" label="Hệ số của x" tone="a" min={-5} max={5} nonZero />
            <ParamField ex={ex} k="b" label="Hệ số tự do" tone="a" min={-12} max={12} />
            <ParamField ex={ex} k="x" label="Giá trị của x" tone="b" min={-8} max={8} />
          </>
        )
      }
      solution={
        canh ? (
          <>
            <Step>{`Gọi $x$ (cm) là độ dài cạnh khối gỗ, $x > 0$. Ta có $x^3 = ${V}$.`}</Step>
            <Calc tex={`x = \\sqrt[3]{${V}} ${eq(exact)} ${B(show, N(root))}`} />
            {reason}
            <Answer show={show} items={[`$${exact ? '' : '\\approx '}${N(root)}${u('cm')}$`]} />
          </>
        ) : (
          <>
            <Step>{`Tại $x = ${x}$, biểu thức dưới dấu căn bằng:`}</Step>
            <Calc tex={`${a === 1 ? '' : a === -1 ? '-' : `${a} \\times `}${par(x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${B(show, String(inside))}`} />
            <Calc tex={`\\sqrt[3]{${B(show, String(inside))}} ${eq(exact)} ${B(show, N(root))}`} />
            {reason}
            <Answer show={show} items={[`$${exact ? '' : '\\approx '}${N(root)}$`]} />
          </>
        )
      }
      rules={[
        { key: 'canh', term: 'Căn bậc ba', text: 'căn bậc ba của số thực $a$ là số thực $x$ sao cho $x^3 = a$' },
        { key: 'gia-tri', term: 'Căn thức bậc ba', text: '$\\sqrt[3]{A}$ xác định khi $A$ xác định, kể cả khi $A < 0$' },
        { term: 'Tính chất', text: '$(\\sqrt[3]{A})^3 = \\sqrt[3]{A^3} = A$' },
      ]}
      activeRule={form}
      playLabels={canh ? STACK : GRAPH}
    />
  );
}
