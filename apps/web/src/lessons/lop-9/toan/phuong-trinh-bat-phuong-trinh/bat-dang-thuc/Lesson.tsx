'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { par } from '@/lib/alg';
import { fmtG } from '@/lib/format';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawInequality } from './sketch';

export interface Params {
  form: 'cong' | 'nhan';
  a: number;
  b: number;
  c: number;
}

const FORMS = [
  { value: 'cong', label: 'Cộng hai vế với một số' },
  { value: 'nhan', label: 'Nhân hai vế với một số' },
] as const;
const LABELS = playLabels('Biến đổi hai vế', 'Tiếp tục', 'Xem lại');

/** luôn có a < b và c khác 0, trong khoảng vẽ được của trục số */
function fix(p: Params): Params {
  const b = Math.max(-4, p.b);
  const c = p.form === 'nhan' ? Math.max(-4, Math.min(4, p.c)) : p.c;
  return { ...p, b, a: Math.min(p.a, b - 1), c: c || 1 };
}

export default function BatDangThucLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, a, b, c } = ex.params;
  const add = form === 'cong';
  const sim = useSimulation({ total: 2, defaultDuration: 5, resetOn: ex.params });
  const show = sim.revealed;
  const flip = !add && c < 0;
  const sign = flip ? '>' : '<';
  const op = add ? (c < 0 ? `- ${-c}` : `+ ${c}`) : `\\times ${par(c)}`;
  const f = (x: number) => (add ? x + c : x * c);

  return (
    <LessonLayout
      slug="bat-dang-thuc"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          <Rich text={`Cho hai số $a$, $b$ thỏa mãn $a < b$. So sánh $a ${op}$ và $b ${op}$. Minh họa với $a = ${a}$, $b = ${b}$.`} />
        </p>
      }
      draw={(p: p5) => drawInequality(p, { add, a, b, c, t: sim.t, done: sim.done })}
      canvasLabel={`Hai trục số: a = ${a}, b = ${b} ở trên; hai kết quả sau khi ${add ? 'cộng' : 'nhân'} với ${c} ở dưới.`}
      readout={[
        { label: 'a', value: fmtG(a), tone: 'a' },
        { label: 'b', value: fmtG(b), tone: 'b' },
        { label: add ? 'Hai tổng' : 'Hai tích', value: show ? `${fmtG(f(a))} ${sign} ${fmtG(f(b))}` : '?', tone: 'time' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (v) => ex.setForm({ form: v }) })}
      fields={
        <>
          <ParamField ex={ex} k="a" label="Giá trị của a" tone="a" min={-5} max={b - 1} />
          <ParamField ex={ex} k="b" label="Giá trị của b" tone="b" min={-4} max={5} />
          <ParamField ex={ex} k="c" label={add ? 'Số cộng vào hai vế' : 'Số nhân với hai vế'} min={add ? -7 : -4} max={add ? 7 : 4} nonZero />
        </>
      }
      solution={
        <>
          <Step>
            {add
              ? `Cộng cả hai vế của $a < b$ với ${fmtG(c)}, bất đẳng thức giữ nguyên chiều:`
              : `Nhân cả hai vế của $a < b$ với ${c < 0 ? 'số âm' : 'số dương'} ${fmtG(c)}, bất đẳng thức ${flip ? 'đổi chiều' : 'giữ nguyên chiều'}:`}
          </Step>
          <Calc tex={`a ${op} ${B(show, sign)} b ${op}`} />
          <Step>{`Minh họa: với $a = ${a}$, $b = ${b}$ thì`}</Step>
          <Calc tex={`${a} ${op} = ${B(show, String(f(a)))};\\quad ${b} ${op} = ${B(show, String(f(b)))}`} />
          <Calc tex={`${B(show, String(f(a)))} ${B(show, sign)} ${B(show, String(f(b)))}`} />
          <Answer lead="Vậy" show={show} items={[`$a ${op} ${sign} b ${op}$`]} />
        </>
      }
      rules={[
        { key: 'cong', term: 'Phép cộng', text: 'nếu $a < b$ thì $a + c < b + c$ với mọi số $c$' },
        { key: 'duong', term: 'Nhân với số dương', text: 'nếu $a < b$ và $c > 0$ thì $a \\times c < b \\times c$' },
        { key: 'am', term: 'Nhân với số âm', text: 'nếu $a < b$ và $c < 0$ thì $a \\times c > b \\times c$' },
        { term: 'Tính chất bắc cầu', text: 'nếu $a < b$ và $b < c$ thì $a < c$' },
      ]}
      activeRule={add ? 'cong' : flip ? 'am' : 'duong'}
      playLabels={LABELS}
    />
  );
}
