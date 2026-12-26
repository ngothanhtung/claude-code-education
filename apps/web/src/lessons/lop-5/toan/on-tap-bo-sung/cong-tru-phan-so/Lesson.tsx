'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { RangeField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Tex } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { FR, reduce } from '@/lib/num5';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawFractions } from './sketch';

export interface Params {
  op: 'cong' | 'tru';
  a: number;
  b: number;
  c: number;
  d: number;
}

const FORMS = [
  { value: 'cong', label: 'Phép cộng' },
  { value: 'tru', label: 'Phép trừ' },
] as const;
const DENOMS = [2, 3, 4, 5, 6].map((n) => ({ value: n, label: String(n) }));

const fix = (q: Params): Params => ({ ...q, a: Math.min(q.a, q.b - 1), c: Math.min(q.c, q.d - 1) });
const LABELS = playLabels('Quy đồng', 'Tiếp tục', 'Xem lại');

export default function CongTruPhanSoLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { op, a, b, c, d } = ex.params;
  const plus = op === 'cong';
  const M = b * d;
  const n1 = a * d;
  const n2 = c * b;
  const n = plus ? n1 + n2 : n1 - n2;
  const [rn, rd] = reduce(Math.max(n, 1), M);

  let notice: string | null = null;
  if (b === d) notice = 'Hai phân số đã cùng mẫu số. Hãy chọn hai mẫu số khác nhau để quy đồng.';
  else if (!plus && n <= 0) notice = 'Khối lượng đã bán phải bé hơn khối lượng ban đầu. Hãy đổi lại các phân số.';
  const valid = notice === null;

  const sim = useSimulation({ total: 2, enabled: valid, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed && valid;
  const sign = plus ? '+' : '-';
  const A = <Tex src={FR(a, b)} />;
  const C = <Tex src={FR(c, d)} />;

  return (
    <LessonLayout
      slug="cong-tru-phan-so"
      sim={sim}
      exercises={ex}
      notice={notice}
      problem={
        plus ? (
          <p>
            Một cửa hàng buổi sáng bán được {A} tạ gạo, buổi chiều bán được {C} tạ gạo. Hỏi cả ngày cửa hàng bán được bao
            nhiêu tạ gạo?
          </p>
        ) : (
          <p>
            Một cửa hàng có {A} tạ gạo, đã bán {C} tạ gạo. Hỏi cửa hàng còn lại bao nhiêu tạ gạo?
          </p>
        )
      }
      draw={(p: p5) => drawFractions(p, { plus, a, b, c, d, t: valid ? sim.t : 0, done: sim.done })}
      canvasLabel={`Hai hình chữ nhật biểu diễn ${a}/${b} và ${c}/${d}, cùng chia thành ${M} ô rồi ${plus ? 'gộp' : 'bớt'} các ô tô màu.`}
      readout={[
        { label: 'Phân số thứ nhất', value: `${a}/${b}`, tone: 'a' },
        { label: 'Phân số thứ hai', value: `${c}/${d}`, tone: 'b' },
        { label: 'Mẫu số chung', value: `${b} × ${d} = ${M}`, tone: 'time' },
        { label: plus ? 'Tổng' : 'Hiệu', value: show ? `${rn}/${rd}` : '?' },
      ]}
      forms={formChoice({ legend: 'Phép tính', options: FORMS, value: op, onChange: (v) => ex.setForm(v === 'tru' && n1 <= n2 ? { op: v, a: 3, b: 4, c: 2, d: 3 } : { op: v }) })}
      mode={
        <>
          <Segmented name="b" legend="Mẫu số thứ nhất" options={DENOMS} value={b} onChange={(v) => ex.edit({ b: v })} />
          <Segmented name="d" legend="Mẫu số thứ hai" options={DENOMS} value={d} onChange={(v) => ex.edit({ d: v })} />
        </>
      }
      fields={
        <>
          <RangeField id="sA" label="Tử số thứ nhất" tone="a" min={1} max={Math.max(b - 1, 1)} step={1} value={a} display={String(a)} onChange={(v) => ex.edit({ a: v })} />
          <RangeField id="sC" label="Tử số thứ hai" tone="b" min={1} max={Math.max(d - 1, 1)} step={1} value={c} display={String(c)} onChange={(v) => ex.edit({ c: v })} />
        </>
      }
      solution={
        !valid ? (
          <Step>{notice}</Step>
        ) : (
          <>
            <Step>{plus ? 'Cả ngày cửa hàng bán được số tạ gạo là:' : 'Cửa hàng còn lại số tạ gạo là:'}</Step>
            <Calc tex={`${FR(a, b)} ${sign} ${FR(c, d)} = ${FR(`${a} \\times ${d}`, `${b} \\times ${d}`)} ${sign} ${FR(`${c} \\times ${b}`, `${d} \\times ${b}`)}`} />
            <Calc tex={`= ${FR(n1, M)} ${sign} ${FR(n2, M)} = ${FR(B(show, String(n)), M)}${show && rd !== M ? ` = ${rd === 1 ? rn : FR(rn, rd)}` : ''}\\;(\\text{tạ})`} />
            <Answer show={show} items={[`$${rd === 1 ? rn : FR(rn, rd)}$ tạ gạo`]} />
          </>
        )
      }
      rules={[
        { term: 'Cộng, trừ hai phân số khác mẫu số', text: 'quy đồng mẫu số hai phân số, rồi cộng, trừ hai phân số đã quy đồng' },
        { term: 'Mẫu số chung', text: 'có thể lấy tích của hai mẫu số' },
        { term: 'Kết quả', text: 'nên rút gọn về phân số tối giản' },
      ]}
      playLabels={LABELS}
    />
  );
}
