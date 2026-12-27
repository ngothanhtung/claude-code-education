'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { drawQuadratic } from '@/lib/draw/quadratic';
import { par, q, qTex, qUni, quad, roots, uni } from '@/lib/alg';
import { fmtG, isExact } from '@/lib/format';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawSumProduct } from './sketch';

export interface Params {
  form: 'tong-tich' | 'hai-so';
  a: number;
  b: number;
  c: number;
  S: number;
  P: number;
}

const FORMS = [
  { value: 'tong-tich', label: 'Tổng và tích hai nghiệm' },
  { value: 'hai-so', label: 'Tìm hai số biết tổng và tích' },
] as const;
const GRAPH = playLabels('Vẽ parabol', 'Vẽ tiếp', 'Vẽ lại');
const AREA = playLabels('Tìm hai số', 'Tìm tiếp', 'Tìm lại');

/** Phương trình phải có nghiệm: b² ≥ 4ac, S² ≥ 4P */
const fix = (s: Params): Params => ({ ...s, c: Math.min(s.c, Math.floor((s.b * s.b) / (4 * s.a))), P: Math.min(s.P, Math.floor((s.S * s.S) / 4)) });

export default function VieteLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, a, b, c, S, P } = ex.params;
  const known = form === 'tong-tich';
  const sim = useSimulation({ total: known ? 2 : 1, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const sum = q(-b, a);
  const prod = q(c, a);
  // x₁² + x₂² = (b² − 2ac) / a²
  const squares = q(b * b - 2 * a * c, a * a);
  const delta = b * b - 4 * a * c;
  const r = roots(a, b, c)!;
  const two = roots(1, -S, P)!;
  const D = S * S - 4 * P;
  const val = (x: number) => `${isExact(x) ? '' : '≈ '}${fmtG(x)}`;

  return (
    <LessonLayout
      slug="dinh-li-viete"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          <Rich
            text={known
              ? `Không giải phương trình $${quad(a, b, c)} = 0$, hãy tính tổng, tích hai nghiệm $x_1$, $x_2$ và giá trị của biểu thức $A = x_1^2 + x_2^2$.`
              : `Tìm hai số biết tổng của chúng bằng ${S}, tích của chúng bằng ${P}.`}
          />
        </p>
      }
      draw={(p: p5) => known
        ? drawQuadratic(p, {
            a, b, c, name: `y = ${uni(quad(a, b, c))}`,
            roots: { vals: delta === 0 ? [r.vals[0]] : r.vals, names: ['x₁', 'x₂'] },
            axisLabel: `Trục đối xứng: x = ${qUni(q(-b, 2 * a))}`,
            result: `x₁ + x₂ = ${qUni(sum)};  x₁x₂ = ${qUni(prod)}`, t: sim.t, done: sim.done,
          })
        : drawSumProduct(p, { S, P, big: two.vals[0], small: two.vals[1], names: [val(two.vals[0]), val(two.vals[1])], t: sim.t, done: sim.done })}
      canvasLabel={known ? 'Parabol cắt trục hoành tại hai nghiệm đối xứng nhau qua trục đối xứng.' : 'Hình chữ nhật có tổng hai cạnh không đổi, diện tích thay đổi.'}
      readout={
        known
          ? [
              { label: 'Tổng hai nghiệm', value: show ? qUni(sum) : '?', tone: 'a' },
              { label: 'Tích hai nghiệm', value: show ? qUni(prod) : '?', tone: 'b' },
              { label: 'x₁² + x₂²', value: show ? qUni(squares) : '?', tone: 'time' },
            ]
          : [
              { label: 'Tổng', value: String(S), tone: 'a' },
              { label: 'Tích', value: String(P), tone: 'b' },
              { label: 'Hai số', value: show ? `${val(two.vals[0])}; ${val(two.vals[1])}` : '?', tone: 'time' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        known ? (
          <>
            <ParamField ex={ex} k="a" label="Hệ số a" tone="a" min={1} max={5} />
            <ParamField ex={ex} k="b" label="Hệ số b" tone="b" min={-12} max={12} />
            <ParamField ex={ex} k="c" label="Hệ số c" min={-12} max={Math.min(12, Math.floor((b * b) / (4 * a)))} />
          </>
        ) : (
          <>
            <ParamField ex={ex} k="S" label="Tổng hai số" tone="a" min={4} max={30} />
            <ParamField ex={ex} k="P" label="Tích hai số" tone="b" min={1} max={Math.floor((S * S) / 4)} />
          </>
        )
      }
      solution={
        known ? (
          <>
            <Step>{`Ta có $\\Delta = ${par(b)}^2 - 4 \\times ${a} \\times ${par(c)} = ${B(show, String(delta))} ${delta > 0 ? '>' : '\\ge'} 0$ nên phương trình có hai nghiệm${delta > 0 ? ' phân biệt' : ''}.`}</Step>
            <Step>Theo định lí Viète:</Step>
            <Calc tex={`x_1 + x_2 = -\\frac{b}{a} = ${B(show, qTex(sum))};\\quad x_1x_2 = \\frac{c}{a} = ${B(show, qTex(prod))}`} />
            <Step>Biến đổi biểu thức theo tổng và tích:</Step>
            <Calc tex={`A = x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2`} />
            <Calc tex={`A = ${B(show, `${sum.d === 1 && sum.n >= 0 ? qTex(sum) : `\\left(${qTex(sum)}\\right)`}^2 - 2 \\times ${prod.n < 0 ? `\\left(${qTex(prod)}\\right)` : qTex(prod)}`)} = ${B(show, qTex(squares))}`} />
            <Answer show={show} items={[`$x_1 + x_2 = ${qTex(sum)}$`, `$x_1x_2 = ${qTex(prod)}$`, `$A = ${qTex(squares)}$`]} />
          </>
        ) : (
          <>
            <Step>Hai số cần tìm là hai nghiệm của phương trình:</Step>
            <Calc tex={`${quad(1, -S, P)} = 0`} />
            <Calc tex={`\\Delta = (-${S})^2 - 4 \\times 1 \\times ${P} = ${B(show, String(D))}`} />
            <Calc tex={D === 0 ? `x_1 = x_2 = ${B(show, two.tex[0])}` : `x_1 = ${B(show, two.tex[0])};\\quad x_2 = ${B(show, two.tex[1])}`} />
            <Answer lead="Hai số cần tìm là" show={show} items={[`$${two.tex[0]}$ và $${two.tex[1]}$`]} />
          </>
        )
      }
      rules={[
        { key: 'tong-tich', term: 'Định lí Viète', text: 'nếu $x_1$, $x_2$ là hai nghiệm của $ax^2 + bx + c = 0$ thì $x_1 + x_2 = -\\frac{b}{a}$, $x_1x_2 = \\frac{c}{a}$' },
        { term: 'Nhẩm nghiệm', text: 'nếu $a + b + c = 0$ thì $x_1 = 1$, $x_2 = \\frac{c}{a}$; nếu $a - b + c = 0$ thì $x_1 = -1$, $x_2 = -\\frac{c}{a}$' },
        { key: 'hai-so', term: 'Hai số có tổng S, tích P', text: 'là hai nghiệm của $x^2 - Sx + P = 0$, với $S^2 - 4P \\ge 0$' },
      ]}
      activeRule={form}
      playLabels={known ? GRAPH : AREA}
    />
  );
}
