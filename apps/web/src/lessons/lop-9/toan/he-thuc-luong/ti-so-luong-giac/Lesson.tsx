'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { q, qTex, qUni, surd, surdTex } from '@/lib/alg';
import { COL } from '@/lib/draw/colors';
import { fmt, toDeg } from '@/lib/format';
import { B, N, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawTrig } from './sketch';

export interface Params {
  form: 'ti-so' | 'tim-goc';
  /** AC, AB (cm) */
  b: number;
  c: number;
}

const FORMS = [
  { value: 'ti-so', label: 'Tính các tỉ số lượng giác' },
  { value: 'tim-goc', label: 'Tìm số đo góc nhọn' },
] as const;
const LABELS = playLabels('Lập tỉ số', 'Tiếp tục', 'Xem lại');

export default function TiSoLuongGiacLesson() {
  const ex = useExercises(EXERCISES);
  const { form, b, c } = ex.params;
  const ratios = form === 'ti-so';
  const sim = useSimulation({ total: 1, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const a2 = b * b + c * c;
  const { k, m } = surd(a2);
  const whole = m === 1;
  const a = Math.sqrt(a2);
  const aTex = surdTex(k, m);
  const aUni = whole ? String(k) : `${k === 1 ? '' : k}√${m}`;
  const deg = Math.round(toDeg(Math.atan2(b, c)));
  const exactDeg = b === c;
  const tan = q(b, c);
  const cot = q(c, b);

  /** cạnh chia cạnh huyền: phân số khi cạnh huyền nguyên, số gần đúng khi cạnh huyền là căn */
  const over = (side: number) => (whole ? qTex(q(side, k)) : `\\approx ${N(side / a)}`);
  const line = (fn: string, top: string, bottom: string, x: string, y: string, result: string) =>
    `${fn} B = \\frac{${top}}{${bottom}} = \\frac{${x}}{${y}}${!show ? ' = \\blank' : result.startsWith('\\approx') ? ` ${result}` : result === `\\frac{${x}}{${y}}` ? '' : ` = ${result}`}`;
  const ansOf = (side: number) => (whole ? `= ${over(side)}` : over(side));
  const overUni = (side: number) => (whole ? qUni(q(side, k)) : `≈ ${fmt(side / a)}`);
  const lead = (s: string) => (s.startsWith('≈') ? s : `= ${s}`);

  return (
    <LessonLayout
      slug="ti-so-luong-giac"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          Cho tam giác ABC vuông tại A có <Num tone="a">AC = {b} cm</Num>, <Num tone="b">AB = {c} cm</Num>.{' '}
          {ratios ? 'Tính các tỉ số lượng giác của góc B.' : 'Tìm số đo góc B (làm tròn đến độ).'}
        </p>
      }
      draw={(p: p5) => drawTrig(p, {
        b, c, aText: ratios && show ? `${aUni} cm` : ratios ? '? cm' : '', angle: ratios ? '' : show ? `${exactDeg ? '' : '≈ '}${deg}°` : '?',
        lines: ratios
          ? [
              { s: `sin B = AC/BC ${lead(overUni(b))}`, col: COL.aText },
              { s: `cos B = AB/BC ${lead(overUni(c))}`, col: COL.bText },
              { s: `tan B = AC/AB = ${qUni(tan)}`, col: COL.ink },
              { s: `cot B = AB/AC = ${qUni(cot)}`, col: COL.ink },
            ]
          : [
              { s: `tan B = AC/AB = ${qUni(tan)}`, col: COL.ink },
              { s: `B ${exactDeg ? '=' : '≈'} ${deg}°`, col: COL.restText },
            ],
        t: sim.t, done: sim.done,
      })}
      canvasLabel={`Tam giác ABC vuông tại A, AC = ${b} cm, AB = ${c} cm, xét góc nhọn B.`}
      readout={
        ratios
          ? [
              { label: 'sin B', value: show ? overUni(b) : '?', tone: 'a' },
              { label: 'cos B', value: show ? overUni(c) : '?', tone: 'b' },
              { label: 'tan B', value: show ? qUni(tan) : '?', tone: 'time' },
              { label: 'cot B', value: show ? qUni(cot) : '?', tone: 'plain' },
            ]
          : [
              { label: 'tan B', value: show ? qUni(tan) : '?', tone: 'a' },
              { label: 'Góc B', value: show ? `${exactDeg ? '' : '≈ '}${deg}°` : '?', tone: 'time' },
              { label: 'Góc C', value: show ? `${exactDeg ? '' : '≈ '}${90 - deg}°` : '?', tone: 'b' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="b" label="Cạnh AC" tone="a" min={1} max={20} unit="cm" />
          <ParamField ex={ex} k="c" label="Cạnh AB" tone="b" min={1} max={20} unit="cm" />
        </>
      }
      solution={
        ratios ? (
          <>
            <Step>Áp dụng định lí Pythagore cho tam giác ABC vuông tại A:</Step>
            <Calc tex={`BC^2 = AB^2 + AC^2 = ${c}^2 + ${b}^2 = ${B(show, String(a2))}`} />
            <Calc tex={`BC = ${B(show, aTex)}${u('cm')}`} />
            <Step>Các tỉ số lượng giác của góc B:</Step>
            <Calc tex={line('\\sin', 'AC', 'BC', String(b), B(show, aTex), over(b))} />
            <Calc tex={line('\\cos', 'AB', 'BC', String(c), B(show, aTex), over(c))} />
            <Calc tex={line('\\tan', 'AC', 'AB', String(b), String(c), qTex(tan))} />
            <Calc tex={line('\\cot', 'AB', 'AC', String(c), String(b), qTex(cot))} />
            <Answer show={show} items={[`$\\sin B ${ansOf(b)}$`, `$\\cos B ${ansOf(c)}$`, `$\\tan B = ${qTex(tan)}$`, `$\\cot B = ${qTex(cot)}$`]} />
          </>
        ) : (
          <>
            <Step>Trong tam giác ABC vuông tại A, AC là cạnh đối và AB là cạnh kề của góc B:</Step>
            <Calc tex={line('\\tan', 'AC', 'AB', String(b), String(c), qTex(tan))} />
            <Step>Dùng máy tính để tìm góc nhọn khi biết tang của góc đó:</Step>
            <Calc tex={`\\widehat{B} ${eq(exactDeg)} ${B(show, `${deg}^\\circ`)}`} />
            <Answer show={show} items={[`$\\widehat{B} ${eq(exactDeg)} ${deg}^\\circ$`]} />
          </>
        )
      }
      rules={[
        { key: 'sin', term: 'Sin', text: 'cạnh đối : cạnh huyền' },
        { key: 'cos', term: 'Côsin', text: 'cạnh kề : cạnh huyền' },
        { key: 'tan', term: 'Tang', text: 'cạnh đối : cạnh kề' },
        { key: 'cot', term: 'Côtang', text: 'cạnh kề : cạnh đối' },
        { term: 'Hai góc phụ nhau', text: 'sin góc này bằng côsin góc kia, tang góc này bằng côtang góc kia' },
      ]}
      activeRule={ratios ? undefined : 'tan'}
      playLabels={LABELS}
    />
  );
}
