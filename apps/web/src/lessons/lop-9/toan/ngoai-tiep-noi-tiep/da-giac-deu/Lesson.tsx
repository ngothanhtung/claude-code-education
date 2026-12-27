'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { B, N } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawPolygon } from './sketch';

export interface Params {
  form: 'goc' | 'quay';
  n: number;
}

const FORMS = [
  { value: 'goc', label: 'Góc của đa giác đều' },
  { value: 'quay', label: 'Phép quay giữ nguyên đa giác' },
] as const;
const CUT = playLabels('Chia tam giác', 'Chia tiếp', 'Chia lại');
const TURN = playLabels('Quay đa giác', 'Quay tiếp', 'Quay lại từ đầu');
const NAMES: Record<number, string> = { 3: 'tam giác đều', 4: 'hình vuông', 5: 'ngũ giác đều', 6: 'lục giác đều', 8: 'bát giác đều' };

/** Bỏ n = 7 và n = 11 vì 360° không chia hết */
const fix = (q: Params): Params => ({ ...q, n: Math.max(q.form === 'goc' ? 4 : 3, q.n === 7 ? 8 : q.n === 11 ? 12 : q.n) });

export default function DaGiacDeuLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, n } = ex.params;
  const goc = form === 'goc';
  const sim = useSimulation({ total: goc ? 2 : n, defaultDuration: goc ? 6 : 10, resetOn: ex.params });
  const show = sim.revealed;

  const name = NAMES[n] ?? `đa giác đều ${n} cạnh`;
  const sum = (n - 2) * 180;
  const angle = sum / n;
  const unit = 360 / n;
  const turns = Array.from({ length: n - 1 }, (_, i) => (i + 1) * unit);

  return (
    <LessonLayout
      slug="da-giac-deu"
      sim={sim}
      exercises={ex}
      problem={
        goc ? (
          <p>Tính tổng số đo các góc và số đo mỗi góc của <Num tone="t">{name}</Num>.</p>
        ) : (
          <p>
            Cho <Num tone="t">{name}</Num> có tâm O. Tìm các phép quay thuận chiều tâm O với góc quay nhỏ hơn 360° giữ nguyên hình này.
          </p>
        )
      }
      draw={(p: p5) => drawPolygon(p, {
        n, rotate: !goc, angle: `${N(angle)}°`, t: sim.t, done: sim.done,
        result: goc ? `(${n} − 2) × 180° / ${n} = ${angle}°` : `Góc quay là bội của 360°/${n} = ${unit}°`,
      })}
      canvasLabel={goc ? `Hình ${name} được chia thành các tam giác.` : `Hình ${name} quay quanh tâm, trùng với chính nó sau mỗi ${unit} độ.`}
      readout={
        goc
          ? [
              { label: 'Số cạnh', value: String(n), tone: 'time' },
              { label: 'Tổng các góc', value: show ? `${sum}°` : '?', tone: 'b' },
              { label: 'Mỗi góc', value: show ? `${angle}°` : '?', tone: 'a' },
            ]
          : [
              { label: 'Số cạnh', value: String(n), tone: 'time' },
              { label: 'Góc quay nhỏ nhất', value: show ? `${unit}°` : '?', tone: 'a' },
              { label: 'Số phép quay', value: show ? String(n - 1) : '?', tone: 'b' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={<ParamField ex={ex} k="n" label="Số cạnh của đa giác đều" min={goc ? 4 : 3} max={12} unit="cạnh" />}
      solution={
        goc ? (
          <>
            <Step>{`Các đường chéo kẻ từ một đỉnh chia đa giác thành $${n} - 2 = ${B(show, String(n - 2))}$ tam giác.`}</Step>
            <Step>Tổng số đo các góc của đa giác:</Step>
            <Calc tex={`(${n} - 2) \\times 180^\\circ = ${B(show, `${sum}^\\circ`)}`} />
            <Step>Các góc của đa giác đều bằng nhau nên mỗi góc bằng:</Step>
            <Calc tex={`\\frac{${B(show, `${sum}^\\circ`)}}{${n}} = ${B(show, `${angle}^\\circ`)}`} />
            <Answer show={show} items={[`tổng các góc ${sum}°`, `mỗi góc ${angle}°`]} />
          </>
        ) : (
          <>
            <Step>{`Các đỉnh chia đường tròn ngoại tiếp thành ${n} cung bằng nhau, mỗi cung có số đo:`}</Step>
            <Calc tex={`\\frac{360^\\circ}{${n}} = ${B(show, `${unit}^\\circ`)}`} />
            <Step>Quay theo góc là bội của số đo đó thì mỗi đỉnh tới đúng vị trí của một đỉnh khác.</Step>
            <Answer lead="Vậy có" show={show} items={[`${n - 1} phép quay với các góc quay ${turns.map((x) => `${x}°`).join(', ')}`]} />
          </>
        )
      }
      rules={[
        { term: 'Đa giác đều', text: 'đa giác lồi có các cạnh bằng nhau và các góc bằng nhau' },
        { key: 'goc', term: 'Mỗi góc của đa giác đều n cạnh', text: '$\\frac{(n - 2) \\times 180^\\circ}{n}$' },
        { key: 'quay', term: 'Phép quay giữ nguyên đa giác đều n cạnh', text: 'phép quay quanh tâm với góc là bội của $\\frac{360^\\circ}{n}$' },
      ]}
      activeRule={form}
      playLabels={goc ? CUT : TURN}
    />
  );
}
