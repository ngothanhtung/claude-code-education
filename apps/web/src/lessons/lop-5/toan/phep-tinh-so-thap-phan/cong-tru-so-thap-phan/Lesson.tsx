'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { DecimalField, Num, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { S5, trimZeros, viDec } from '@/lib/num5';
import { B, U } from '@/lib/tex';
import { columnSum } from './column';
import { EXERCISES } from './exercises';
import { drawColumns } from './sketch';

export interface Params {
  op: 'cong' | 'tru';
  a: string;
  b: string;
}

const FORMS = [
  { value: 'cong', label: 'Phép cộng' },
  { value: 'tru', label: 'Phép trừ' },
] as const;
const LABELS = playLabels('Tính từng cột', 'Tính tiếp', 'Xem lại');

export default function CongTruLesson() {
  const ex = useExercises(EXERCISES);
  const { op, a, b } = ex.params;
  const plus = op === 'cong';
  const valid = plus || Number(a) > Number(b);
  const sum = columnSum(a, valid ? b : '0', plus);
  const n = sum.cols.length;
  const sim = useSimulation({ total: n, enabled: valid, defaultDuration: 2.5 * n, resetOn: ex.params });
  const show = sim.revealed && valid;
  const result = trimZeros(sum.result);
  const notice = valid ? null : 'Số bị trừ phải lớn hơn số trừ. Hãy tăng số thứ nhất hoặc giảm số thứ hai.';

  return (
    <LessonLayout
      slug="cong-tru-so-thap-phan"
      sim={sim}
      exercises={ex}
      notice={notice}
      problem={
        plus ? (
          <p>
            Buổi sáng bác Năm thu hoạch được <Num tone="a">{viDec(a)} tạ</Num> cà chua, buổi chiều thu hoạch được{' '}
            <Num tone="b">{viDec(b)} tạ</Num>. Hỏi cả ngày bác Năm thu hoạch được bao nhiêu tạ cà chua?
          </p>
        ) : (
          <p>
            Một cuộn dây dài <Num tone="a">{viDec(a)} m</Num>, đã cắt đi <Num tone="b">{viDec(b)} m</Num>. Hỏi cuộn dây còn lại dài
            bao nhiêu mét?
          </p>
        )
      }
      draw={(p: p5) => drawColumns(p, { ...sum, plus, t: valid ? sim.t : 0, done: sim.done })}
      canvasLabel={`Đặt tính ${viDec(a)} ${plus ? 'cộng' : 'trừ'} ${viDec(b)}, tính từng cột từ phải sang trái.`}
      readout={[
        { label: plus ? 'Số hạng thứ nhất' : 'Số bị trừ', value: viDec(a), tone: 'a' },
        { label: plus ? 'Số hạng thứ hai' : 'Số trừ', value: viDec(b), tone: 'b' },
        { label: plus ? 'Tổng' : 'Hiệu', value: show ? viDec(result) : '?' },
      ]}
      forms={formChoice({ legend: 'Phép tính', options: FORMS, value: op, onChange: (v) => ex.setForm(v === 'tru' && Number(a) <= Number(b) ? { op: v, a: b, b: a } : { op: v }) })}
      fields={
        <>
          <DecimalField id="fA" label={plus ? 'Số hạng thứ nhất' : 'Số bị trừ'} tone="a" value={a} onChange={(v) => ex.edit({ a: v })} hint="Dùng dấu phẩy cho số thập phân, ví dụ 3,75" maxDigits={5} />
          <DecimalField id="fB" label={plus ? 'Số hạng thứ hai' : 'Số trừ'} tone="b" value={b} onChange={(v) => ex.edit({ b: v })} hint="Nhập số khác để đổi đề" maxDigits={5} />
        </>
      }
      solution={
        valid ? (
          <>
            <Step>{plus ? 'Cả ngày bác Năm thu hoạch được số tạ cà chua là:' : 'Cuộn dây còn lại dài là:'}</Step>
            <Calc tex={`${S5(a)} ${plus ? '+' : '-'} ${S5(b)} = ${B(show, S5(result))}${U(plus ? 'tạ' : 'm')}`} />
            <Answer show={show} items={[plus ? `$${S5(result)}$ tạ cà chua` : `$${S5(result)}\\,\\text{m}$`]} />
          </>
        ) : (
          <Step>{notice}</Step>
        )
      }
      rules={[
        { term: 'Đặt tính', text: 'các chữ số cùng hàng thẳng cột, dấu phẩy thẳng cột với nhau' },
        { term: 'Tính', text: 'cộng hoặc trừ như với các số tự nhiên' },
        { term: 'Dấu phẩy ở kết quả', text: 'thẳng cột với các dấu phẩy ở trên' },
      ]}
      playLabels={LABELS}
    />
  );
}
