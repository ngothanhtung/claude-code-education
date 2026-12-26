'use client';

import { useMemo } from 'react';
import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { FR, reduce } from '@/lib/num5';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { OUTCOMES, runTrials, type TrialForm } from './experiment';
import { drawTrials } from './sketch';

export interface Params {
  form: TrialForm;
  n: number;
  seed: number;
}

const FORMS = [
  { value: 'dongxu', label: 'Tung đồng xu' },
  { value: 'bong', label: 'Lấy bóng trong hộp' },
] as const;
const LABELS = playLabels('Bắt đầu thí nghiệm', 'Làm tiếp', 'Xem lại');

/** "\frac{10}{20} = \frac{1}{2}", bỏ phần rút gọn khi đã tối giản hoặc bằng 0 */
function ratioTex(k: number, n: number) {
  const [a, b] = reduce(k, n);
  if (k === 0 || b === n) return FR(k, n);
  return `${FR(k, n)} = ${b === 1 ? a : FR(a, b)}`;
}

export default function LapLaiLesson() {
  const ex = useExercises(EXERCISES);
  const { form, n, seed } = ex.params;
  const list = OUTCOMES[form];
  const trials = useMemo(() => runTrials(form, n, seed), [form, n, seed]);
  const counts = list.map((_, i) => trials.filter((v) => v === i).length);
  const sim = useSimulation({ total: n, defaultDuration: Math.min(4 + n / 4, 14), resetOn: ex.params });
  const show = sim.revealed;
  const done = Math.min(Math.floor(sim.t + 1e-9), n);

  return (
    <LessonLayout
      slug="ti-so-lan-lap-lai"
      sim={sim}
      exercises={ex}
      problem={
        form === 'dongxu' ? (
          <p>
            Tung một đồng xu <Num tone="t">{n} lần</Num> liên tiếp và ghi lại mặt xuất hiện. Viết tỉ số mô tả số lần lặp lại của khả năng
            xuất hiện mỗi mặt so với tổng số lần tung.
          </p>
        ) : (
          <p>
            Trong hộp có <Num tone="a">3 quả bóng đỏ</Num>, <Num tone="b">2 quả bóng xanh</Num> và 1 quả bóng vàng. Không nhìn vào hộp, lấy 1
            quả bóng, ghi lại màu rồi trả lại hộp. Làm như vậy <Num tone="t">{n} lần</Num>. Viết tỉ số mô tả số lần lặp lại của khả năng lấy
            được mỗi loại bóng so với tổng số lần lấy.
          </p>
        )
      }
      draw={(p: p5) => drawTrials(p, { form, trials, t: sim.t, done: sim.done })}
      canvasLabel={`Bảng kiểm đếm kết quả ${n} lần ${form === 'dongxu' ? 'tung đồng xu' : 'lấy bóng'}.`}
      readout={[
        { label: 'Đã thực hiện', value: `${done}/${n} lần`, tone: 'time' },
        ...list.map((o, i) => ({ label: o.name, value: show ? `${counts[i]} lần` : '? lần' })),
      ]}
      forms={formChoice({ legend: 'Thí nghiệm', options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <RangeField id="sN" label="Tổng số lần thực hiện" tone="t" min={10} max={60} step={2} value={n} display={`${n} lần`} onChange={(v) => ex.edit({ n: v })} />
          <RangeField id="sS" label="Làm lại thí nghiệm khác" tone="t" min={1} max={20} step={1} value={seed} display={`Lượt ${seed}`} onChange={(v) => ex.edit({ seed: v })} />
        </>
      }
      solution={
        <>
          {list.map((o, i) => (
            <Step key={o.name}>
              {`Khả năng ${o.event} lặp lại ${show ? counts[i] : '…'} lần. Tỉ số là: $${B(show, ratioTex(counts[i], n))}$.`}
            </Step>
          ))}
          <Answer show={show} items={list.map((o, i) => `${o.name}: $${FR(...(counts[i] ? reduce(counts[i], n) : [0, n] as [number, number]))}$`)} />
        </>
      }
      rules={[
        { term: 'Tỉ số cần viết', text: 'số lần lặp lại của sự kiện : tổng số lần thực hiện' },
        { term: 'Kiểm đếm', text: 'mỗi lần xuất hiện ghi một vạch, đủ 5 vạch thành một nhóm' },
        { term: 'Lưu ý', text: 'làm lại thí nghiệm thì số lần lặp lại có thể thay đổi' },
      ]}
      playLabels={LABELS}
    />
  );
}
