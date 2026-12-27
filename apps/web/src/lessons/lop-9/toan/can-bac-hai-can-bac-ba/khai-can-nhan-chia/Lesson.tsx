'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { q as ratio, qTex, qUni } from '@/lib/alg';
import { fmtG } from '@/lib/format';
import { B, N } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawRoots } from './sketch';

export interface Params {
  form: 'khai' | 'nhan' | 'chia';
  p: number;
  q: number;
  k: number;
}

const FORMS = [
  { value: 'khai', label: 'Khai căn một tích' },
  { value: 'nhan', label: 'Nhân hai căn bậc hai' },
  { value: 'chia', label: 'Chia hai căn bậc hai' },
] as const;
const LABELS = playLabels('Xếp hình', 'Xếp tiếp', 'Xếp lại');

/** k không là số chính phương; khai căn một tích thì cả hai thừa số lớn hơn 1 */
function fix(s: Params): Params {
  const k = s.k === 4 ? 5 : s.k;
  return s.form === 'khai' ? { ...s, k, p: Math.max(2, s.p), q: Math.max(2, s.q) } : { ...s, k };
}

export default function KhaiCanLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, p, q } = ex.params;
  const k = form === 'khai' ? 1 : ex.params.k;
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const m = k * p * p;
  const n = k * q * q;
  const product = k * p * q;
  const quotient = ratio(p, q);
  const sm = `\\sqrt{${N(m)}}`;
  const sn = `\\sqrt{${N(n)}}`;
  const task = form === 'khai' ? `\\sqrt{${N(m)} \\times ${N(n)}}` : form === 'nhan' ? `${sm} \\times ${sn}` : `\\frac{${sm}}{${sn}}`;
  const result = form === 'chia' ? qTex(quotient) : N(product);
  const resultUni = form === 'chia' ? qUni(quotient) : fmtG(product);
  const taskUni = form === 'khai' ? `√(${m} × ${n})` : form === 'nhan' ? `√${m} × √${n}` : `√${m} : √${n}`;

  return (
    <LessonLayout
      slug="khai-can-nhan-chia"
      sim={sim}
      exercises={ex}
      problem={<p><Rich text={`Tính $${task}$ mà không dùng máy tính.`} /></p>}
      draw={(c: p5) => drawRoots(c, {
        divide: form === 'chia', p, q, k, first: `√${m}`, second: `√${n}`, result: `${taskUni.replace(':', '/')} = ${resultUni}`, t: sim.t, done: sim.done,
      })}
      canvasLabel={form === 'chia' ? 'Hai đoạn thẳng cùng được chia thành các đoạn bằng nhau.' : 'Hình chữ nhật có hai cạnh là hai căn bậc hai, xếp kín bằng các ô vuông bằng nhau.'}
      readout={[
        { label: 'Số thứ nhất', value: fmtG(m), tone: 'a' },
        { label: 'Số thứ hai', value: fmtG(n), tone: 'b' },
        { label: 'Kết quả', value: show ? resultUni : '?', tone: 'time' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="p" label={form === 'khai' ? 'Căn của số thứ nhất' : 'Số đoạn của căn thứ nhất'} tone="a" min={form === 'khai' ? 2 : 1} max={9} />
          <ParamField ex={ex} k="q" label={form === 'khai' ? 'Căn của số thứ hai' : 'Số đoạn của căn thứ hai'} tone="b" min={form === 'khai' ? 2 : 1} max={9} />
          {form !== 'khai' && <ParamField ex={ex} k="k" label="Số dưới dấu căn của mỗi đoạn" min={2} max={7} />}
        </>
      }
      solution={
        <>
          {form === 'khai' && (
            <>
              <Step>Khai căn từng thừa số rồi nhân các kết quả:</Step>
              <Calc tex={`${task} = ${sm} \\times ${sn}`} />
              <Calc tex={`= ${B(show, String(p))} \\times ${B(show, String(q))} = ${B(show, result)}`} />
            </>
          )}
          {form === 'nhan' && (
            <>
              <Step>Nhân các số dưới dấu căn rồi khai căn kết quả:</Step>
              <Calc tex={`${task} = \\sqrt{${N(m)} \\times ${N(n)}} = \\sqrt{${B(show, N(m * n))}}`} />
              <Calc tex={`= ${B(show, result)}`} />
            </>
          )}
          {form === 'chia' && (
            <>
              <Step>Chia các số dưới dấu căn rồi khai căn thương:</Step>
              <Calc tex={`${task} = \\sqrt{\\frac{${N(m)}}{${N(n)}}} = \\sqrt{${B(show, qTex(ratio(m, n)))}}`} />
              <Calc tex={`= ${B(show, result)}`} />
            </>
          )}
          <Answer show={show} items={[`$${result}$`]} />
        </>
      }
      rules={[
        { key: 'khai', term: 'Khai căn một tích', text: '$\\sqrt{A \\times B} = \\sqrt{A} \\times \\sqrt{B}$ với $A \\ge 0$, $B \\ge 0$' },
        { key: 'nhan', term: 'Nhân các căn bậc hai', text: '$\\sqrt{A} \\times \\sqrt{B} = \\sqrt{A \\times B}$ với $A \\ge 0$, $B \\ge 0$' },
        { key: 'chia', term: 'Chia hai căn bậc hai', text: '$\\frac{\\sqrt{A}}{\\sqrt{B}} = \\sqrt{\\frac{A}{B}}$ với $A \\ge 0$, $B > 0$' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
