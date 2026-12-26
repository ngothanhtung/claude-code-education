'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { N5, f5 } from '@/lib/num5';
import { B, UN } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawBigCube, drawStairs } from './sketch';

type Form = 'dem' | 'doi';
type Big = 'dm³' | 'm³';

export interface Params {
  form: Form;
  /** hình bậc thang: số bậc, chiều sâu */
  n: number;
  d: number;
  /** số đo cần đổi và đơn vị lớn */
  v: number;
  big: Big;
}

const FORMS = [
  { value: 'dem', label: 'Đếm hình lập phương 1 cm³' },
  { value: 'doi', label: 'Đổi đơn vị đo thể tích' },
] as const;
const PAIRS = [
  { value: 'dm³', label: 'dm³ sang cm³' },
  { value: 'm³', label: 'm³ sang dm³' },
] as const;
const EDGE = { 'dm³': { small: 'cm³', big: '1 dm', edge: 'cm' }, 'm³': { small: 'dm³', big: '1 m', edge: 'dm' } } as const;
const COUNT = playLabels('Đếm từng hình', 'Đếm tiếp', 'Đếm lại');
const STACK = playLabels('Xếp hình lập phương', 'Xếp tiếp', 'Xếp lại');

export default function DonViTheTichLesson() {
  const ex = useExercises(EXERCISES);
  const { form, n, d, v, big } = ex.params;
  const count = form === 'dem';
  const layers = Array.from({ length: n }, (_, k) => (n - k) * d);
  const total = layers.reduce((a, b) => a + b, 0);
  const info = EDGE[big];
  const sim = useSimulation({ total: count ? total : 3, defaultDuration: count ? 7 : 8, resetOn: ex.params });
  const show = sim.revealed;

  return (
    <LessonLayout
      slug="don-vi-do-the-tich"
      sim={sim}
      exercises={ex}
      problem={
        count ? (
          <p>
            Hình bên dưới được xếp từ các hình lập phương có thể tích <Num tone="b">1 cm³</Num>, có <Num tone="a">{n} bậc</Num>, mỗi bậc
            sâu <Num tone="a">{d} cm</Num>. Thể tích của hình đó là bao nhiêu xăng-ti-mét khối?
          </p>
        ) : (
          <p>
            Viết số thích hợp vào chỗ chấm: <Num tone="a">{f5(v)} {big}</Num> = … <Num tone="b">{info.small}</Num>
          </p>
        )
      }
      draw={(p: p5) => (count ? drawStairs(p, { n, d, t: sim.t, total, done: sim.done }) : drawBigCube(p, { big, small: info.small, edgeBig: info.big, edgeSmall: info.edge, t: sim.t, done: sim.done }))}
      canvasLabel={count ? `Hình bậc thang ${n} bậc xếp từ các hình lập phương 1 cm³.` : `Hình lập phương 1 ${big} được xếp đầy bằng các hình lập phương 1 ${info.small}.`}
      readout={
        count
          ? [
              { label: 'Số lớp', value: `${n} lớp`, tone: 'time' },
              { label: 'Đã đếm', value: `${Math.min(Math.floor(sim.t + 1e-9), total)} hình`, tone: 'a' },
              { label: 'Thể tích', value: show ? `${total} cm³` : '? cm³', tone: 'b' },
            ]
          : [
              { label: 'Số đo', value: `${f5(v)} ${big}`, tone: 'a' },
              { label: `1 ${big}`, value: show ? `1 000 ${info.small}` : `? ${info.small}`, tone: 'time' },
              { label: 'Kết quả', value: show ? `${f5(v * 1000)} ${info.small}` : `? ${info.small}`, tone: 'b' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      mode={count ? undefined : <Segmented name="big" legend="Đơn vị" options={PAIRS} value={big} onChange={(b) => ex.edit({ big: b })} />}
      fields={
        count ? (
          <>
            <RangeField id="sN" label="Số bậc" tone="a" min={2} max={5} step={1} value={n} display={`${n} bậc`} onChange={(x) => ex.edit({ n: x })} />
            <RangeField id="sD" label="Chiều sâu" tone="a" min={1} max={4} step={1} value={d} display={`${d} cm`} onChange={(x) => ex.edit({ d: x })} />
          </>
        ) : (
          <RangeField id="sV" label="Số đo" tone="a" min={0.1} max={9.9} step={0.1} value={v} display={`${f5(v)} ${big}`} onChange={(x) => ex.edit({ v: x })} />
        )
      }
      solution={
        count ? (
          <>
            <Step>{`Đếm số hình lập phương 1 cm³ ở từng lớp, từ dưới lên:`}</Step>
            <Calc tex={`${layers.map((x) => B(show, String(x))).join(' + ')} = ${B(show, String(total))}\\;(\\text{hình})`} />
            <Step>{`Hình đã cho gồm ${show ? total : '…'} hình lập phương 1 cm³.`}</Step>
            <Answer show={show} items={[`$${total}\\,${UN('cm³')}$`]} />
          </>
        ) : (
          <>
            <Step>{`Vì $1\\,${UN(big)} = 1\\,000\\,${UN(info.small)}$ nên:`}</Step>
            <Calc tex={`${N5(v)} \\times 1\\,000 = ${B(show, N5(v * 1000))}`} />
            <Answer show={show} items={[`$${N5(v)}\\,${UN(big)} = ${N5(v * 1000)}\\,${UN(info.small)}$`]} />
          </>
        )
      }
      rules={[
        { term: 'Xăng-ti-mét khối', text: 'thể tích của hình lập phương có cạnh dài 1 cm' },
        { term: 'Đề-xi-mét khối', text: '$1\\,\\text{dm}^3 = 1\\,000\\,\\text{cm}^3$, 1 dm³ còn gọi là 1 lít' },
        { term: 'Mét khối', text: '$1\\,\\text{m}^3 = 1\\,000\\,\\text{dm}^3 = 1\\,000\\,000\\,\\text{cm}^3$' },
      ]}
      playLabels={count ? COUNT : STACK}
    />
  );
}
