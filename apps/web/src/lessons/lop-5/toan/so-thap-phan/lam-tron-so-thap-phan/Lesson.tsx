'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { DecimalField, Num, formChoice, playLabels } from '@/components/Controls';
import { Answer, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { S5, places, scaled, unscale, viDec } from '@/lib/num5';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawRounding } from './sketch';

type To = 0 | 1 | 2;

export interface Params {
  value: string;
  to: To;
}

const FORMS = [
  { value: '0', label: 'Đến số tự nhiên gần nhất' },
  { value: '1', label: 'Đến hàng phần mười' },
  { value: '2', label: 'Đến hàng phần trăm' },
] as const;
const TARGET = ['số tự nhiên gần nhất', 'hàng phần mười', 'hàng phần trăm'];
const NEXT = ['hàng phần mười', 'hàng phần trăm', 'hàng phần nghìn'];
/** số mẫu khi đổi dạng đề mà số đang có quá ít chữ số */
const SAMPLE: Record<To, string> = { 0: '8.3', 1: '24.75', 2: '6.284' };

const LABELS = playLabels('Làm tròn', 'Tiếp tục', 'Xem lại');

export default function LamTronLesson() {
  const ex = useExercises(EXERCISES);
  const { value, to } = ex.params;
  const d = places(value);
  const valid = d > to;
  const unit = 10 ** Math.max(d - to, 0);
  const whole = scaled(value, d);
  const lo = Math.floor(whole / unit);
  const rest = whole - lo * unit;
  const digit = value.split('.')[1]?.[to] ?? '0';
  const up = Number(digit) >= 5;
  const result = unscale(up ? lo + 1 : lo, to);

  const sim = useSimulation({ total: 2, enabled: valid, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed && valid;
  const notice = valid ? null : `Số này không có chữ số ở ${NEXT[to]}, không cần làm tròn. Hãy viết thêm chữ số ở phần thập phân.`;

  return (
    <LessonLayout
      slug="lam-tron-so-thap-phan"
      sim={sim}
      exercises={ex}
      notice={notice}
      problem={
        <p>
          Làm tròn số <Num tone="a">{viDec(value)}</Num> đến <Num tone="t">{TARGET[to]}</Num>.
        </p>
      }
      draw={(p: p5) =>
        drawRounding(p, {
          value, lo: unscale(lo, to), hi: unscale(lo + 1, to), at: rest / unit, up, digit, placeName: NEXT[to],
          index: value.indexOf('.') + 1 + to, t: valid ? sim.t : 0, done: sim.done,
        })
      }
      canvasLabel={`Tia số từ ${viDec(unscale(lo, to))} đến ${viDec(unscale(lo + 1, to))}, số ${viDec(value)} trượt về mốc gần hơn.`}
      readout={[
        { label: 'Số đã cho', value: viDec(value), tone: 'a' },
        { label: `Chữ số ${NEXT[to]}`, value: valid ? digit : '–', tone: 'time' },
        { label: 'Làm tròn thành', value: show ? viDec(result) : '?' },
      ]}
      forms={formChoice({ options: FORMS, value: String(to) as '0' | '1' | '2', onChange: (v) => { const n = Number(v) as To; ex.setForm(d > n ? { to: n } : { to: n, value: SAMPLE[n] }); } })}
      fields={
        <DecimalField id="fV" label="Số cần làm tròn" tone="a" value={value} onChange={(v) => ex.edit({ value: v })} hint="Dùng dấu phẩy cho số thập phân, ví dụ 24,75" maxDigits={6} />
      }
      solution={
        valid ? (
          <>
            <Step>{`Xét chữ số ${NEXT[to]}: $${digit} ${Number(digit) === 5 ? '=' : up ? '>' : '<'} 5$ nên làm tròn ${show ? (up ? 'lên' : 'xuống') : '…'}.`}</Step>
            <Step>{`Làm tròn số $${S5(value)}$ đến ${TARGET[to]} được $${B(show, S5(result))}$.`}</Step>
            <Answer show={show} items={[`$${S5(result)}$`]} />
          </>
        ) : (
          <Step>{notice}</Step>
        )
      }
      rules={[
        { term: 'Đến số tự nhiên gần nhất', text: 'so sánh chữ số hàng phần mười với 5' },
        { term: 'Đến hàng phần mười', text: 'so sánh chữ số hàng phần trăm với 5' },
        { term: 'Đến hàng phần trăm', text: 'so sánh chữ số hàng phần nghìn với 5' },
        { term: 'Bé hơn 5', text: 'làm tròn xuống; từ 5 trở lên thì làm tròn lên' },
      ]}
      playLabels={LABELS}
    />
  );
}
