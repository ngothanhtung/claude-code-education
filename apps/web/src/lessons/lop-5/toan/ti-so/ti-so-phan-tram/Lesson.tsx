'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { isExact } from '@/lib/format';
import { FR, N5, f5 } from '@/lib/num5';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawRatio } from './sketch';

type Form = 'tiso' | 'phantram';

export interface Params {
  form: Form;
  a: number;
  b: number;
}

const FORMS = [
  { value: 'tiso', label: 'Tỉ số của hai số' },
  { value: 'phantram', label: 'Tỉ số phần trăm của hai số' },
] as const;

const fix = (q: Params): Params =>
  q.form === 'tiso' ? { ...q, a: Math.min(q.a, 10), b: Math.min(q.b, 10) } : { ...q, b: Math.max(q.b, 10), a: Math.min(q.a, Math.max(q.b, 10)) };
const LABELS = playLabels('Đếm và tô màu', 'Tiếp tục', 'Xem lại');

export default function TiSoLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, a, b } = ex.params;
  const percentForm = form === 'phantram';
  const exact = isExact(a / b, 4);
  // chia chưa hết thì lấy bốn chữ số ở phần thập phân của thương, như SGK
  const q = Math.floor((a * 10000) / b + 1e-9) / 10000;
  const percent = Math.round(q * 10000) / 100;
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  return (
    <LessonLayout
      slug="ti-so-phan-tram"
      sim={sim}
      exercises={ex}
      problem={
        percentForm ? (
          <p>
            Lớp 5A có <Num tone="b">{b} học sinh</Num>, trong đó có <Num tone="a">{a} bạn</Num> thích môn bơi. Tìm tỉ số phần trăm của
            số bạn thích bơi và số học sinh cả lớp.
          </p>
        ) : (
          <p>
            Một nhóm có <Num tone="a">{a} bạn nữ</Num> và <Num tone="b">{b} bạn nam</Num>. Viết tỉ số của số bạn nữ và số bạn nam, tỉ
            số của số bạn nam và số bạn nữ.
          </p>
        )
      }
      draw={(p: p5) => drawRatio(p, { percentForm, a, b, q, percent, exact, t: sim.t, done: sim.done })}
      canvasLabel={percentForm ? `${a} trong ${b} bạn, đối chiếu với lưới 100 ô.` : `Sơ đồ ${a} bạn nữ và ${b} bạn nam.`}
      readout={
        percentForm
          ? [
              { label: 'Thích bơi', value: `${a} bạn`, tone: 'a' },
              { label: 'Cả lớp', value: `${b} bạn`, tone: 'b' },
              { label: 'Thương', value: show ? `${f5(q, 4)}${exact ? '' : '…'}` : '?', tone: 'time' },
              { label: 'Tỉ số phần trăm', value: show ? `${f5(percent, 2)}%` : '? %' },
            ]
          : [
              { label: 'Bạn nữ', value: `${a} bạn`, tone: 'a' },
              { label: 'Bạn nam', value: `${b} bạn`, tone: 'b' },
              { label: 'Tỉ số nữ và nam', value: show ? `${a} : ${b}` : '?' },
              { label: 'Tỉ số nam và nữ', value: show ? `${b} : ${a}` : '?' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm(f === 'tiso' ? { form: f, a: 3, b: 5 } : { form: f, a: 18, b: 40 }) })}
      fields={
        <>
          <RangeField id="sA" label={percentForm ? 'Số bạn thích bơi' : 'Số bạn nữ'} tone="a" min={1} max={percentForm ? b : 10} step={1} value={a} display={`${a} bạn`} onChange={(v) => ex.edit({ a: v })} />
          <RangeField id="sB" label={percentForm ? 'Số học sinh cả lớp' : 'Số bạn nam'} tone="b" min={percentForm ? 10 : 1} max={percentForm ? 50 : 10} step={1} value={b} display={`${b} bạn`} onChange={(v) => ex.edit({ b: v })} />
        </>
      }
      solution={
        percentForm ? (
          <>
            <Step>Tỉ số phần trăm của số bạn thích bơi và số học sinh cả lớp là:</Step>
            <Calc tex={`${a} \\chiaTH ${b} = ${B(show, `${N5(q, 4)}${exact ? '' : '\\ldots'}`)}`} />
            {show && <Calc tex={`${N5(q, 4)}${exact ? '' : '\\ldots'} = ${N5(percent, 2)}\\%`} />}
            {show && !exact && <Step>Phép chia không hết: lấy bốn chữ số ở phần thập phân của thương.</Step>}
            <Answer show={show} items={[`$${N5(percent, 2)}\\%$`]} />
          </>
        ) : (
          <>
            <Step>{`Tỉ số của số bạn nữ và số bạn nam là: $${B(show, `${a} \\chiaTH ${b}`)}$ hay $${B(show, FR(a, b))}$.`}</Step>
            <Step>{`Tỉ số của số bạn nam và số bạn nữ là: $${B(show, `${b} \\chiaTH ${a}`)}$ hay $${B(show, FR(b, a))}$.`}</Step>
            <Answer show={show} items={[`$${FR(a, b)}$`, `$${FR(b, a)}$`]} />
          </>
        )
      }
      rules={[
        { key: 'tiso', term: 'Tỉ số của a và b', text: `$a \\chiaTH b$ hay $${FR('a', 'b')}$ (b khác 0)` },
        { key: 'phantram', term: 'Tỉ số phần trăm của hai số', text: 'tìm thương của hai số đó, nhân nhẩm thương với 100 rồi viết thêm kí hiệu % vào bên phải' },
        { term: 'Kí hiệu %', text: `$${FR(25, 100)} = 25\\%$` },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
