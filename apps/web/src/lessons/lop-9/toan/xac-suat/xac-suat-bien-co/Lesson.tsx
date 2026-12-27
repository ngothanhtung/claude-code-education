'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { q, qTex } from '@/lib/alg';
import { fmt, isExact } from '@/lib/format';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawEvent } from './sketch';

export interface Params {
  form: 'xuc-xac' | 'the';
  /** tổng số chấm bằng s, hoặc ít nhất s */
  kind: 'bang' | 'it-nhat';
  s: number;
  n: number;
  k: number;
}

const FORMS = [
  { value: 'xuc-xac', label: 'Gieo hai con xúc xắc' },
  { value: 'the', label: 'Rút một thẻ' },
] as const;
const KINDS = [
  { value: 'bang', label: 'Tổng bằng' },
  { value: 'it-nhat', label: 'Tổng ít nhất' },
] as const;
const LABELS = playLabels('Đếm kết quả', 'Đếm tiếp', 'Đếm lại');

export default function XacSuatLesson() {
  const ex = useExercises(EXERCISES);
  const { form, kind, s, n, k } = ex.params;
  const dice = form === 'xuc-xac';
  const sim = useSimulation({ total: 1, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;

  const good = (v: number) => (dice ? (kind === 'bang' ? v === s : v >= s) : v % k === 0);
  const pairs = Array.from({ length: 36 }, (_, i) => [Math.floor(i / 6) + 1, (i % 6) + 1] as const);
  const favourable = dice
    ? pairs.filter(([a, b]) => good(a + b)).map(([a, b]) => `(${a}; ${b})`)
    : Array.from({ length: n }, (_, i) => i + 1).filter(good).map(String);
  const total = dice ? 36 : n;
  const count = favourable.length;
  const pr = q(count, total);
  const raw = `\\frac{${count}}{${total}}`;
  const value = (count / total) * 100;
  const percent = `${isExact(value, 1) ? '' : '≈ '}${fmt(value, 1)}%`;
  const event = dice ? (kind === 'bang' ? `Tổng số chấm bằng ${s}` : `Tổng số chấm ít nhất là ${s}`) : `Số trên thẻ chia hết cho ${k}`;
  const list = count > 12 ? `${favourable.slice(0, 8).join(dice ? ', ' : '; ')}, …, ${favourable[count - 1]}` : favourable.join(dice ? ', ' : '; ');

  return (
    <LessonLayout
      slug="xac-suat-bien-co"
      sim={sim}
      exercises={ex}
      problem={
        dice ? (
          <p>
            Gieo đồng thời hai con xúc xắc cân đối, đồng chất. Tính xác suất của biến cố E: “Tổng số chấm xuất hiện trên hai con xúc xắc{' '}
            {kind === 'bang' ? 'bằng' : 'ít nhất là'} <Num tone="a">{s}</Num>”.
          </p>
        ) : (
          <p>
            Một hộp có <Num tone="b">{n} thẻ</Num> cùng loại đánh số từ 1 đến {n}. Rút ngẫu nhiên một thẻ. Tính xác suất của biến cố E: “Số ghi trên thẻ chia hết cho{' '}
            <Num tone="a">{k}</Num>”.
          </p>
        )
      }
      draw={(p: p5) => drawEvent(p, {
        dice, n, good, event: dice ? `tổng ${kind === 'bang' ? 'bằng' : 'ít nhất'} ${s}` : `chia hết cho ${k}`, count,
        result: `P(E) = ${count}/${total}${pr.d === total ? '' : ` = ${pr.d === 1 ? pr.n : `${pr.n}/${pr.d}`}`}`, t: sim.t, done: sim.done,
      })}
      canvasLabel={dice ? 'Bảng 36 kết quả khi gieo hai con xúc xắc, các ô thuận lợi được tô đỏ.' : `${n} thẻ đánh số, các thẻ thuận lợi được tô đỏ.`}
      readout={[
        { label: 'Số kết quả có thể', value: String(total), tone: 'b' },
        { label: 'Kết quả thuận lợi', value: show ? String(count) : '?', tone: 'a' },
        { label: 'Xác suất', value: show ? (pr.d === 1 ? String(pr.n) : `${pr.n}/${pr.d}`) : '?', sub: show ? percent : undefined, tone: 'time' },
      ]}
      forms={formChoice({ legend: 'Phép thử', options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      mode={dice ? <Segmented name="kind" legend="Biến cố" options={KINDS} value={kind} onChange={(v) => ex.edit({ kind: v })} /> : undefined}
      fields={
        dice ? (
          <ParamField ex={ex} k="s" label="Tổng số chấm" tone="a" min={2} max={12} />
        ) : (
          <>
            <ParamField ex={ex} k="n" label="Số thẻ trong hộp" tone="b" min={10} max={36} unit="thẻ" />
            <ParamField ex={ex} k="k" label="Chia hết cho" tone="a" min={2} max={9} />
          </>
        )
      }
      solution={
        <>
          <Step>{dice ? 'Mỗi kết quả là một cặp (a; b), trong đó a, b là số chấm trên hai con xúc xắc.' : `Mỗi thẻ là một kết quả có thể, tất cả có ${n} kết quả.`}</Step>
          <Step>{`Các kết quả này đồng khả năng, $n(\\Omega) = ${dice ? '6 \\times 6 = 36' : n}$.`}</Step>
          <Step>{`Các kết quả thuận lợi cho E: ${show ? list : '?'}.`}</Step>
          <Step>{`Có ${show ? count : '?'} kết quả thuận lợi, $n(E) = ${B(show, String(count))}$.`}</Step>
          <Calc tex={`P(E) = \\frac{n(E)}{n(\\Omega)} = ${show ? `${raw}${qTex(pr) === raw ? '' : ` = ${qTex(pr)}`}` : `\\frac{\\blank}{${total}}`}`} />
          <Answer show={show} items={[`$P(E) = ${qTex(pr)}$`]} />
          {show && <Step>{`E là biến cố: “${event}”.`}</Step>}
        </>
      }
      rules={[
        { key: 'xs', term: 'Xác suất của biến cố E', text: '$P(E) = \\frac{n(E)}{n(\\Omega)}$ khi các kết quả có thể là đồng khả năng' },
        { term: 'Kết quả thuận lợi cho E', text: 'kết quả làm cho biến cố E xảy ra; $n(E)$ là số kết quả đó' },
        { term: 'Các bước', text: 'kiểm tra tính đồng khả năng, đếm $n(\\Omega)$, đếm $n(E)$, lập tỉ số' },
      ]}
      activeRule="xs"
      playLabels={LABELS}
    />
  );
}
