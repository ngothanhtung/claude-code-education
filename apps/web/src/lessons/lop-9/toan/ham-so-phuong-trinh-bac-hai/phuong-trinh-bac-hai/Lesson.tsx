'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { drawQuadratic } from '@/lib/draw/quadratic';
import { isSquare, par, quad, roots, surd, surdTex, uni } from '@/lib/alg';
import { fmt, fmtG, isExact } from '@/lib/format';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';

export interface Params {
  form: 'delta' | 'thu-gon';
  a: number;
  b: number;
  c: number;
}

const FORMS = [
  { value: 'delta', label: 'Công thức nghiệm' },
  { value: 'thu-gon', label: 'Công thức nghiệm thu gọn' },
] as const;
const LABELS = playLabels('Vẽ parabol', 'Vẽ tiếp', 'Vẽ lại');

/** Công thức thu gọn dùng khi b chẵn */
const fix = (q: Params): Params => (q.form === 'thu-gon' ? { ...q, b: 2 * Math.trunc(q.b / 2) } : q);

export default function PhuongTrinhBacHaiLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, a, b, c } = ex.params;
  const short = form === 'thu-gon';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const h = b / 2;
  const D = short ? h * h - a * c : b * b - 4 * a * c;
  const name = short ? "\\Delta'" : '\\Delta';
  const nameUni = short ? 'Δ′' : 'Δ';
  const r = roots(a, b, c);
  const n = D < 0 ? 0 : D === 0 ? 1 : 2;
  const top = -(short ? h : b) + 0;
  const den = short ? a : 2 * a;
  const { k, m } = surd(Math.max(0, D));
  const rootD = isSquare(D) ? String(Math.sqrt(D)) : surdTex(k, m);
  const raw = (sign: '+' | '-') => (den === 1 ? `${top} ${sign} ${rootD}` : `\\frac{${top} ${sign} ${rootD}}{${den}}`);
  // khi nghiệm chứa căn đã tối giản thì không viết lại lần hai
  const solved = (i: 0 | 1) => {
    const first = raw(i ? '-' : '+');
    return r!.tex[i] === first ? first : `${first} = ${r!.tex[i]}`;
  };
  const show2 = (x: number) => `${isExact(x) ? '' : '≈ '}${fmtG(x)}`;
  const vals = r ? r.vals.map((x) => x + 0) : [];

  return (
    <LessonLayout
      slug="phuong-trinh-bac-hai"
      sim={sim}
      exercises={ex}
      problem={<p><Rich text={`Giải phương trình $${quad(a, b, c)} = 0$ bằng công thức nghiệm${short ? ' thu gọn' : ''}.`} /></p>}
      draw={(p: p5) => drawQuadratic(p, {
        a, b, c, name: `y = ${uni(quad(a, b, c))}`,
        roots: n === 0 ? null : { vals: n === 1 ? vals.slice(0, 1) : vals, names: vals.map(show2) },
        result: `${nameUni} = ${fmtG(D)} ${D > 0 ? '> 0: hai nghiệm phân biệt' : D === 0 ? ': nghiệm kép' : '< 0: vô nghiệm'}`.replace(' :', ':'),
        t: sim.t, done: sim.done,
      })}
      canvasLabel="Parabol và các điểm chung với trục hoành, hoành độ các điểm đó là nghiệm của phương trình."
      readout={[
        { label: short ? 'Biệt thức thu gọn Δ′' : 'Biệt thức Δ', value: show ? fmtG(D) : '?', tone: 'time' },
        { label: 'Số nghiệm', value: show ? (n === 0 ? 'vô nghiệm' : n === 1 ? 'nghiệm kép' : '2 nghiệm') : '?', tone: 'a' },
        ...(show && n === 0 ? [] : [{ label: 'Nghiệm', value: show ? (n === 1 ? show2(vals[0]) : vals.map(show2).join('; ')) : '?', tone: 'b' as const }]),
      ]}
      forms={formChoice({ legend: 'Cách giải', options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="a" label="Hệ số a" tone="a" min={1} max={5} />
          <ParamField ex={ex} k="b" label="Hệ số b" tone="b" min={-12} max={12} step={short ? 2 : 1} />
          <ParamField ex={ex} k="c" label="Hệ số c" min={-12} max={12} />
        </>
      }
      solution={
        <>
          <Step>{`Ta có $a = ${a}$, $b = ${b}$, $c = ${c}$${short ? `, $b' = ${h}$` : ''}.`}</Step>
          <Calc tex={short
            ? `${name} = b'^2 - ac = ${par(h)}^2 - ${a} \\times ${par(c)} = ${B(show, String(D))}`
            : `${name} = b^2 - 4ac = ${par(b)}^2 - 4 \\times ${a} \\times ${par(c)} = ${B(show, String(D))}`} />
          {!show && <Step>{`Xét dấu của $${name}$ để biết số nghiệm.`}</Step>}
          {show && n === 0 && <Step>{`$${name} < 0$ nên phương trình không có nghiệm.`}</Step>}
          {show && n === 1 && (
            <>
              <Step>{`$${name} = 0$ nên phương trình có nghiệm kép:`}</Step>
              <Calc tex={short ? `x_1 = x_2 = -\\frac{b'}{a} = ${r!.tex[0]}` : `x_1 = x_2 = -\\frac{b}{2a} = ${r!.tex[0]}`} />
            </>
          )}
          {show && n === 2 && (
            <>
              <Step>{`$${name} > 0$ nên phương trình có hai nghiệm phân biệt:`}</Step>
              <Calc tex={`x_1 = ${solved(0)}${r!.exact ? '' : ` \\approx ${fmt(vals[0]).replace(',', '{,}')}`}`} />
              <Calc tex={`x_2 = ${solved(1)}${r!.exact ? '' : ` \\approx ${fmt(vals[1]).replace(',', '{,}')}`}`} />
            </>
          )}
          <Answer
            lead="Vậy phương trình"
            show={show}
            items={[n === 0 ? 'vô nghiệm' : n === 1 ? `có nghiệm kép $x_1 = x_2 = ${r!.tex[0]}$` : `có hai nghiệm $x_1 = ${r!.tex[0]}$, $x_2 = ${r!.tex[1]}$`]}
          />
        </>
      }
      rules={[
        { key: 'delta', term: 'Công thức nghiệm', text: '$\\Delta = b^2 - 4ac$; khi $\\Delta > 0$ thì $x_1 = \\frac{-b + \\sqrt{\\Delta}}{2a}$, $x_2 = \\frac{-b - \\sqrt{\\Delta}}{2a}$' },
        { key: 'thu-gon', term: 'Công thức thu gọn (b = 2b′)', text: "$\\Delta' = b'^2 - ac$; khi $\\Delta' > 0$ thì $x_1 = \\frac{-b' + \\sqrt{\\Delta'}}{a}$, $x_2 = \\frac{-b' - \\sqrt{\\Delta'}}{a}$" },
        { term: 'Số nghiệm', text: '$\\Delta > 0$: hai nghiệm phân biệt; $\\Delta = 0$: nghiệm kép; $\\Delta < 0$: vô nghiệm' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
