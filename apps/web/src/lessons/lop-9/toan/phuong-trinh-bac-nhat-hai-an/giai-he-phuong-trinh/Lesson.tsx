'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { gcd, lin, par, q, qTex, qUni, sum, uni } from '@/lib/alg';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawSystem } from './sketch';

export interface Params {
  form: 'the' | 'cong';
  a1: number;
  b1: number;
  c1: number;
  a2: number;
  b2: number;
  c2: number;
}

const FORMS = [
  { value: 'the', label: 'Phương pháp thế' },
  { value: 'cong', label: 'Phương pháp cộng đại số' },
] as const;
const LABELS = playLabels('Vẽ hai đường thẳng', 'Vẽ tiếp', 'Vẽ lại');

/** Phương pháp thế: hệ số của y ở phương trình thứ nhất là 1 hoặc −1 để rút y không có mẫu */
const fix = (q0: Params): Params => (q0.form === 'the' ? { ...q0, b1: Math.sign(q0.b1) } : q0);

export default function GiaiHeLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, a1, b1, c1, a2, b2, c2 } = ex.params;
  const sim = useSimulation({ total: 3, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;

  const row = (a: number, b: number, c: number) => `${sum([[a, 'x'], [b, 'y']])} = ${c}`;
  const system = (r1: string, r2: string) => `\\begin{cases} ${r1} \\\\ ${r2} \\end{cases}`;

  // Khử y: phương trình còn lại là Kx = R
  const the = form === 'the';
  const g = gcd(b1, b2);
  const m1 = Math.abs(b2) / g;
  const m2 = Math.abs(b1) / g;
  const minus = b1 * b2 > 0;
  const s = minus ? -1 : 1;
  const K = the ? a2 - b2 * a1 * b1 : m1 * a1 + s * m2 * a2;
  const R = the ? c2 - b2 * c1 * b1 : m1 * c1 + s * m2 * c2;
  const x = K === 0 ? null : q(R, K);
  const y = x && q(c1 * x.d - a1 * x.n, b1 * x.d);
  const root = x && y ? { x, y } : R === 0 ? ('many' as const) : ('none' as const);
  const yExpr = lin(-a1 * b1, c1 * b1);
  const kx = `${K === 0 ? '0x' : lin(K, 0)} = ${R}`;

  return (
    <LessonLayout
      slug="giai-he-phuong-trinh"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          <Rich text={`Giải hệ phương trình $${system(row(a1, b1, c1), row(a2, b2, c2))}$ bằng ${the ? 'phương pháp thế' : 'phương pháp cộng đại số'}.`} />
        </p>
      }
      draw={(p: p5) => drawSystem(p, {
        lines: [{ a: a1, b: b1, c: c1, label: uni(row(a1, b1, c1)) }, { a: a2, b: b2, c: c2, label: uni(row(a2, b2, c2)) }],
        root, t: sim.t, done: sim.done,
      })}
      canvasLabel="Hai đường thẳng biểu diễn nghiệm của hai phương trình; giao điểm là nghiệm của hệ."
      readout={[
        { label: 'Phương trình 1', value: uni(row(a1, b1, c1)), tone: 'a' },
        { label: 'Phương trình 2', value: uni(row(a2, b2, c2)), tone: 'b' },
        { label: 'Nghiệm của hệ', value: !show ? '?' : typeof root === 'object' ? `(${qUni(root.x)}; ${qUni(root.y)})` : root === 'none' ? 'vô nghiệm' : 'vô số nghiệm', tone: 'time' },
      ]}
      forms={formChoice({ legend: 'Cách giải', options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="a1" label="Hệ số của x (phương trình 1)" tone="a" min={-5} max={5} nonZero />
          <ParamField ex={ex} k="b1" label="Hệ số của y (phương trình 1)" tone="a" min={the ? -1 : -5} max={the ? 1 : 5} nonZero />
          <ParamField ex={ex} k="c1" label="Vế phải (phương trình 1)" tone="a" min={-9} max={9} />
          <ParamField ex={ex} k="a2" label="Hệ số của x (phương trình 2)" tone="b" min={-5} max={5} nonZero />
          <ParamField ex={ex} k="b2" label="Hệ số của y (phương trình 2)" tone="b" min={-5} max={5} nonZero />
          <ParamField ex={ex} k="c2" label="Vế phải (phương trình 2)" tone="b" min={-9} max={9} />
        </>
      }
      solution={
        <>
          {the ? (
            <>
              <Step>{`Từ phương trình thứ nhất ta có $y = ${yExpr}$.`}</Step>
              <Step>Thế vào phương trình thứ hai, ta được:</Step>
              <Calc tex={`${sum([[a2, 'x']])} ${b2 < 0 ? '-' : '+'} ${Math.abs(b2) === 1 ? '' : Math.abs(b2)}(${yExpr}) = ${c2}`} />
              <Calc tex={B(show, kx)} />
            </>
          ) : (
            <>
              {(m1 > 1 || m2 > 1) && (
                <>
                  <Step>
                    {`Nhân hai vế của ${[m1 > 1 && `phương trình thứ nhất với ${m1}`, m2 > 1 && `phương trình thứ hai với ${m2}`].filter(Boolean).join(', ')}:`}
                  </Step>
                  <Calc tex={system(row(m1 * a1, m1 * b1, m1 * c1), row(m2 * a2, m2 * b2, m2 * c2))} />
                </>
              )}
              <Step>{`${minus ? 'Trừ' : 'Cộng'} từng vế hai phương trình ${m1 > 1 || m2 > 1 ? 'mới' : 'của hệ'}, ta được:`}</Step>
              <Calc tex={B(show, kx)} />
            </>
          )}
          {show && root === 'none' && <Step>Không có giá trị nào của x thỏa mãn hệ thức trên.</Step>}
          {show && root === 'many' && <Step>Hệ thức trên luôn đúng với mọi giá trị của x.</Step>}
          {(!show || typeof root === 'object') && (
            <>
              {K !== 1 && <Calc tex={`x = ${B(show, x ? qTex(x) : '')}`} />}
              <Step>{the ? 'Từ đó tính y:' : 'Thay giá trị của x vào phương trình thứ nhất:'}</Step>
              {!the && <Calc tex={B(show, x ? `${a1 === 1 ? '' : a1 === -1 ? '-' : `${a1} \\times `}${a1 === 1 ? qTex(x) : par(qTex(x))} ${b1 < 0 ? '-' : '+'} ${Math.abs(b1) === 1 ? '' : Math.abs(b1)}y = ${c1}` : '')} />}
              <Calc tex={the ? `y = ${B(show, x ? `${-a1 * b1 === 1 ? '' : -a1 * b1 === -1 ? '-' : `${-a1 * b1} \\times `}${par(qTex(x))} ${c1 * b1 === 0 ? '' : c1 * b1 < 0 ? `- ${Math.abs(c1)}` : `+ ${Math.abs(c1)}`} = ${qTex(y!)}` : '')}` : `y = ${B(show, y ? qTex(y) : '')}`} />
            </>
          )}
          <Answer
            lead="Vậy hệ phương trình"
            show={show}
            items={[typeof root === 'object' ? `có nghiệm là $\\left(${qTex(root.x)};\\, ${qTex(root.y)}\\right)$` : root === 'none' ? 'vô nghiệm' : 'có vô số nghiệm']}
          />
        </>
      }
      rules={[
        { key: 'the', term: 'Phương pháp thế', text: 'từ một phương trình, biểu diễn một ẩn theo ẩn kia rồi thế vào phương trình còn lại' },
        { key: 'cong', term: 'Phương pháp cộng đại số', text: 'làm cho hệ số của một ẩn bằng nhau hoặc đối nhau, rồi trừ hoặc cộng từng vế để khử ẩn đó' },
        { term: 'Số nghiệm của hệ', text: 'hai đường thẳng cắt nhau: một nghiệm, song song: vô nghiệm, trùng nhau: vô số nghiệm' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
