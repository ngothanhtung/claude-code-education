'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, isExact, round2 } from '@/lib/format';
import { B, N as F, eq } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawPool } from './sketch';

export interface Params {
  form: 'di-nhap' | 'ngau-nhien' | 'chon-loc';
  /** số cá thể AA, Aa, aa ban đầu */
  n1: number;
  n2: number;
  n3: number;
  /** số cá thể nhập cư */
  m1: number;
  m2: number;
  m3: number;
  /** số cá thể còn sống sau thiên tai */
  s1: number;
  s2: number;
  s3: number;
}

const FORMS = [
  { value: 'di-nhap', label: 'Di nhập gene' },
  { value: 'ngau-nhien', label: 'Yếu tố ngẫu nhiên' },
  { value: 'chon-loc', label: 'Chọn lọc tự nhiên' },
] as const;
const RULES = [
  { term: 'Nguồn biến dị', text: 'đột biến tạo allele mới; giao phối tạo các tổ hợp gene khác nhau' },
  { term: 'Nhân tố tiến hóa', text: 'đột biến, di nhập gene, chọn lọc tự nhiên, yếu tố ngẫu nhiên, giao phối không ngẫu nhiên' },
  { key: 'ts', term: 'Tần số allele A', text: '$p = (2 \\times \\text{số AA} + \\text{số Aa}) \\chia (2 \\times \\text{tổng số cá thể})$' },
  { term: 'Tiến hóa nhỏ', text: 'quá trình thay đổi tần số allele và thành phần kiểu gene của quần thể, có thể hình thành loài mới' },
  { term: 'Tiến hóa lớn', text: 'quá trình hình thành loài và các nhóm phân loại trên loài' },
];
const total = (a: readonly number[]) => a[0] + a[1] + a[2];
const freq = (a: readonly number[]) => (2 * a[0] + a[1]) / (2 * total(a));

/** Số sống sót không vượt số ban đầu, quần thể sau thiên tai còn ít nhất một con */
const fix = (q: Params): Params => {
  const [s1, s2, s3] = [Math.min(q.s1, q.n1), Math.min(q.s2, q.n2), Math.min(q.s3, q.n3)];
  return { ...q, s1: s1 + s2 + s3 === 0 ? 1 : s1, s2, s3 };
};

export default function CoCheTienHoaLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const sim = useSimulation({ total: 2, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;
  const before = [q.n1, q.n2, q.n3];
  const move = [q.m1, q.m2, q.m3];
  const after = q.form === 'di-nhap' ? before.map((n, i) => n + move[i]) : q.form === 'ngau-nhien' ? [q.s1, q.s2, q.s3] : [q.n1, q.n2, 0];
  const [f0, f1] = [freq(before), freq(after)];
  const [p0, p1] = [round2(f0), round2(f1)];
  const same = p0 === p1;
  const trend = same ? 'hầu như không đổi' : p1 > p0 ? 'tăng' : 'giảm';
  const factor = { 'di-nhap': 'di nhập gene', 'ngau-nhien': 'yếu tố ngẫu nhiên', 'chon-loc': 'chọn lọc tự nhiên' }[q.form];
  const list = (a: readonly number[]) => <><Num tone="a">{a[0]} con AA</Num>, <Num tone="t">{a[1]} con Aa</Num>, <Num tone="b">{a[2]} con aa</Num></>;
  const line = (a: readonly number[], f: number) => {
    const T = total(a);
    return `p = (2 \\times ${a[0]} + ${a[1]}) \\chia (2 \\times ${T}) ${eq(isExact(f))} ${B(show, F(round2(f)))}`;
  };
  return (
    <LessonLayout
      slug="co-che-tien-hoa" sim={sim} exercises={ex}
      problem={
        <p>
          Ở một loài bướm, kiểu gene AA quy định cánh đỏ, Aa cánh hồng, aa cánh trắng. Một quần thể có {list(before)}.{' '}
          {q.form === 'di-nhap' ? <>Có thêm {list(move)} từ quần thể khác bay đến và sinh sản.</>
            : q.form === 'ngau-nhien' ? <>Sau một trận bão, chỉ còn {list(after)} sống sót.</>
              : <>Tất cả bướm cánh trắng bị chim ăn trước khi sinh sản.</>}{' '}
          Tính tần số allele A trước và sau sự kiện này. Nhân tố tiến hóa nào đã tác động?
        </p>
      }
      draw={(p: p5) => drawPool(p, { form: q.form, before, after, p0: f0, p1: f1, t: sim.t, started: sim.started, done: sim.done, fmt, result: `Tần số A: ${fmt(p0)} → ${fmt(p1)}` })}
      canvasLabel="Quần thể bướm trước và sau khi nhân tố tiến hóa tác động, bên dưới là tần số hai allele."
      readout={[
        { label: 'Tần số A lúc đầu', value: show ? `${isExact(f0) ? '' : '≈ '}${fmt(p0)}` : '?', sub: show ? `a: ${fmt(1 - p0)}` : undefined, tone: 'time' },
        { label: 'Tần số A lúc sau', value: show ? `${isExact(f1) ? '' : '≈ '}${fmt(p1)}` : '?', sub: show ? `a: ${fmt(1 - p1)}` : undefined, tone: 'a' },
        { label: 'Số cá thể', value: `${total(before)} → ${total(after)}`, tone: 'b' },
      ]}
      forms={formChoice({ legend: 'Nhân tố tiến hóa', options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) })}
      fields={
        <>
          <ParamField ex={ex} k="n1" label="Ban đầu: số con AA" tone="a" min={5} max={60} unit="con" />
          <ParamField ex={ex} k="n2" label="Ban đầu: số con Aa" tone="t" min={5} max={60} unit="con" />
          <ParamField ex={ex} k="n3" label="Ban đầu: số con aa" tone="b" min={5} max={60} unit="con" />
          {q.form === 'di-nhap' && (
            <>
              <ParamField ex={ex} k="m1" label="Bay đến: số con AA" tone="a" min={0} max={50} unit="con" />
              <ParamField ex={ex} k="m2" label="Bay đến: số con Aa" tone="t" min={0} max={50} unit="con" />
              <ParamField ex={ex} k="m3" label="Bay đến: số con aa" tone="b" min={0} max={50} unit="con" />
            </>
          )}
          {q.form === 'ngau-nhien' && (
            <>
              <ParamField ex={ex} k="s1" label="Sống sót: số con AA" tone="a" min={0} max={20} unit="con" />
              <ParamField ex={ex} k="s2" label="Sống sót: số con Aa" tone="t" min={0} max={20} unit="con" />
              <ParamField ex={ex} k="s3" label="Sống sót: số con aa" tone="b" min={0} max={20} unit="con" />
            </>
          )}
        </>
      }
      solution={
        <>
          <Step>Mỗi con AA có 2 allele A, mỗi con Aa có 1 allele A, mỗi cá thể có 2 allele của gene này.</Step>
          <Step>{`Lúc đầu có ${total(before)} con, tần số allele A là:`}</Step>
          <Calc tex={line(before, f0)} />
          <Step>{`Lúc sau có ${after[0]} con AA, ${after[1]} con Aa, ${after[2]} con aa, tổng ${total(after)} con. Tần số allele A là:`}</Step>
          <Calc tex={line(after, f1)} />
          <Step>{`Tần số allele A ${show ? trend : '?'}${same ? '.' : ', tần số allele a thay đổi ngược lại.'}`}</Step>
          <Answer show={show} items={[`$p$ từ ${fmt(p0)} thành ${fmt(p1)}`, `nhân tố: ${factor}`]} />
        </>
      }
      rules={RULES}
      activeRule="ts"
      playLabels={playLabels('Cho tác động', 'Tiếp tục', 'Làm lại')}
    />
  );
}
