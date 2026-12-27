'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawTwoCircles } from './sketch';

export interface Params {
  form: 'vi-tri' | 'tiep-xuc';
  R: number;
  r: number;
  d: number;
}

const FORMS = [
  { value: 'vi-tri', label: 'Vị trí tương đối' },
  { value: 'tiep-xuc', label: 'Hai đường tròn tiếp xúc' },
] as const;
const LABELS = playLabels('Di chuyển đường tròn', 'Tiếp tục', 'Xem lại');

const fix = (q: Params): Params => ({ ...q, r: Math.min(q.r, q.R - 1) });

export default function HaiDuongTronLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, R, r, d } = ex.params;
  const pos = form === 'vi-tri';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const sum = R + r;
  const dif = R - r;
  const OO = "OO'";
  const state =
    d > sum ? { name: 'ngoài nhau', n: 0, tex: `${OO} > R + r`, s: "OO' > R + r" }
    : d === sum ? { name: 'tiếp xúc ngoài', n: 1, tex: `${OO} = R + r`, s: "OO' = R + r" }
    : d > dif ? { name: 'cắt nhau', n: 2, tex: `R - r < ${OO} < R + r`, s: "R − r < OO' < R + r" }
    : d === dif ? { name: 'tiếp xúc trong', n: 1, tex: `${OO} = R - r`, s: "OO' = R − r" }
    : { name: d === 0 ? 'đồng tâm, đường tròn lớn đựng đường tròn nhỏ' : 'đường tròn (O) đựng đường tròn (O′)', n: 0, tex: `${OO} < R - r`, s: "OO' < R − r" };

  return (
    <LessonLayout
      slug="hai-duong-tron"
      sim={sim}
      exercises={ex}
      problem={
        pos ? (
          <p>
            Cho hai đường tròn (O; <Num tone="a">{R} cm</Num>) và (O′; <Num tone="b">{r} cm</Num>) có khoảng cách giữa hai tâm là <Num tone="t">{d} cm</Num>. Xác
            định vị trí tương đối của hai đường tròn.
          </p>
        ) : (
          <p>
            Cho hai đường tròn (O; <Num tone="a">{R} cm</Num>) và (O′; <Num tone="b">{r} cm</Num>). Tính khoảng cách OO′ khi hai đường tròn tiếp xúc ngoài, khi hai
            đường tròn tiếp xúc trong.
          </p>
        )
      }
      draw={(p: p5) => drawTwoCircles(p, { R, r, d, touch: !pos, verdict: pos ? state.s : `Tiếp xúc ngoài: ${sum} cm; tiếp xúc trong: ${dif} cm`, t: sim.t, done: sim.done })}
      canvasLabel="Hai đường tròn có tâm O và O′, khoảng cách hai tâm thay đổi."
      readout={
        pos
          ? [
              { label: 'R + r', value: show ? `${sum} cm` : '? cm', tone: 'a' },
              { label: 'R − r', value: show ? `${dif} cm` : '? cm', tone: 'b' },
              { label: 'Số điểm chung', value: show ? String(state.n) : '?', tone: 'time' },
            ]
          : [
              { label: 'Tiếp xúc ngoài', value: show ? `OO′ = ${sum} cm` : '?', tone: 'a' },
              { label: 'Tiếp xúc trong', value: show ? `OO′ = ${dif} cm` : '?', tone: 'b' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="R" label="Bán kính đường tròn (O)" tone="a" min={2} max={10} unit="cm" />
          <ParamField ex={ex} k="r" label="Bán kính đường tròn (O′)" tone="b" min={1} max={R - 1} unit="cm" />
          {pos && <ParamField ex={ex} k="d" label="Khoảng cách OO′" min={0} max={20} unit="cm" />}
        </>
      }
      solution={
        pos ? (
          <>
            <Step>Tổng và hiệu hai bán kính:</Step>
            <Calc tex={`R + r = ${R} + ${r} = ${B(show, String(sum))};\\quad R - r = ${R} - ${r} = ${B(show, String(dif))}`} />
            <Step>{`So sánh với $${OO} = ${d}$ cm, ta có:`}</Step>
            <Calc tex={B(show, state.tex)} />
            {show && <Step>{state.n === 0 ? 'Hai đường tròn không có điểm chung.' : state.n === 1 ? 'Hai đường tròn có đúng một điểm chung.' : 'Hai đường tròn có hai điểm chung.'}</Step>}
            <Answer lead="Vậy hai đường tròn" show={show} items={[d < dif ? `đựng nhau${d === 0 ? ' (đồng tâm)' : ''}` : state.name]} />
          </>
        ) : (
          <>
            <Step>Khi hai đường tròn tiếp xúc ngoài, khoảng cách hai tâm bằng tổng hai bán kính:</Step>
            <Calc tex={`${OO} = R + r = ${R} + ${r} = ${B(show, String(sum))}\\;(\\text{cm})`} />
            <Step>Khi hai đường tròn tiếp xúc trong, khoảng cách hai tâm bằng hiệu hai bán kính:</Step>
            <Calc tex={`${OO} = R - r = ${R} - ${r} = ${B(show, String(dif))}\\;(\\text{cm})`} />
            <Answer show={show} items={[`tiếp xúc ngoài: ${sum} cm`, `tiếp xúc trong: ${dif} cm`]} />
          </>
        )
      }
      rules={[
        { key: 'cat', term: 'Cắt nhau (hai điểm chung)', text: "$R - r < OO' < R + r$" },
        { key: 'tiep-xuc', term: 'Tiếp xúc (một điểm chung)', text: "tiếp xúc ngoài khi $OO' = R + r$, tiếp xúc trong khi $OO' = R - r$" },
        { key: 'khong', term: 'Không giao nhau', text: "ngoài nhau khi $OO' > R + r$, đựng nhau khi $OO' < R - r$" },
      ]}
      activeRule={!pos || state.n === 1 ? 'tiep-xuc' : state.n === 2 ? 'cat' : 'khong'}
      playLabels={LABELS}
    />
  );
}
