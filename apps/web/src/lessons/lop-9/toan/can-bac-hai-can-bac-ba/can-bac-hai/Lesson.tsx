'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { isSquare, lin, par, q, qTex, qUni, qVal, surd, surdTex, uni } from '@/lib/alg';
import { fmt, isExact } from '@/lib/format';
import { B, N, eq } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawRadical, drawSquareRoot } from './sketch';

export interface Params {
  form: 'so' | 'can-thuc';
  n: number;
  a: number;
  b: number;
  x: number;
}

const FORMS = [
  { value: 'so', label: 'Căn bậc hai của một số' },
  { value: 'can-thuc', label: 'Căn thức bậc hai' },
] as const;
const SQUARE = playLabels('Dựng hình vuông', 'Tiếp tục', 'Dựng lại');
const GRAPH = playLabels('Vẽ đồ thị', 'Vẽ tiếp', 'Vẽ lại');

export default function CanBacHaiLesson() {
  const ex = useExercises(EXERCISES);
  const { form, n, a, b, x } = ex.params;
  const so = form === 'so';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const root = Math.sqrt(n);
  const exact = isExact(root);
  const edge = q(-b, a);
  const sign = a > 0 ? ['\\ge', '≥'] : ['\\le', '≤'];
  const inside = a * x + b;
  const ok = inside >= 0;
  const { k, m } = surd(Math.max(0, inside));
  const whole = ok && isSquare(inside);
  const value = whole ? N(Math.sqrt(inside)) : `${surdTex(k, m)} \\approx ${N(Math.sqrt(Math.max(0, inside)))}`;
  const valueUni = whole ? fmt(Math.sqrt(inside)) : `≈ ${fmt(Math.sqrt(Math.max(0, inside)))}`;

  return (
    <LessonLayout
      slug="can-bac-hai"
      sim={sim}
      exercises={ex}
      problem={
        so ? (
          <p>
            Tìm các căn bậc hai của <Num tone="a">{n}</Num>. Từ đó cho biết hình vuông có diện tích <Num tone="a">{n} cm²</Num> thì cạnh dài bao nhiêu
            xăng-ti-mét{exact ? '' : ' (làm tròn đến hàng phần trăm)'}.
          </p>
        ) : (
          <p>
            <Rich text={`Cho căn thức $\\sqrt{${lin(a, b)}}$. Tìm điều kiện xác định của căn thức và tính giá trị của nó tại $x = ${x}$ (nếu được).`} />
          </p>
        )
      }
      draw={(p: p5) => so
        ? drawSquareRoot(p, { n, root: exact ? fmt(root) : `≈ ${fmt(root)}`, t: sim.t, done: sim.done })
        : drawRadical(p, {
            a, b, x, name: `y = √(${uni(lin(a, b))})`, edge: qVal(edge), condition: `x ${sign[1]} ${qUni(edge)}`,
            result: ok ? valueUni : 'không xác định', t: sim.t, done: sim.done,
          })}
      canvasLabel={so ? 'Hình vuông có diện tích cho trước và hai căn bậc hai trên trục số.' : 'Đồ thị của căn thức bậc hai, phần tô cam là các giá trị x làm căn thức không xác định.'}
      readout={
        so
          ? [
              { label: 'Diện tích hình vuông', value: `${n} cm²`, tone: 'time' },
              { label: 'Căn bậc hai dương', value: show ? `${exact ? '' : '≈ '}${fmt(root)}` : '?', tone: 'a' },
              { label: 'Căn bậc hai âm', value: show ? `${exact ? '' : '≈ '}−${fmt(root)}` : '?', tone: 'b' },
            ]
          : [
              { label: 'Điều kiện xác định', value: show ? `x ${sign[1]} ${qUni(edge)}` : '?', tone: 'a' },
              { label: `Dưới dấu căn khi x = ${uni(String(x))}`, value: uni(String(inside)), tone: 'b' },
              { label: 'Giá trị căn thức', value: !show ? '?' : ok ? valueUni : 'không xác định', tone: 'time' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        so ? (
          <ParamField ex={ex} k="n" label="Diện tích hình vuông" tone="a" min={1} max={150} unit="cm²" />
        ) : (
          <>
            <ParamField ex={ex} k="a" label="Hệ số của x" tone="a" min={-5} max={5} nonZero />
            <ParamField ex={ex} k="b" label="Hệ số tự do" tone="a" min={-12} max={12} />
            <ParamField ex={ex} k="x" label="Giá trị của x" min={-8} max={8} />
          </>
        )
      }
      solution={
        so ? (
          <>
            {exact
              ? <Step>{`Ta có $${B(show, N(root))}^2 = ${n}$ và $(${B(show, `-${N(root)}`)})^2 = ${n}$.`}</Step>
              : <Step>{`Bấm máy tính ta được $\\sqrt{${n}} \\approx ${B(show, N(root))}$.`}</Step>}
            <Step>{`Vậy ${n} có hai căn bậc hai là $\\sqrt{${n}} ${eq(exact)} ${B(show, N(root))}$ và $-\\sqrt{${n}} ${eq(exact)} ${B(show, `-${N(root)}`)}$.`}</Step>
            <Step>Độ dài cạnh hình vuông là số dương nên ta lấy căn bậc hai dương.</Step>
            <Answer lead="Cạnh hình vuông dài" show={show} items={[`${exact ? '' : 'khoảng '}${fmt(root)} cm`]} />
          </>
        ) : (
          <>
            <Step>{`Căn thức xác định khi $${lin(a, b)} \\ge 0$, hay $${lin(a, 0)} \\ge ${-b + 0}$.`}</Step>
            <Step>{`Vậy điều kiện xác định là $x ${B(show, `${sign[0]} ${qTex(edge)}`)}$.`}</Step>
            <Step>{`Tại $x = ${x}$, biểu thức dưới dấu căn bằng:`}</Step>
            <Calc tex={`${a === 1 ? '' : a === -1 ? '-' : `${a} \\times `}${par(x)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${B(show, String(inside))}`} />
            {ok || !show ? <Calc tex={`\\sqrt{${B(show, String(inside))}} = ${B(show, value)}`} /> : <Step>Số âm không có căn bậc hai nên căn thức không xác định tại giá trị này.</Step>}
            <Answer lead={`Giá trị của căn thức tại $x = ${x}$:`} show={show} items={[ok ? `$${value}$` : 'không xác định']} />
          </>
        )
      }
      rules={[
        { key: 'so', term: 'Căn bậc hai', text: 'số dương $a$ có hai căn bậc hai là $\\sqrt{a}$ và $-\\sqrt{a}$; số 0 có một căn bậc hai là 0; số âm không có căn bậc hai' },
        { key: 'can-thuc', term: 'Điều kiện xác định', text: '$\\sqrt{A}$ xác định khi $A \\ge 0$' },
        { term: 'Hằng đẳng thức', text: '$\\sqrt{A^2} = |A|$' },
      ]}
      activeRule={form}
      playLabels={so ? SQUARE : GRAPH}
    />
  );
}
