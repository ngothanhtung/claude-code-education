'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { lin, sum, uni } from '@/lib/alg';
import { fmtG } from '@/lib/format';
import { B, N } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawTable } from './sketch';

export interface Params {
  form: 've' | 'pha';
  x: number;
  y: number;
  u: number;
  v: number;
}

const FORMS = [
  { value: 've', label: 'Bài toán bán vé' },
  { value: 'pha', label: 'Pha dung dịch' },
] as const;
const LABELS = playLabels('Lập bảng', 'Tiếp tục', 'Xem lại');

/** Hai giá vé (nồng độ) khác nhau thì hệ mới có một nghiệm; số liệu đổi dạng thì đưa về khoảng của thanh trượt */
function fix(q: Params): Params {
  const ve = q.form === 've';
  const put = (x: number, min: number, max: number, step: number) => Math.min(max, Math.max(min, Math.round(x / step) * step));
  const x = ve ? put(q.x, 5, 200, 1) : put(q.x, 50, 500, 10);
  const y = ve ? put(q.y, 5, 200, 1) : put(q.y, 50, 500, 10);
  const u = ve ? put(q.u, 10, 100, 5) : put(q.u, 1, 30, 1);
  let v = ve ? put(q.v, 10, 100, 5) : put(q.v, 1, 30, 1);
  if (u === v) v = u > 10 ? u - 5 : u + 5;
  return { ...q, x, y, u, v };
}

export default function LapHeLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, x, y, u, v } = ex.params;
  const ve = form === 've';
  const sim = useSimulation({ total: 3, defaultDuration: 9, resetOn: ex.params });
  const show = sim.revealed;
  const n = x + y;
  const T = u * x + v * y; // nghìn đồng, hoặc 100 × khối lượng muối
  const salt = T / 100;
  const eq1 = `x + y = ${N(n)}`;
  const eq2 = `${sum([[u, 'x'], [v, 'y']])} = ${N(T)}`;
  const K = u - v;

  return (
    <LessonLayout
      slug="lap-he-phuong-trinh"
      sim={sim}
      exercises={ex}
      problem={
        ve ? (
          <p>
            Một buổi biểu diễn bán được <Num tone="t">{n} vé</Num>, gồm vé người lớn giá <Num tone="a">{fmtG(u * 1000)} đồng</Num> và vé trẻ em
            giá <Num tone="b">{fmtG(v * 1000)} đồng</Num>, thu được <Num tone="t">{fmtG(T * 1000)} đồng</Num>. Hỏi mỗi loại vé bán được bao nhiêu?
          </p>
        ) : (
          <p>
            Trộn dung dịch muối nồng độ <Num tone="a">{u}%</Num> với dung dịch muối nồng độ <Num tone="b">{v}%</Num> được{' '}
            <Num tone="t">{n} g</Num> dung dịch chứa <Num tone="t">{fmtG(salt)} g</Num> muối. Tính khối lượng mỗi dung dịch đã dùng.
          </p>
        )
      }
      draw={(p: p5) => drawTable(p, {
        head: ve ? ['', 'Người lớn', 'Trẻ em', 'Tất cả'] : ['', `Dung dịch ${u}%`, `Dung dịch ${v}%`, 'Hỗn hợp'],
        rows: ve
          ? [
              { name: 'Số vé', a: 'x', b: 'y', total: String(n) },
              { name: 'Giá vé (nghìn đồng)', a: String(u), b: String(v), total: '' },
              { name: 'Số tiền (nghìn đồng)', a: `${u}x`, b: `${v}y`, total: fmtG(T) },
            ]
          : [
              { name: 'Khối lượng (g)', a: 'x', b: 'y', total: String(n) },
              { name: 'Nồng độ', a: `${u}%`, b: `${v}%`, total: '' },
              { name: 'Khối lượng muối (g)', a: `${fmtG(u / 100)}x`, b: `${fmtG(v / 100)}y`, total: fmtG(salt) },
            ],
        found: [
          { a: String(x), b: String(y) },
          ve ? { a: fmtG(u * x), b: fmtG(v * y) } : { a: fmtG((u * x) / 100), b: fmtG((v * y) / 100) },
        ],
        equations: [uni(eq1), ve ? uni(eq2) : `${fmtG(u / 100)}x + ${fmtG(v / 100)}y = ${fmtG(salt)}`],
        share: x / n,
        names: ve ? ['Người lớn', 'Trẻ em'] : [`Loại ${u}%`, `Loại ${v}%`],
        t: sim.t,
        done: sim.done,
      })}
      canvasLabel="Bảng tóm tắt các đại lượng theo hai ẩn x, y và hệ phương trình lập được."
      readout={[
        { label: ve ? 'Tổng số vé' : 'Khối lượng hỗn hợp', value: ve ? `${n} vé` : `${n} g`, tone: 'time' },
        { label: ve ? 'Vé người lớn' : `Dung dịch ${u}%`, value: `${show ? x : '?'} ${ve ? 'vé' : 'g'}`, tone: 'a' },
        { label: ve ? 'Vé trẻ em' : `Dung dịch ${v}%`, value: `${show ? y : '?'} ${ve ? 'vé' : 'g'}`, tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="x" label={ve ? 'Số vé người lớn' : 'Khối lượng dung dịch I'} tone="a" min={ve ? 5 : 50} max={ve ? 200 : 500} step={ve ? 1 : 10} unit={ve ? 'vé' : 'g'} />
          <ParamField ex={ex} k="y" label={ve ? 'Số vé trẻ em' : 'Khối lượng dung dịch II'} tone="b" min={ve ? 5 : 50} max={ve ? 200 : 500} step={ve ? 1 : 10} unit={ve ? 'vé' : 'g'} />
          <ParamField ex={ex} k="u" label={ve ? 'Giá vé người lớn' : 'Nồng độ dung dịch I'} tone="a" min={ve ? 10 : 1} max={ve ? 100 : 30} step={ve ? 5 : 1} unit={ve ? 'nghìn đồng' : '%'} />
          <ParamField ex={ex} k="v" label={ve ? 'Giá vé trẻ em' : 'Nồng độ dung dịch II'} tone="b" min={ve ? 10 : 1} max={ve ? 100 : 30} step={ve ? 5 : 1} unit={ve ? 'nghìn đồng' : '%'} />
        </>
      }
      solution={
        <>
          <Step>{ve ? 'Gọi x, y lần lượt là số vé người lớn, số vé trẻ em bán được.' : `Gọi x, y (g) lần lượt là khối lượng dung dịch ${u}% và dung dịch ${v}%.`}</Step>
          <Step>{ve ? 'Điều kiện: x, y là các số nguyên dương.' : 'Điều kiện: $x > 0$, $y > 0$.'}</Step>
          <Step>{ve ? 'Tổng số vé bán được cho phương trình:' : 'Khối lượng hỗn hợp cho phương trình:'}</Step>
          <Calc tex={`${eq1}\\quad (1)`} />
          <Step>{ve ? 'Số tiền thu được (nghìn đồng) cho phương trình:' : 'Khối lượng muối trong hỗn hợp cho phương trình:'}</Step>
          <Calc tex={ve ? `${eq2}\\quad (2)` : `${N(u / 100)}x + ${N(v / 100)}y = ${N(salt)} \\text{ hay } ${eq2}\\quad (2)`} />
          <Step>{`Từ (1) ta có $y = ${N(n)} - x$. Thế vào (2):`}</Step>
          <Calc tex={`${lin(u, 0)} + ${v === 1 ? '' : v}(${N(n)} - x) = ${N(T)}`} />
          <Calc tex={`${lin(K, 0)} = ${B(show, N(T - v * n))} \\text{ hay } x = ${B(show, N(x))}`} />
          <Calc tex={`y = ${N(n)} - ${B(show, N(x))} = ${B(show, N(y))}`} />
          <Step>Hai giá trị này thỏa mãn điều kiện của ẩn.</Step>
          <Answer show={show} items={ve ? [`${x} vé người lớn`, `${y} vé trẻ em`] : [`${x} g dung dịch ${u}%`, `${y} g dung dịch ${v}%`]} />
        </>
      }
      rules={[
        { term: 'Bước 1', text: 'lập hệ phương trình: chọn ẩn, đặt điều kiện, biểu diễn các đại lượng theo ẩn' },
        { term: 'Bước 2', text: 'giải hệ phương trình' },
        { term: 'Bước 3', text: 'kiểm tra điều kiện của ẩn rồi trả lời' },
      ]}
      playLabels={LABELS}
    />
  );
}
