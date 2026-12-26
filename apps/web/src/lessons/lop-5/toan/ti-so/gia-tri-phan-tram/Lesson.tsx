'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { N5, clean, f5 } from '@/lib/num5';
import { B, U } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawPercentTape } from './sketch';

type Form = 'tim' | 'giamgia';

export interface Params {
  form: Form;
  total: number;
  p: number;
}

const FORMS = [
  { value: 'tim', label: 'Tìm giá trị phần trăm' },
  { value: 'giamgia', label: 'Bài toán giảm giá' },
] as const;
/** số học sinh là số tròn trăm để 1% cũng là số tự nhiên */
const fix = (q: Params): Params => (q.form === 'tim' ? { ...q, total: Math.max(100, Math.round(q.total / 100) * 100) } : q);
const LABELS = playLabels('Chia 100 phần', 'Tiếp tục', 'Xem lại');

export default function GiaTriPhanTramLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, total, p } = ex.params;
  const sale = form === 'giamgia';
  const all = sale ? total * 1000 : total;
  const part = clean((all * p) / 100);
  const rest = all - part;
  const unit = sale ? 'đồng' : 'học sinh';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;
  const withUnit = (x: number) => `${f5(x)} ${unit}`;

  return (
    <LessonLayout
      slug="gia-tri-phan-tram"
      sim={sim}
      exercises={ex}
      problem={
        sale ? (
          <p>
            Một đôi giày có giá <Num tone="t">{withUnit(all)}</Num>, nay được giảm giá <Num tone="a">{p}%</Num>. Hỏi sau khi giảm, giá
            của đôi giày là bao nhiêu tiền?
          </p>
        ) : (
          <p>
            Một trường tiểu học có <Num tone="t">{withUnit(all)}</Num> khối lớp 5, trong đó có <Num tone="a">{p}%</Num> số học sinh
            tham gia câu lạc bộ. Hỏi có bao nhiêu học sinh khối lớp 5 tham gia câu lạc bộ?
          </p>
        )
      }
      draw={(q: p5) => drawPercentTape(q, { sale, total: withUnit(all), one: withUnit(clean(all / 100)), part: withUnit(part), rest: withUnit(rest), p, t: sim.t, done: sim.done })}
      canvasLabel={`Băng giấy 100% là ${withUnit(all)}, tô ${p}%.`}
      readout={[
        { label: '100%', value: withUnit(all), tone: 'time' },
        { label: `${p}%`, value: show ? withUnit(part) : `? ${unit}`, tone: 'a' },
        ...(sale ? [{ label: 'Giá sau khi giảm', value: show ? withUnit(rest) : '? đồng', tone: 'b' as const }] : []),
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <RangeField id="sT" label={sale ? 'Giá ban đầu' : 'Số học sinh khối lớp 5'} tone="t" min={sale ? 40 : 100} max={800} step={sale ? 20 : 100} value={total} display={withUnit(all)} onChange={(v) => ex.edit({ total: v })} />
          <RangeField id="sP" label={sale ? 'Giảm giá' : 'Phần trăm tham gia'} tone="a" min={5} max={sale ? 70 : 95} step={5} value={p} display={`${p}%`} onChange={(v) => ex.edit({ p: v })} />
        </>
      }
      solution={
        sale ? (
          <>
            <Step>Số tiền được giảm là:</Step>
            <Calc tex={`${N5(all)} \\times ${p} \\chiaTH 100 = ${B(show, N5(part))}${U('đồng')}`} />
            <Step>Sau khi giảm, giá của đôi giày là:</Step>
            <Calc tex={`${N5(all)} - ${B(show, N5(part))} = ${B(show, N5(rest))}${U('đồng')}`} />
            <Answer show={show} items={[`$${N5(rest)}$ đồng`]} />
          </>
        ) : (
          <>
            <Step>Số học sinh khối lớp 5 tham gia câu lạc bộ là:</Step>
            <Calc tex={`${N5(all)} \\times ${p} \\chiaTH 100 = ${B(show, N5(part))}${U('học sinh')}`} />
            <Answer show={show} items={[`$${N5(part)}$ học sinh`]} />
          </>
        )
      }
      rules={[
        { term: `Tìm ${p}% của một số`, text: `số đó × ${p} : 100` },
        { term: 'Cách khác', text: `số đó : 100 × ${p}` },
        { key: 'giamgia', term: 'Giá sau khi giảm', text: 'giá ban đầu − số tiền được giảm' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
