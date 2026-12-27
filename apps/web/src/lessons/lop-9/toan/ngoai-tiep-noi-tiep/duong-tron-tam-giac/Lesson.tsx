'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { q, surd } from '@/lib/alg';
import { fmt, isExact, round2 } from '@/lib/format';
import { B, N, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawTriangleCircles } from './sketch';

export interface Params {
  form: 'vuong' | 'deu';
  a: number;
  b: number;
  c: number;
}

const FORMS = [
  { value: 'vuong', label: 'Tam giác vuông' },
  { value: 'deu', label: 'Tam giác đều' },
] as const;
const LABELS = playLabels('Dựng hai đường tròn', 'Dựng tiếp', 'Dựng lại');

/** (n/d)√3 viết thành một phân số */
const root3 = (n: number, d: number) => {
  const f = q(n, d);
  const top = `${f.n === 1 ? '' : f.n}\\sqrt{3}`;
  return f.d === 1 ? top : `\\frac{${top}}{${f.d}}`;
};

export default function DuongTronTamGiacLesson() {
  const ex = useExercises(EXERCISES);
  const { form, a, b, c } = ex.params;
  const right = form === 'vuong';
  const sim = useSimulation({ total: 2, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;

  // tam giác vuông: BC làm tròn 2 chữ số rồi dùng tiếp, như khi viết vào vở
  const bc2 = b * b + c * c;
  const { m } = surd(bc2);
  const whole = m === 1;
  const bc = whole ? Math.sqrt(bc2) : round2(Math.sqrt(bc2));
  const R = right ? bc / 2 : (a * Math.sqrt(3)) / 3;
  const area = (b * c) / 2;
  const per = round2(b + c + bc);
  const r = right ? (2 * area) / per : (a * Math.sqrt(3)) / 6;
  const eR = right && whole && isExact(R);
  const er = right && whole && isExact(r);
  const cm = (x: number, exact: boolean) => `${exact ? '=' : '≈'} ${fmt(x)} cm`;
  const read = (x: number, exact: boolean) => (show ? `${exact ? '' : '≈ '}${fmt(x)} cm` : '? cm');

  return (
    <LessonLayout
      slug="duong-tron-tam-giac"
      sim={sim}
      exercises={ex}
      problem={
        right ? (
          <p>
            Cho tam giác ABC vuông tại A có <Num tone="b">AB = {c} cm</Num>, <Num tone="a">AC = {b} cm</Num>. Tính bán kính R của đường tròn ngoại tiếp và bán kính r của
            đường tròn nội tiếp tam giác{eR && er ? '' : ' (làm tròn đến hàng phần trăm)'}.
          </p>
        ) : (
          <p>
            Cho tam giác đều ABC có cạnh <Num tone="t">{a} cm</Num>. Tính bán kính R của đường tròn ngoại tiếp và bán kính r của đường tròn nội tiếp tam giác.
          </p>
        )
      }
      draw={(p: p5) => drawTriangleCircles(p, {
        pts: right ? [[0, 0], [c, 0], [0, b]] : [[a / 2, (a * Math.sqrt(3)) / 2], [0, 0], [a, 0]],
        right, sides: right ? { ab: `${c} cm`, bc: show ? `${whole ? '' : '≈ '}${fmt(bc)} cm` : '? cm', ca: `${b} cm` } : { ab: '', bc: `${a} cm`, ca: '' },
        R: cm(R, eR), r: cm(r, er), t: sim.t, done: sim.done,
      })}
      canvasLabel="Tam giác với đường tròn ngoại tiếp đi qua ba đỉnh và đường tròn nội tiếp tiếp xúc với ba cạnh."
      readout={[
        { label: right ? 'Cạnh huyền BC' : 'Cạnh tam giác', value: right ? read(bc, whole) : `${a} cm`, tone: 'time' },
        { label: 'Bán kính ngoại tiếp R', value: read(R, eR), tone: 'a' },
        { label: 'Bán kính nội tiếp r', value: read(r, er), tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        right ? (
          <>
            <ParamField ex={ex} k="c" label="Cạnh AB" tone="b" min={3} max={20} unit="cm" />
            <ParamField ex={ex} k="b" label="Cạnh AC" tone="a" min={3} max={20} unit="cm" />
          </>
        ) : (
          <ParamField ex={ex} k="a" label="Cạnh tam giác đều" min={2} max={24} unit="cm" />
        )
      }
      solution={
        right ? (
          <>
            <Step>Áp dụng định lí Pythagore cho tam giác ABC vuông tại A:</Step>
            <Calc tex={`BC = \\sqrt{${c}^2 + ${b}^2} = \\sqrt{${B(show, String(bc2))}} ${eq(whole)} ${B(show, N(bc))}\\;(\\text{cm})`} />
            <Step>Tâm đường tròn ngoại tiếp là trung điểm của cạnh huyền BC:</Step>
            <Calc tex={`R = \\frac{BC}{2} ${eq(eR)} ${B(show, N(R))}\\;(\\text{cm})`} />
            <Step>Gọi I là tâm đường tròn nội tiếp. Diện tích tam giác ABC bằng tổng diện tích ba tam giác IAB, IBC, ICA:</Step>
            <Calc tex={`\\frac{AB \\times AC}{2} = \\frac{r \\times (AB + BC + CA)}{2}`} />
            <Calc tex={`r = \\frac{AB \\times AC}{AB + BC + CA} ${eq(whole)} \\frac{${c} \\times ${b}}{${B(show, N(per))}} ${eq(er)} ${B(show, N(r))}\\;(\\text{cm})`} />
            <Answer show={show} items={[`$R ${eq(eR)} ${N(R)}${u('cm')}$`, `$r ${eq(er)} ${N(r)}${u('cm')}$`]} />
          </>
        ) : (
          <>
            <Step>Trong tam giác đều, tâm đường tròn ngoại tiếp và nội tiếp trùng nhau tại trọng tâm.</Step>
            <Step>Bán kính đường tròn ngoại tiếp:</Step>
            <Calc tex={`R = \\frac{a\\sqrt{3}}{3} = \\frac{${a}\\sqrt{3}}{3}${show ? `${a % 3 === 0 ? ` = ${root3(a, 3)}` : ''} \\approx ${N(R)}` : ' = \\blank'}\\;(\\text{cm})`} />
            <Step>Bán kính đường tròn nội tiếp:</Step>
            <Calc tex={`r = \\frac{a\\sqrt{3}}{6} = \\frac{${a}\\sqrt{3}}{6}${show ? `${q(a, 6).d === 6 ? '' : ` = ${root3(a, 6)}`} \\approx ${N(r)}` : ' = \\blank'}\\;(\\text{cm})`} />
            <Answer show={show} items={[`$R = ${root3(a, 3)}${u('cm')}$`, `$r = ${root3(a, 6)}${u('cm')}$`]} />
          </>
        )
      }
      rules={[
        { term: 'Đường tròn ngoại tiếp', text: 'đi qua ba đỉnh; tâm là giao điểm ba đường trung trực' },
        { term: 'Đường tròn nội tiếp', text: 'tiếp xúc với ba cạnh; tâm là giao điểm ba đường phân giác' },
        { key: 'vuong', term: 'Tam giác vuông', text: 'tâm đường tròn ngoại tiếp là trung điểm cạnh huyền, $R$ bằng nửa cạnh huyền' },
        { key: 'deu', term: 'Tam giác đều cạnh a', text: '$R = \\frac{a\\sqrt{3}}{3}$; $r = \\frac{a\\sqrt{3}}{6}$' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
