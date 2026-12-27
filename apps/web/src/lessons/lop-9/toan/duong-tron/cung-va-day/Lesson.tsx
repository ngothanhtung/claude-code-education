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
import { drawArcs, drawChord } from './sketch';

export interface Params {
  form: 'cung' | 'day';
  n: number;
  R: number;
  d: number;
}

const FORMS = [
  { value: 'cung', label: 'Số đo cung' },
  { value: 'day', label: 'Độ dài dây' },
] as const;
const ARC = playLabels('Vẽ cung', 'Vẽ tiếp', 'Vẽ lại');
const CHORD = playLabels('Kẻ đường vuông góc', 'Tiếp tục', 'Kẻ lại');

const fix = (q: Params): Params => ({ ...q, d: Math.min(q.d, q.R - 1) });

export default function CungVaDayLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, n, R, d } = ex.params;
  const arc = form === 'cung';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const ah2 = R * R - d * d;
  const { k, m } = surd(ah2);
  const whole = m === 1;
  const ah = Math.sqrt(ah2);
  const approx = whole ? '' : ` \\approx ${N(2 * ah)}`;
  const rootUni = (c: number) => (whole ? String(c) : `${c === 1 ? '' : c}√${m}`);

  return (
    <LessonLayout
      slug="cung-va-day"
      sim={sim}
      exercises={ex}
      problem={
        arc ? (
          <p>
            Trên đường tròn (O) lấy hai điểm A, B sao cho góc ở tâm AOB bằng <Num tone="t">{n}°</Num>. Tính số đo của cung nhỏ AB và cung lớn AB.
          </p>
        ) : (
          <p>
            Cho đường tròn (O) có bán kính <Num tone="b">{R} cm</Num> và dây AB cách tâm O một khoảng <Num tone="a">{d} cm</Num>. Tính độ dài dây AB
            {whole ? '' : ' (làm tròn đến hàng phần trăm)'}.
          </p>
        )
      }
      draw={(p: p5) => arc
        ? drawArcs(p, { n, t: sim.t, done: sim.done })
        : drawChord(p, { R, d, half: `${rootUni(k)} cm`, chord: `AB = 2 × ${rootUni(k)}${whole ? '' : ' ≈'}${whole ? ' =' : ''} ${fmt(2 * ah)} (cm)`, t: sim.t, done: sim.done })}
      canvasLabel={arc ? 'Đường tròn với góc ở tâm AOB, cung nhỏ tô đỏ, cung lớn tô xanh.' : 'Đường tròn tâm O, dây AB và đoạn OH vuông góc với AB.'}
      readout={
        arc
          ? [
              { label: 'Góc ở tâm', value: `${n}°`, tone: 'time' },
              { label: 'Cung nhỏ AB', value: show ? `${n}°` : '?', tone: 'a' },
              { label: 'Cung lớn AB', value: show ? `${360 - n}°` : '?', tone: 'b' },
            ]
          : [
              { label: 'Bán kính', value: `${R} cm`, tone: 'b' },
              { label: 'Khoảng cách OH', value: `${d} cm`, tone: 'a' },
              { label: 'Dây AB', value: show ? `${whole ? '' : '≈ '}${fmt(2 * ah)} cm` : '? cm', tone: 'time' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        arc ? (
          <ParamField ex={ex} k="n" label="Góc ở tâm AOB" min={10} max={175} step={1} unit="°" />
        ) : (
          <>
            <ParamField ex={ex} k="R" label="Bán kính" tone="b" min={2} max={20} unit="cm" />
            <ParamField ex={ex} k="d" label="Khoảng cách từ O đến dây" tone="a" min={0} max={R - 1} unit="cm" />
          </>
        )
      }
      solution={
        arc ? (
          <>
            <Step>Cung nhỏ AB bị chắn bởi góc ở tâm AOB nên có cùng số đo với góc đó:</Step>
            <Calc tex={`\\text{sđ}\\overset{\\frown}{AB}_{\\text{nhỏ}} = \\widehat{AOB} = ${B(show, `${n}^\\circ`)}`} />
            <Step>Cả đường tròn có số đo 360° nên:</Step>
            <Calc tex={`\\text{sđ}\\overset{\\frown}{AB}_{\\text{lớn}} = 360^\\circ - ${B(show, `${n}^\\circ`)} = ${B(show, `${360 - n}^\\circ`)}`} />
            <Answer show={show} items={[`cung nhỏ ${n}°`, `cung lớn ${360 - n}°`]} />
          </>
        ) : d === 0 ? (
          <>
            <Step>Dây AB đi qua tâm O nên AB là đường kính, là dây lớn nhất của đường tròn.</Step>
            <Calc tex={`AB = 2 \\times ${R} = ${B(show, String(2 * R))}\\;(\\text{cm})`} />
            <Answer show={show} items={[`$${2 * R}${u('cm')}$`]} />
          </>
        ) : (
          <>
            <Step>Kẻ OH vuông góc với AB tại H. Tam giác OAB cân tại O (OA = OB) nên H là trung điểm của AB.</Step>
            <Step>Áp dụng định lí Pythagore cho tam giác OAH vuông tại H:</Step>
            <Calc tex={`AH^2 = OA^2 - OH^2 = ${R}^2 - ${d}^2 = ${B(show, String(ah2))}`} />
            <Calc tex={`AH = ${B(show, surdTex(k, m))}${u('cm')}`} />
            <Calc tex={`AB = 2 \\times AH = ${B(show, `${surdTex(2 * k, m)}${approx}`)}\\;(\\text{cm})`} />
            <Answer show={show} items={[`$${surdTex(2 * k, m)}${approx}${u('cm')}$`]} />
          </>
        )
      }
      rules={[
        { key: 'cung', term: 'Số đo cung', text: 'cung nhỏ có số đo bằng góc ở tâm chắn nó; cung lớn bằng $360^\\circ$ trừ số đo cung nhỏ có chung hai mút' },
        { key: 'day', term: 'Dây và đường kính', text: 'đường kính là dây lớn nhất của đường tròn' },
        { term: 'Đường kẻ từ tâm', text: 'vuông góc với một dây thì đi qua trung điểm của dây đó' },
      ]}
      activeRule={form}
      playLabels={arc ? ARC : CHORD}
    />
  );
}
