'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { DecimalField, Num, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { S5, places, trimZeros, viDec } from '@/lib/num5';
import { B, U } from '@/lib/tex';
import { divide } from './divide';
import { EXERCISES } from './exercises';
import { drawDivision } from './sketch';

type Form = 'sotunhien' | 'thapphan';

export interface Params {
  form: Form;
  a: string;
  b: string;
}

const FORMS = [
  { value: 'sotunhien', label: 'Chia cho số tự nhiên' },
  { value: 'thapphan', label: 'Chia cho số thập phân' },
] as const;
const LABELS = playLabels('Chia từng bước', 'Chia tiếp', 'Xem lại');

export default function ChiaLesson() {
  const ex = useExercises(EXERCISES);
  const { form, a, b } = ex.params;
  const share = form === 'sotunhien';
  const wrongKind = share ? places(b) > 0 : places(b) === 0;
  const tooLong = b.replace('.', '').length > 3;
  const valid = !wrongKind && !tooLong;
  const div = divide(a, valid ? b : '2');
  const quotient = trimZeros(div.quotient);
  const total = div.steps.length + (div.shift > 0 ? 1 : 0);
  const sim = useSimulation({ total, enabled: valid, defaultDuration: 3 * total, resetOn: ex.params });
  const show = sim.revealed && valid;
  const eq = div.exact ? '=' : '\\approx';
  const unit = share ? 'l' : 'kg';

  let notice: string | null = null;
  if (wrongKind) notice = share ? 'Số can phải là số tự nhiên. Muốn chia cho số thập phân, hãy chọn dạng “Chia cho số thập phân”.' : 'Ở dạng này số chia là số thập phân, ví dụ 2,1.';
  else if (tooLong) notice = 'Số chia chỉ nên có tối đa 3 chữ số.';

  return (
    <LessonLayout
      slug="chia-so-thap-phan"
      sim={sim}
      exercises={ex}
      notice={notice}
      problem={
        share ? (
          <p>
            Người ta rót đều <Num tone="a">{viDec(a)} l</Num> dầu vào <Num tone="b">{viDec(b)} can</Num>. Hỏi mỗi can có bao nhiêu lít
            dầu?
          </p>
        ) : (
          <p>
            Một thanh sắt dài <Num tone="b">{viDec(b)} m</Num> cân nặng <Num tone="a">{viDec(a)} kg</Num>. Hỏi 1 m thanh sắt đó cân
            nặng bao nhiêu ki-lô-gam?
          </p>
        )
      }
      draw={(p: p5) => drawDivision(p, { ...div, a, b: valid ? b : '2', t: valid ? sim.t : 0, done: sim.done })}
      canvasLabel={`Đặt tính chia ${viDec(a)} cho ${viDec(b)}, từng lượt chia từ trái sang phải.`}
      readout={[
        { label: 'Số bị chia', value: viDec(a), tone: 'a' },
        { label: 'Số chia', value: viDec(b), tone: 'b' },
        { label: 'Chuyển dấu phẩy', value: div.shift > 0 ? `sang phải ${div.shift} chữ số` : 'không cần', tone: 'time' },
        { label: 'Thương', value: show ? `${div.exact ? '' : '≈ '}${viDec(quotient)}` : '?' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm(f === 'sotunhien' ? { form: f, a: '8.4', b: '4' } : { form: f, a: '7.56', b: '2.1' }) })}
      fields={
        <>
          <DecimalField id="fA" label={share ? 'Lượng dầu (l)' : 'Cân nặng (kg)'} tone="a" value={a} onChange={(v) => ex.edit({ a: v })} hint="Dùng dấu phẩy cho số thập phân, ví dụ 8,4" maxDigits={4} />
          <DecimalField id="fB" label={share ? 'Số can' : 'Chiều dài (m)'} tone="b" value={b} onChange={(v) => ex.edit({ b: v })} hint={share ? 'Số tự nhiên, ví dụ 4' : 'Số thập phân, ví dụ 2,1'} maxDigits={3} />
        </>
      }
      solution={
        valid ? (
          <>
            <Step>{share ? 'Mỗi can có số lít dầu là:' : '1 m thanh sắt đó cân nặng là:'}</Step>
            <Calc tex={`${S5(a)} \\chiaTH ${S5(b)} ${show ? eq : '='} ${B(show, S5(quotient))}${U(unit)}`} />
            <Answer show={show} items={[`${div.exact ? '' : 'khoảng '}$${S5(quotient)}\\,\\text{${unit}}$${share ? ' dầu' : ''}`]} />
          </>
        ) : (
          <Step>{notice}</Step>
        )
      }
      rules={[
        { key: 'sotunhien', term: 'Chia cho số tự nhiên', text: 'chia phần nguyên, viết dấu phẩy vào thương rồi chia tiếp phần thập phân' },
        { key: 'thapphan', term: 'Chia cho số thập phân', text: 'chuyển dấu phẩy ở cả hai số sang bên phải số chữ số như nhau để số chia là số tự nhiên' },
        { term: 'Còn dư', text: 'viết thêm chữ số 0 vào bên phải số dư rồi chia tiếp' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
