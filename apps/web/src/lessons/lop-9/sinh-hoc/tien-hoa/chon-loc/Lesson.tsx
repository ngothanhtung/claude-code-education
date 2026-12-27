'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, isExact } from '@/lib/format';
import { B, N as F, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawArtificial, drawNatural } from './sketch';

export interface Params {
  form: 'tu-nhien' | 'nhan-tao';
  /** chọn lọc tự nhiên: % bọ nâu ban đầu, % sống sót của bọ nâu và bọ xanh, số thế hệ */
  p0: number;
  sN: number;
  sX: number;
  g: number;
  /** chọn lọc nhân tạo: chiều dài bắp ban đầu (cm), mức tăng mỗi đời (cm), số đời */
  L0: number;
  d: number;
  n: number;
}

const FORMS = [
  { value: 'tu-nhien', label: 'Chọn lọc tự nhiên' },
  { value: 'nhan-tao', label: 'Chọn lọc nhân tạo' },
] as const;
const RULES = [
  { term: 'Tiến hóa', text: 'sự thay đổi các đặc tính di truyền của quần thể sinh vật qua các thế hệ nối tiếp nhau theo thời gian' },
  { key: 'tu-nhien', term: 'Chọn lọc tự nhiên', text: 'cá thể có biến dị thích nghi với môi trường sống sót và sinh sản nhiều hơn, biến dị đó ngày càng phổ biến' },
  { key: 'nhan-tao', term: 'Chọn lọc nhân tạo', text: 'con người chọn và cho sinh sản những cá thể có đặc điểm mong muốn' },
  { term: 'Bằng chứng', text: 'nhiều giống vật nuôi, cây trồng khác nhau được tạo ra từ cùng một loài tổ tiên hoang dại' },
];
const fix = (q: Params): Params => ({ ...q, sX: Math.min(q.sX, q.sN - 5) });

export default function ChonLocLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const nat = q.form === 'tu-nhien';
  const sim = useSimulation({ total: nat ? q.g : q.n, defaultDuration: nat ? 2.4 * q.g : 1.2 * q.n + 2, resetOn: ex.params });
  const show = sim.revealed;
  const common = {
    slug: 'chon-loc' as const, sim, exercises: ex, rules: RULES, activeRule: q.form,
    forms: formChoice({ legend: 'Hình thức', options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) }),
  };

  if (!nat) {
    const len = Array.from({ length: q.n + 1 }, (_, i) => Math.round((q.L0 + i * q.d) * 100) / 100);
    const last = len[q.n];
    const pct = ((last - q.L0) / q.L0) * 100;
    const exact = isExact(pct, 1);
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Một giống ngô có bắp dài trung bình <Num tone="t">{fmt(q.L0)} cm</Num>. Mỗi vụ, người trồng chỉ chọn hạt của những bắp dài nhất để gieo cho vụ sau. Nhờ đó chiều dài trung bình của bắp tăng{' '}
            <Num tone="b">{fmt(q.d)} cm</Num> sau mỗi đời. Sau <Num tone="a">{q.n} đời</Num> chọn lọc, bắp ngô dài trung bình bao nhiêu và đã tăng bao nhiêu phần trăm? Đây là hình thức chọn lọc nào?
          </p>
        }
        draw={(p: p5) => drawArtificial(p, { len, t: sim.t, started: sim.started, done: sim.done, fmt, result: `${fmt(q.L0)} cm → ${fmt(last)} cm, tăng ${exact ? '' : '≈ '}${fmt(pct, 1)}%` })}
        canvasLabel="Các bắp ngô qua từng đời chọn lọc, bắp ngày càng dài hơn."
        readout={[
          { label: 'Ban đầu', value: `${fmt(q.L0)} cm`, tone: 'time' },
          { label: `Sau ${q.n} đời`, value: show ? `${fmt(last)} cm` : '?', tone: 'b' },
          { label: 'Mức tăng', value: show ? `${exact ? '' : '≈ '}${fmt(pct, 1)}%` : '?', tone: 'a' },
        ]}
        fields={
          <>
            <ParamField ex={ex} k="L0" label="Chiều dài bắp ban đầu" tone="t" min={3} max={12} unit="cm" />
            <ParamField ex={ex} k="d" label="Mức tăng sau mỗi đời" tone="b" min={0.5} max={2.5} step={0.5} unit="cm" />
            <ParamField ex={ex} k="n" label="Số đời chọn lọc" tone="a" min={2} max={10} unit="đời" />
          </>
        }
        solution={
          <>
            <Step>{`Sau ${q.n} đời, chiều dài trung bình của bắp tăng thêm:`}</Step>
            <Calc tex={`${F(q.d)} \\times ${q.n} = ${B(show, F(last - q.L0))}${u('cm')}`} />
            <Step>Chiều dài trung bình của bắp khi đó là:</Step>
            <Calc tex={`${F(q.L0)} + ${B(show, F(last - q.L0))} = ${B(show, F(last))}${u('cm')}`} />
            <Step>So với ban đầu, chiều dài bắp đã tăng:</Step>
            <Calc tex={`${B(show, F(last - q.L0))} \\chia ${F(q.L0)} \\times 100\\% ${eq(exact)} ${B(show, F(pct, 1))}\\%`} />
            <Step>{`Con người chủ động chọn đặc điểm mong muốn nên đây là chọn lọc ${show ? 'nhân tạo' : '?'}.`}</Step>
            <Answer show={show} items={[`${fmt(last)} cm`, `tăng ${exact ? '' : 'khoảng '}${fmt(pct, 1)}%`, 'chọn lọc nhân tạo']} />
          </>
        }
        playLabels={playLabels('Gieo và chọn giống', 'Gieo tiếp', 'Gieo lại')}
      />
    );
  }

  // xét 1 000 con lúc đầu mỗi thế hệ; tỉ lệ của thế hệ sau bằng tỉ lệ trong nhóm sống sót
  const share = [q.p0];
  for (let i = 0; i < q.g; i++) {
    const [b, x] = [share[i] * q.sN, (100 - share[i]) * q.sX];
    share.push((100 * b) / (b + x));
  }
  const [b0, x0] = [q.p0 * 10, 1000 - q.p0 * 10];
  const [b1, x1] = [(b0 * q.sN) / 100, (x0 * q.sX) / 100];
  const one = (x: number) => `${isExact(x, 1) ? '' : '≈ '}${fmt(x, 1)}%`;
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Một quần thể bọ cánh cứng sống trên nền đất nâu có <Num tone="a">{q.p0}%</Num> bọ nâu, còn lại là bọ xanh. Trước khi sinh sản, <Num tone="a">{q.sN}%</Num> bọ nâu và{' '}
          <Num tone="b">{q.sX}%</Num> bọ xanh sống sót, số còn lại bị chim ăn. Giả sử con giống bố mẹ và các con sống sót sinh sản như nhau. Tính tỉ lệ bọ nâu ở thế hệ 1. Sau{' '}
          <Num tone="t">{q.g} thế hệ</Num>, tỉ lệ này thay đổi thế nào?
        </p>
      }
      draw={(p: p5) => drawNatural(p, { share, sN: q.sN, sX: q.sX, t: sim.t, started: sim.started, done: sim.done, result: `Sau ${q.g} thế hệ, bọ nâu tăng từ ${q.p0}% lên ${one(share[q.g]).replace('≈', 'khoảng')}` })}
      canvasLabel="Quần thể bọ nâu và bọ xanh trên nền đất nâu, cạnh đồ thị tỉ lệ bọ nâu qua các thế hệ."
      readout={[
        { label: 'Ban đầu', value: `${q.p0}% bọ nâu`, tone: 'time' },
        { label: 'Thế hệ 1', value: show ? one(share[1]) : '?', tone: 'b' },
        { label: `Thế hệ ${q.g}`, value: show ? one(share[q.g]) : '?', tone: 'a' },
      ]}
      fields={
        <>
          <ParamField ex={ex} k="p0" label="Tỉ lệ bọ nâu ban đầu" tone="a" min={5} max={60} step={5} unit="%" />
          <ParamField ex={ex} k="sN" label="Bọ nâu sống sót" tone="a" min={40} max={95} step={5} unit="%" />
          <ParamField ex={ex} k="sX" label="Bọ xanh sống sót" tone="b" min={10} max={90} step={5} unit="%" />
          <ParamField ex={ex} k="g" label="Số thế hệ" tone="t" min={2} max={10} unit="thế hệ" />
        </>
      }
      solution={
        <>
          <Step>{`Xét 1 000 con ban đầu: có ${b0} bọ nâu và ${x0} bọ xanh. Số con sống sót là:`}</Step>
          <Calc tex={`\\text{Bọ nâu: } ${b0} \\times ${q.sN}\\% = ${B(show, F(b1, 1))}\\;(\\text{con})`} />
          <Calc tex={`\\text{Bọ xanh: } ${x0} \\times ${q.sX}\\% = ${B(show, F(x1, 1))}\\;(\\text{con})`} />
          <Step>Tỉ lệ bọ nâu ở thế hệ 1 bằng tỉ lệ bọ nâu trong số sống sót:</Step>
          <Calc tex={`${B(show, F(b1, 1))} \\chia (${B(show, F(b1, 1))} + ${B(show, F(x1, 1))}) \\times 100\\% ${eq(isExact(share[1], 1))} ${B(show, F(share[1], 1))}\\%`} />
          <Step>{`Tính tương tự cho các thế hệ sau, đến thế hệ ${q.g} tỉ lệ bọ nâu là ${show ? one(share[q.g]).replace('≈', 'khoảng') : '?'}.`}</Step>
          <Step>{`Bọ nâu thích nghi với nền đất nâu hơn nên tỉ lệ của chúng ${show ? 'tăng dần' : '?'}.`}</Step>
          <Answer show={show} items={[`thế hệ 1: ${one(share[1])}`, `thế hệ ${q.g}: ${one(share[q.g])}`]} />
        </>
      }
      playLabels={playLabels('Cho chọn lọc', 'Tiếp tục', 'Làm lại')}
    />
  );
}
