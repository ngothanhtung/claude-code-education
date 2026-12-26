'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Tex } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { FR, S5, readDecimal, unscale, viDec } from '@/lib/num5';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawDecimal } from './sketch';

type Form = 'viet' | 'hang';

export interface Params {
  form: Form;
  int: number;
  n: number;
  places: 1 | 2 | 3;
}

const FORMS = [
  { value: 'viet', label: 'Viết thành số thập phân' },
  { value: 'hang', label: 'Giá trị của mỗi chữ số' },
] as const;
const PLACES = [
  { value: 1, label: '10' },
  { value: 2, label: '100' },
  { value: 3, label: '1 000' },
] as const;
const NAMES = ['phần mười', 'phần trăm', 'phần nghìn'];

const fix = (q: Params): Params => ({ ...q, n: Math.max(1, Math.min(q.n, 10 ** q.places - 1)) });
const LABELS = playLabels('Tô màu', 'Tô tiếp', 'Xem lại');

export default function KhaiNiemLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, int, n, places } = ex.params;
  const den = 10 ** places;
  const value = unscale(int * den + n, places);
  const digits = value.split('.')[1];
  const read = readDecimal(value);
  const sim = useSimulation({ total: places + 1, defaultDuration: 4 + places * 2, resetOn: ex.params });
  const show = sim.revealed;
  const source = `${int > 0 ? int : ''}${FR(n, den)}`;

  return (
    <LessonLayout
      slug="khai-niem-so-thap-phan"
      sim={sim}
      exercises={ex}
      problem={
        form === 'viet' ? (
          <p>
            Viết {int > 0 ? 'hỗn số' : 'phân số thập phân'} <Tex src={source} /> thành số thập phân rồi đọc số đó.
          </p>
        ) : (
          <p>
            Cho số thập phân <Num tone="a">{viDec(value)}</Num>. Nêu phần nguyên, phần thập phân và giá trị của mỗi chữ số ở phần
            thập phân.
          </p>
        )
      }
      draw={(p: p5) => drawDecimal(p, { int, digits, read, t: sim.t, done: sim.done })}
      canvasLabel={`Các hình vuông 100 ô biểu diễn số ${viDec(value)} và bảng giá trị theo hàng.`}
      readout={[
        { label: 'Phần nguyên', value: show ? String(int) : '?', tone: 'time' },
        { label: 'Phần thập phân', value: show ? digits : '?', tone: 'a' },
        { label: 'Số thập phân', value: show || form === 'hang' ? viDec(value) : '?' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      mode={<Segmented name="places" legend="Mẫu số của phần phân số" options={PLACES} value={places} onChange={(v) => ex.edit({ places: v, n: Math.max(1, Math.round((n / den) * 10 ** v)) })} />}
      fields={
        <>
          <RangeField id="sI" label="Phần nguyên" tone="t" min={0} max={3} step={1} value={int} display={String(int)} onChange={(v) => ex.edit({ int: v })} />
          <RangeField id="sN" label="Tử số của phần phân số" tone="a" min={1} max={den - 1} step={1} value={n} display={String(n)} onChange={(v) => ex.edit({ n: v })} />
        </>
      }
      solution={
        form === 'viet' ? (
          <>
            <Step>{`Mẫu số ${viDec(String(den))} có ${places} chữ số 0 nên phần thập phân có ${places} chữ số:`}</Step>
            <Calc tex={`${source} = ${B(show, S5(value))}`} />
            {show && <Step>{`Đọc là: ${read}.`}</Step>}
            <Answer show={show} items={[`$${S5(value)}$`]} />
          </>
        ) : (
          <>
            <Step>{`Số $${S5(value)}$ có phần nguyên là ${show ? int : '…'}, phần thập phân là ${show ? digits : '…'}.`}</Step>
            {digits.split('').map((c, i) => (
              <Step key={i}>{`Chữ số ${c} thuộc hàng ${NAMES[i]}, có giá trị là $${B(show, c === '0' ? '0' : FR(Number(c), 10 ** (i + 1)))}$.`}</Step>
            ))}
            <Answer show={show} items={[`phần nguyên: ${int}`, `phần thập phân: ${digits}`]} />
          </>
        )
      }
      rules={[
        { term: 'Số thập phân', text: 'gồm phần nguyên và phần thập phân, phân cách bằng dấu phẩy' },
        { term: 'Các hàng ở phần thập phân', text: 'phần mười, phần trăm, phần nghìn,…' },
        { term: 'Hai hàng liền nhau', text: 'hơn kém nhau 10 lần' },
        { term: 'Đọc số thập phân', text: 'đọc phần nguyên, đọc “phẩy”, rồi đọc phần thập phân' },
      ]}
      playLabels={LABELS}
    />
  );
}
