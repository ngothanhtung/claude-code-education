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
import { drawLineCircle, drawTangents } from './sketch';

export interface Params {
  form: 'vi-tri' | 'tiep-tuyen';
  R: number;
  /** khoảng cách từ tâm đến đường thẳng, hoặc OM */
  d: number;
}

const FORMS = [
  { value: 'vi-tri', label: 'Vị trí tương đối' },
  { value: 'tiep-tuyen', label: 'Hai tiếp tuyến cắt nhau' },
] as const;
const MOVE = playLabels('Di chuyển đường thẳng', 'Tiếp tục', 'Xem lại');
const TANGENT = playLabels('Kẻ tiếp tuyến', 'Kẻ tiếp', 'Kẻ lại');

/** Muốn có hai tiếp tuyến thì M nằm ngoài đường tròn */
const fix = (q: Params): Params => (q.form === 'tiep-tuyen' ? { ...q, d: Math.max(q.d, q.R + 1) } : { ...q, d: Math.min(q.d, 15) });

export default function DuongThangDuongTronLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, R, d } = ex.params;
  const pos = form === 'vi-tri';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const points = d < R ? 2 : d === R ? 1 : 0;
  const sign = d < R ? '<' : d === R ? '=' : '>';
  const verdict = ['không giao nhau', 'tiếp xúc với nhau', 'cắt nhau'][points];
  const l2 = Math.max(0, d * d - R * R);
  const { k, m } = surd(l2);
  const whole = m === 1;
  const len = Math.sqrt(l2);
  const lenTex = `${surdTex(k, m)}${whole ? '' : ` \\approx ${N(len)}`}`;

  return (
    <LessonLayout
      slug="duong-thang-duong-tron"
      sim={sim}
      exercises={ex}
      problem={
        pos ? (
          <p>
            Cho đường tròn (O) có bán kính <Num tone="b">{R} cm</Num> và đường thẳng a cách tâm O một khoảng <Num tone="a">{d} cm</Num>. Xác định vị trí tương
            đối của đường thẳng a và đường tròn (O).
          </p>
        ) : (
          <p>
            Cho đường tròn (O) có bán kính <Num tone="b">{R} cm</Num> và điểm M cách O một khoảng <Num tone="t">{d} cm</Num>. Từ M kẻ hai tiếp tuyến MA, MB
            với đường tròn (A, B là các tiếp điểm). Tính MA, MB{whole ? '' : ' (làm tròn đến hàng phần trăm)'}.
          </p>
        )
      }
      draw={(p: p5) => pos
        ? drawLineCircle(p, { R, d, points, verdict: `d ${sign} R: ${verdict}, ${points === 0 ? 'không có điểm chung' : `có ${points} điểm chung`}`, t: sim.t, done: sim.done })
        : drawTangents(p, { R, om: d, length: `${whole ? '' : '≈ '}${fmt(len)} cm`, t: sim.t, done: sim.done })}
      canvasLabel={pos ? 'Đường tròn tâm O và đường thẳng a cách tâm một khoảng d.' : 'Hai tiếp tuyến kẻ từ M đến đường tròn tâm O.'}
      readout={
        pos
          ? [
              { label: 'Bán kính R', value: `${R} cm`, tone: 'b' },
              { label: 'Khoảng cách d', value: `${d} cm`, tone: 'a' },
              { label: 'Số điểm chung', value: show ? String(points) : '?', sub: show ? verdict : undefined, tone: 'time' },
            ]
          : [
              { label: 'Bán kính R', value: `${R} cm`, tone: 'b' },
              { label: 'Khoảng cách OM', value: `${d} cm`, tone: 'time' },
              { label: 'Tiếp tuyến MA, MB', value: show ? `${whole ? '' : '≈ '}${fmt(len)} cm` : '? cm', tone: 'a' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="R" label="Bán kính R" tone="b" min={2} max={12} unit="cm" />
          <ParamField ex={ex} k="d" label={pos ? 'Khoảng cách từ O đến a' : 'Khoảng cách OM'} tone="a" min={pos ? 0 : R + 1} max={pos ? 15 : 25} unit="cm" />
        </>
      }
      solution={
        pos ? (
          <>
            <Step>{`Khoảng cách từ tâm O đến đường thẳng a là $d = ${d}$ cm, bán kính $R = ${R}$ cm.`}</Step>
            <Step>{`So sánh: $d ${B(show, sign)} R$.`}</Step>
            {show && <Step>{points === 0 ? 'Đường thẳng và đường tròn không có điểm chung.' : points === 1 ? 'Đường thẳng và đường tròn có đúng một điểm chung; a là tiếp tuyến của đường tròn.' : 'Đường thẳng và đường tròn có hai điểm chung.'}</Step>}
            <Answer lead="Vậy đường thẳng a và đường tròn (O)" show={show} items={[verdict]} />
          </>
        ) : (
          <>
            <Step>MA là tiếp tuyến tại A nên MA vuông góc với OA. Tam giác OAM vuông tại A:</Step>
            <Calc tex={`MA^2 = OM^2 - OA^2 = ${d}^2 - ${R}^2 = ${B(show, String(l2))}`} />
            <Calc tex={`MA = ${B(show, lenTex)}\\;(\\text{cm})`} />
            <Step>Theo tính chất hai tiếp tuyến cắt nhau thì MB = MA.</Step>
            <Answer show={show} items={[`$MA = MB = ${lenTex}${u('cm')}$`]} />
          </>
        )
      }
      rules={[
        { key: 'vi-tri', term: 'So sánh d với R', text: '$d < R$: cắt nhau; $d = R$: tiếp xúc; $d > R$: không giao nhau' },
        { term: 'Tiếp tuyến', text: 'vuông góc với bán kính đi qua tiếp điểm' },
        { key: 'tiep-tuyen', term: 'Hai tiếp tuyến cắt nhau tại M', text: '$MA = MB$; tia $MO$ là phân giác của góc $AMB$; tia $OM$ là phân giác của góc $AOB$' },
      ]}
      activeRule={form}
      playLabels={pos ? MOVE : TANGENT}
    />
  );
}
