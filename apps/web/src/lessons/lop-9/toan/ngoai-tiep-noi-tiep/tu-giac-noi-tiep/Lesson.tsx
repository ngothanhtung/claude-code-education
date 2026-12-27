'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { surd, surdTex } from '@/lib/alg';
import { fmt } from '@/lib/format';
import { B, N, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawCyclic, drawRectCircle } from './sketch';

export interface Params {
  form: 'goc' | 'chu-nhat';
  A: number;
  B: number;
  a: number;
  b: number;
}

const FORMS = [
  { value: 'goc', label: 'Tính góc của tứ giác nội tiếp' },
  { value: 'chu-nhat', label: 'Hình chữ nhật, hình vuông' },
] as const;
const ANGLE = playLabels('Tô cung bị chắn', 'Tô tiếp', 'Tô lại');
const RECT = playLabels('Dựng đường tròn', 'Dựng tiếp', 'Dựng lại');

/** Chiều dài không nhỏ hơn chiều rộng */
const fix = (q: Params): Params => ({ ...q, b: Math.min(q.b, q.a) });

export default function TuGiacNoiTiepLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, A, B: angleB, a, b } = ex.params;
  const angles = form === 'goc';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const square = a === b;
  const d2 = a * a + b * b;
  const { k, m } = surd(d2);
  const whole = m === 1;
  const d = Math.sqrt(d2);
  const half = k % 2 === 0 ? surdTex(k / 2, m) : `\\frac{${surdTex(k, m)}}{2}`;
  const radiusTex = whole ? N(d / 2) : `${half} \\approx ${N(d / 2)}`;
  const shape = square ? 'hình vuông' : 'hình chữ nhật';

  return (
    <LessonLayout
      slug="tu-giac-noi-tiep"
      sim={sim}
      exercises={ex}
      problem={
        angles ? (
          <p>
            Cho tứ giác ABCD nội tiếp một đường tròn, góc A bằng <Num tone="a">{A}°</Num>, góc B bằng <Num tone="t">{angleB}°</Num>. Tính góc C và góc D.
          </p>
        ) : (
          <p>
            Cho {shape} ABCD có {square ? <>cạnh <Num tone="a">{a} cm</Num></> : <><Num tone="a">CD = {a} cm</Num>, <Num tone="b">BC = {b} cm</Num></>}. Tính bán kính
            đường tròn ngoại tiếp {shape}{whole ? '' : ' (làm tròn đến hàng phần trăm)'}.
          </p>
        )
      }
      draw={(p: p5) => angles
        ? drawCyclic(p, { A, B: angleB, t: sim.t, done: sim.done })
        : drawRectCircle(p, { a, b, diagonal: `${whole ? '=' : '≈'} ${fmt(d)} cm`, radius: `${whole ? '' : '≈ '}${fmt(d / 2)} cm`, t: sim.t, done: sim.done })}
      canvasLabel={angles ? 'Tứ giác ABCD nội tiếp đường tròn, hai cung bị chắn bởi góc A và góc C được tô màu.' : `Đường tròn ngoại tiếp ${shape} có tâm là giao điểm hai đường chéo.`}
      readout={
        angles
          ? [
              { label: 'Góc C', value: show ? `${180 - A}°` : '?', tone: 'b' },
              { label: 'Góc D', value: show ? `${180 - angleB}°` : '?', tone: 'time' },
              { label: 'Tổng hai góc đối', value: '180°', tone: 'plain' },
            ]
          : [
              { label: 'Đường chéo', value: show ? `${whole ? '' : '≈ '}${fmt(d)} cm` : '? cm', tone: 'a' },
              { label: 'Bán kính R', value: show ? `${whole ? '' : '≈ '}${fmt(d / 2)} cm` : '? cm', tone: 'b' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        angles ? (
          <>
            <ParamField ex={ex} k="A" label="Góc A" tone="a" min={50} max={130} unit="°" />
            <ParamField ex={ex} k="B" label="Góc B" min={50} max={130} unit="°" />
          </>
        ) : (
          <>
            <ParamField ex={ex} k="a" label="Chiều dài CD" tone="a" min={3} max={20} unit="cm" />
            <ParamField ex={ex} k="b" label="Chiều rộng BC" tone="b" min={3} max={a} unit="cm" />
          </>
        )
      }
      solution={
        angles ? (
          <>
            <Step>Tứ giác ABCD nội tiếp đường tròn nên tổng hai góc đối nhau bằng 180°.</Step>
            <Calc tex={`\\widehat{C} = 180^\\circ - \\widehat{A} = 180^\\circ - ${A}^\\circ = ${B(show, `${180 - A}^\\circ`)}`} />
            <Calc tex={`\\widehat{D} = 180^\\circ - \\widehat{B} = 180^\\circ - ${angleB}^\\circ = ${B(show, `${180 - angleB}^\\circ`)}`} />
            <Answer show={show} items={[`$\\widehat{C} = ${180 - A}^\\circ$`, `$\\widehat{D} = ${180 - angleB}^\\circ$`]} />
          </>
        ) : (
          <>
            <Step>{`Tâm đường tròn ngoại tiếp ${shape} là giao điểm O của hai đường chéo, bán kính bằng nửa đường chéo.`}</Step>
            <Step>Áp dụng định lí Pythagore cho tam giác ACD vuông tại D:</Step>
            <Calc tex={`AC = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${B(show, String(d2))}}${show && surdTex(k, m) !== `\\sqrt{${d2}}` ? ` = ${surdTex(k, m)}` : ''}\\;(\\text{cm})`} />
            <Calc tex={`R = \\frac{AC}{2} = ${B(show, radiusTex)}\\;(\\text{cm})`} />
            <Answer show={show} items={[`$R = ${radiusTex}${u('cm')}$`]} />
          </>
        )
      }
      rules={[
        { term: 'Tứ giác nội tiếp', text: 'có bốn đỉnh cùng nằm trên một đường tròn' },
        { key: 'goc', term: 'Tính chất', text: 'tổng số đo hai góc đối nhau bằng $180^\\circ$' },
        { key: 'chu-nhat', term: 'Hình chữ nhật, hình vuông', text: 'nội tiếp đường tròn có tâm là giao điểm hai đường chéo, bán kính bằng nửa đường chéo' },
      ]}
      activeRule={form}
      playLabels={angles ? ANGLE : RECT}
    />
  );
}
