'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { DecimalField, Num, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { S5, viDec } from '@/lib/num5';
import { B } from '@/lib/tex';
import { shiftDecimal } from '../../don-vi-dien-tich/doi-don-vi-do/units';
import { EXERCISES } from './exercises';
import { drawShift } from './sketch';

export interface Params {
  op: 'nhan' | 'chia';
  value: string;
  /** số nhân hoặc số chia là 10^n */
  n: number;
}

const FORMS = [
  { value: 'nhan', label: 'Nhân nhẩm' },
  { value: 'chia', label: 'Chia nhẩm' },
] as const;
const BY = [1, 2, 3, -1, -2, -3].map((n) => ({ value: n, label: viDec(shiftDecimal('1', n)) }));
const LABELS = playLabels('Chuyển dấu phẩy', 'Chuyển tiếp', 'Xem lại');

export default function NhanChiaNhamLesson() {
  const ex = useExercises(EXERCISES);
  const { op, value, n } = ex.params;
  const mul = op === 'nhan';
  const by = shiftDecimal('1', n);
  const shift = mul ? n : -n;
  const steps = Math.abs(shift);
  const result = shiftDecimal(value, shift);
  const sim = useSimulation({ total: steps, defaultDuration: 1.5 + steps * 1.5, resetOn: ex.params });
  const show = sim.revealed;
  const side = shift > 0 ? 'phải' : 'trái';
  const words = ['', 'một', 'hai', 'ba'][steps];

  return (
    <LessonLayout
      slug="nhan-chia-10-100-1000"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          Tính nhẩm: <Num tone="a">{viDec(value)}</Num> {mul ? '×' : ':'} <Num tone="b">{viDec(by)}</Num>
        </p>
      }
      draw={(p: p5) => drawShift(p, { value, result, text: `${viDec(value)} ${mul ? '×' : ':'} ${viDec(by)}`, shift, t: sim.t, done: sim.done })}
      canvasLabel={`Dấu phẩy của số ${viDec(value)} chuyển sang bên ${side} ${steps} chữ số.`}
      readout={[
        { label: 'Số đã cho', value: viDec(value), tone: 'a' },
        { label: mul ? 'Nhân với' : 'Chia cho', value: viDec(by), tone: 'b' },
        { label: 'Chuyển dấu phẩy', value: show ? `sang ${side} ${steps} chữ số` : '?', tone: 'time' },
        { label: 'Kết quả', value: show ? viDec(result) : '?' },
      ]}
      forms={formChoice({ options: FORMS, value: op, onChange: (v) => ex.setForm({ op: v }) })}
      mode={<Segmented name="by" legend={mul ? 'Nhân với' : 'Chia cho'} options={BY} value={n} onChange={(v) => ex.edit({ n: v })} />}
      fields={
        <DecimalField id="fV" label="Số đã cho" tone="a" value={value} onChange={(v) => ex.edit({ value: v })} hint="Dùng dấu phẩy cho số thập phân, ví dụ 3,47" maxDigits={5} />
      }
      solution={
        <>
          <Step>{`${mul ? 'Nhân với' : 'Chia cho'} $${S5(by)}$ thì chuyển dấu phẩy sang bên ${show ? side : '…'} ${words} chữ số:`}</Step>
          <Calc tex={`${S5(value)} ${mul ? '\\times' : '\\chiaTH'} ${S5(by)} = ${B(show, S5(result))}`} />
          <Answer show={show} items={[`$${S5(result)}$`]} />
        </>
      }
      rules={[
        { key: 'phải', term: 'Nhân với 10; 100; 1 000;… (hoặc chia cho 0,1; 0,01; 0,001;…)', text: 'chuyển dấu phẩy sang bên phải một, hai, ba,… chữ số' },
        { key: 'trái', term: 'Chia cho 10; 100; 1 000;… (hoặc nhân với 0,1; 0,01; 0,001;…)', text: 'chuyển dấu phẩy sang bên trái một, hai, ba,… chữ số' },
      ]}
      activeRule={side}
      playLabels={LABELS}
    />
  );
}
