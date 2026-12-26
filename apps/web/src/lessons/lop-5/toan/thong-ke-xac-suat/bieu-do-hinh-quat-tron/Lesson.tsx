'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { B, U } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { SPORTS, drawPie } from './sketch';

type Form = 'doc' | 'thieu';

export interface Params {
  form: Form;
  total: number;
  /** phần trăm ba môn đầu */
  p: readonly [number, number, number];
  ask: number;
}

const FORMS = [
  { value: 'doc', label: 'Tính số học sinh của một phần' },
  { value: 'thieu', label: 'Tìm phần chưa ghi' },
] as const;
const ASK = SPORTS.map((label, value) => ({ value, label }));
const LABELS = playLabels('Đọc biểu đồ', 'Tiếp tục', 'Xem lại');

export default function BieuDoLesson() {
  const ex = useExercises(EXERCISES);
  const { form, total, p } = ex.params;
  const missing = form === 'thieu';
  const ask = missing ? 3 : ex.params.ask;
  const parts = [...p, 100 - p[0] - p[1] - p[2]];
  const count = (total * parts[ask]) / 100;
  const sim = useSimulation({ total: 2, defaultDuration: 5, resetOn: ex.params });
  const show = sim.revealed;
  const sport = SPORTS[ask].toLowerCase();

  // giữ phần còn lại ít nhất 5%
  const setPart = (i: number, v: number) => {
    const next = [...p] as [number, number, number];
    const others = p.reduce((a, b, j) => (j === i ? a : a + b), 0);
    next[i] = Math.min(v, 95 - others);
    ex.edit({ p: next });
  };

  return (
    <LessonLayout
      slug="bieu-do-hinh-quat-tron"
      sim={sim}
      exercises={ex}
      problem={
        missing ? (
          <p>
            Biểu đồ hình quạt tròn cho biết tỉ số phần trăm học sinh yêu thích từng môn thể thao; phần <Num tone="a">{sport}</Num> chưa ghi
            số liệu. Tìm tỉ số phần trăm học sinh thích môn {sport}.
          </p>
        ) : (
          <p>
            Khối lớp 5 có <Num tone="t">{total} học sinh</Num>, mỗi em chọn một môn thể thao yêu thích nhất. Dựa vào biểu đồ hình quạt
            tròn, hãy cho biết có bao nhiêu học sinh chọn môn <Num tone="a">{sport}</Num>.
          </p>
        )
      }
      draw={(q: p5) => drawPie(q, { parts, total, ask, missing, t: sim.t, done: sim.done })}
      canvasLabel={`Biểu đồ hình quạt tròn: ${SPORTS.map((s, i) => `${s} ${missing && i === 3 ? 'chưa ghi' : `${parts[i]}%`}`).join(', ')}.`}
      readout={[
        ...(missing ? [] : [{ label: 'Tổng số học sinh', value: String(total), tone: 'time' as const }]),
        { label: SPORTS[ask], value: missing && !show ? '? %' : `${parts[ask]}%`, tone: 'a' },
        ...(missing ? [] : [{ label: 'Số học sinh', value: show ? String(count) : '?', tone: 'b' as const }]),
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      mode={missing ? undefined : <Segmented name="ask" legend="Môn cần tìm" options={ASK} value={ask} onChange={(v) => ex.edit({ ask: v })} />}
      fields={
        <>
          <RangeField id="sT" label="Tổng số học sinh" tone="t" min={20} max={400} step={20} value={total} display={`${total} học sinh`} onChange={(v) => ex.edit({ total: v })} hidden={missing} />
          {[0, 1, 2].map((i) => (
            <RangeField key={i} id={`sP${i}`} label={SPORTS[i]} tone={i === 1 ? 'b' : i === 0 ? 'a' : 't'} min={5} max={80} step={5} value={p[i]} display={`${p[i]}%`} onChange={(v) => setPart(i, v)} />
          ))}
        </>
      }
      solution={
        missing ? (
          <>
            <Step>Cả hình tròn biểu diễn 100% số học sinh.</Step>
            <Step>{`Tỉ số phần trăm học sinh thích môn ${sport} là:`}</Step>
            <Calc tex={`100\\% - (${p.map((v) => `${v}\\%`).join(' + ')}) = ${B(show, `${parts[3]}\\%`)}`} />
            <Answer show={show} items={[`$${parts[3]}\\%$`]} />
          </>
        ) : (
          <>
            <Step>{`Trên biểu đồ, môn ${sport} chiếm ${parts[ask]}% số học sinh.`}</Step>
            <Step>{`Số học sinh chọn môn ${sport} là:`}</Step>
            <Calc tex={`${total} \\times ${parts[ask]} \\chiaTH 100 = ${B(show, String(count))}${U('học sinh')}`} />
            <Answer show={show} items={[`${count} học sinh`]} />
          </>
        )
      }
      rules={[
        { term: 'Biểu đồ hình quạt tròn', text: 'mỗi hình quạt cho biết tỉ số phần trăm của một phần so với tổng thể' },
        { term: 'Tổng các phần', text: 'luôn bằng 100%' },
        { term: 'So sánh', text: 'hình quạt càng lớn thì tỉ số phần trăm càng lớn' },
      ]}
      playLabels={LABELS}
    />
  );
}
