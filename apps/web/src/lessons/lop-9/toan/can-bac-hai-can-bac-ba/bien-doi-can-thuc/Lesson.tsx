'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { q as ratio, surdTex } from '@/lib/alg';
import { fmt } from '@/lib/format';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawLengths, drawRationalize } from './sketch';

export interface Params {
  form: 'dua-ra' | 'truc' | 'rut-gon';
  p: number;
  q: number;
  r: number;
  m: number;
}

const FORMS = [
  { value: 'dua-ra', label: 'Đưa thừa số ra ngoài dấu căn' },
  { value: 'truc', label: 'Trục căn thức ở mẫu' },
  { value: 'rut-gon', label: 'Rút gọn biểu thức' },
] as const;
const LABELS = playLabels('Biến đổi', 'Tiếp tục', 'Xem lại');

/** m không có ước chính phương; phần bớt đi nhỏ hơn tổng hai số đầu */
function fix(s: Params): Params {
  const p = Math.max(2, s.p);
  const q = s.form === 'rut-gon' ? Math.min(6, Math.max(2, s.q)) : s.q;
  return { ...s, p, q, m: s.m === 4 ? 5 : s.m, r: Math.min(s.r, p + q - 1) };
}

export default function BienDoiCanThucLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, p, q, r, m } = ex.params;
  const sim = useSimulation({ total: form === 'rut-gon' ? 3 : 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const [A, C, E] = [p * p * m, q * q * m, r * r * m];
  const left = p + q - r;
  const frac = ratio(q, m);
  const truc = frac.d === 1 ? surdTex(frac.n, m) : `\\frac{${surdTex(frac.n, m)}}{${frac.d}}`;
  const over = `${q === 1 ? '' : q}\\sqrt{${m}}`;
  const uniRoot = (k: number) => `${k === 1 ? '' : k}√${m}`;
  const res = form === 'dua-ra' ? surdTex(p, m) : form === 'truc' ? truc : surdTex(left, m);
  const resUni = form === 'dua-ra' ? uniRoot(p) : form === 'truc' ? `${uniRoot(frac.n)}${frac.d === 1 ? '' : `/${frac.d}`}` : uniRoot(left);
  const value = form === 'dua-ra' ? p * Math.sqrt(m) : form === 'truc' ? q / Math.sqrt(m) : left * Math.sqrt(m);
  const task = form === 'dua-ra' ? `\\sqrt{${A}}` : form === 'truc' ? `\\frac{${q}}{\\sqrt{${m}}}` : `\\sqrt{${A}} + \\sqrt{${C}} - \\sqrt{${E}}`;
  const taskUni = form === 'dua-ra' ? `√${A}` : form === 'truc' ? `${q}/√${m}` : `√${A} + √${C} − √${E}`;
  const outside = (k: number, n: number) => `$\\sqrt{${n}} = \\sqrt{${k}^2 \\times ${m}} = ${B(show, surdTex(k, m))}$`;

  return (
    <LessonLayout
      slug="bien-doi-can-thuc"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          <Rich text={form === 'dua-ra' ? `Viết $${task}$ thành tích của một số nguyên với căn bậc hai (đưa thừa số ra ngoài dấu căn).` : form === 'truc' ? `Trục căn thức ở mẫu của $${task}$.` : `Rút gọn biểu thức $A = ${task}$.`} />
        </p>
      }
      draw={(c: p5) => form === 'truc'
        ? drawRationalize(c, { a: q, m, top: uniRoot(frac.n), bottom: String(frac.d), t: sim.t, done: sim.done })
        : drawLengths(c, { p, q, r, m, single: form === 'dua-ra', names: [`√${A}`, `√${C}`, `√${E}`], result: `${taskUni} = ${resUni}`, t: sim.t, done: sim.done })}
      canvasLabel={form === 'truc' ? 'Hình vuông có cạnh là căn thức ở mẫu và các bước nhân cả tử và mẫu.' : 'Các căn bậc hai được vẽ thành đoạn thẳng ghép từ những đoạn bằng nhau.'}
      readout={[
        { label: 'Biểu thức', value: taskUni, tone: 'a' },
        { label: 'Kết quả', value: show ? resUni : '?', tone: 'time' },
        { label: 'Giá trị gần đúng', value: show ? `≈ ${fmt(value)}` : '?', tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          {form !== 'truc' && <ParamField ex={ex} k="p" label="Số đoạn của căn thứ nhất" tone="a" min={2} max={6} />}
          {form !== 'dua-ra' && <ParamField ex={ex} k="q" label={form === 'truc' ? 'Tử số' : 'Số đoạn của căn thứ hai'} tone="b" min={form === 'truc' ? 1 : 2} max={form === 'truc' ? 12 : 6} />}
          {form === 'rut-gon' && <ParamField ex={ex} k="r" label="Số đoạn của căn thứ ba" tone="a" min={1} max={p + q - 1} />}
          <ParamField ex={ex} k="m" label="Số còn lại dưới dấu căn" min={2} max={7} />
        </>
      }
      solution={
        <>
          {form === 'dua-ra' && (
            <>
              <Step>{`Tách ${A} thành tích có một thừa số là bình phương:`}</Step>
              <Calc tex={`${A} = ${p * p} \\times ${m} = ${p}^2 \\times ${m}`} />
              <Calc tex={`${task} = \\sqrt{${p}^2 \\times ${m}} = ${B(show, res)}`} />
            </>
          )}
          {form === 'truc' && (
            <>
              <Step>{`Nhân cả tử và mẫu với $\\sqrt{${m}}$:`}</Step>
              <Calc tex={`${task} = \\frac{${q} \\times \\sqrt{${m}}}{\\sqrt{${m}} \\times \\sqrt{${m}}} = ${B(show, `\\frac{${over}}{${m}}${frac.d === m ? '' : ` = ${res}`}`)}`} />
            </>
          )}
          {form === 'rut-gon' && (
            <>
              <Step>Đưa thừa số ra ngoài dấu căn:</Step>
              <Step>{outside(p, A)}</Step>
              <Step>{outside(q, C)}</Step>
              <Step>{r === 1 ? `$\\sqrt{${E}}$ giữ nguyên.` : outside(r, E)}</Step>
              <Step>Cộng, trừ các căn thức đồng dạng:</Step>
              <Calc tex={`A = (${p} + ${q} - ${r})\\sqrt{${m}} = ${B(show, res)}`} />
            </>
          )}
          <Answer show={show} items={[`$${res}$`]} />
        </>
      }
      rules={[
        { key: 'dua-ra', term: 'Đưa thừa số ra ngoài dấu căn', text: '$\\sqrt{a^2 \\times b} = a\\sqrt{b}$ với $a \\ge 0$, $b \\ge 0$' },
        { key: 'truc', term: 'Trục căn thức ở mẫu', text: '$\\frac{A}{\\sqrt{B}} = \\frac{A\\sqrt{B}}{B}$ với $B > 0$' },
        { key: 'rut-gon', term: 'Rút gọn', text: 'biến đổi để các căn thức có cùng biểu thức dưới dấu căn, rồi cộng, trừ các hệ số' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
