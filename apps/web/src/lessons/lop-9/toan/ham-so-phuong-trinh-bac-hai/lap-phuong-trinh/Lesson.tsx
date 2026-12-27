'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { quad } from '@/lib/alg';
import { fmt, fmtG } from '@/lib/format';
import { B, N } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawGarden } from './sketch';

export interface Params {
  form: 'vuon' | 'loi-di';
  x: number;
  k: number;
  a: number;
  b: number;
}

const FORMS = [
  { value: 'vuon', label: 'Kích thước mảnh đất' },
  { value: 'loi-di', label: 'Lối đi quanh vườn' },
] as const;
const LABELS = playLabels('Dựng hình', 'Tiếp tục', 'Dựng lại');

/** Chiều rộng mảnh đất là số nguyên; lối đi rộng 0,5 đến 4 m; vườn có chiều dài lớn hơn chiều rộng */
function fix(q: Params): Params {
  const x = q.form === 'vuon' ? Math.max(5, Math.round(q.x)) : Math.min(4, q.x);
  return { ...q, x, b: Math.min(q.b, q.a) };
}

export default function LapPhuongTrinhLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, x, k, a, b } = ex.params;
  const path = form === 'loi-di';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const area = path ? (a + 2 * x) * (b + 2 * x) : x * (x + k);
  // vuon: x² + kx − S = 0; loi-di chia hai vế cho 2: 2x² + (a + b)x − (S − ab)/2 = 0
  const [A, H, C] = path ? [2, a + b, (a * b - area) / 2] : [1, k, -area];
  const other = C / A / x;
  const delta = H * H - 4 * A * C;

  return (
    <LessonLayout
      slug="lap-phuong-trinh"
      sim={sim}
      exercises={ex}
      problem={
        path ? (
          <p>
            Một mảnh vườn hình chữ nhật có chiều dài <Num tone="b">{a} m</Num>, chiều rộng <Num tone="b">{b} m</Num>. Người ta làm một lối đi rộng đều nhau bao
            quanh vườn, khi đó diện tích cả vườn và lối đi là <Num tone="t">{fmtG(area)} m²</Num>. Tính bề rộng của lối đi.
          </p>
        ) : (
          <p>
            Một mảnh đất hình chữ nhật có chiều dài hơn chiều rộng <Num tone="b">{k} m</Num> và diện tích <Num tone="t">{fmtG(area)} m²</Num>. Tính chiều dài và
            chiều rộng của mảnh đất.
          </p>
        )
      }
      draw={(p: p5) => drawGarden(p, {
        path, x, k, a, b, area, equation: path ? `(${a} + 2x)(${b} + 2x) = ${fmtG(area)}` : `x(x + ${k}) = ${fmtG(area)}`, t: sim.t, done: sim.done,
      })}
      canvasLabel={path ? 'Vườn hình chữ nhật có lối đi rộng đều bao quanh.' : 'Mảnh đất hình chữ nhật, chiều dài hơn chiều rộng.'}
      readout={
        path
          ? [
              { label: 'Diện tích vườn', value: `${fmtG(a * b)} m²`, tone: 'b' },
              { label: 'Vườn và lối đi', value: `${fmtG(area)} m²`, tone: 'time' },
              { label: 'Bề rộng lối đi', value: show ? `${fmt(x)} m` : '? m', tone: 'a' },
            ]
          : [
              { label: 'Diện tích', value: `${fmtG(area)} m²`, tone: 'time' },
              { label: 'Chiều rộng', value: show ? `${x} m` : '? m', tone: 'a' },
              { label: 'Chiều dài', value: show ? `${x + k} m` : '? m', tone: 'b' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        path ? (
          <>
            <ParamField ex={ex} k="a" label="Chiều dài vườn" tone="b" min={8} max={30} unit="m" />
            <ParamField ex={ex} k="b" label="Chiều rộng vườn" tone="b" min={5} max={a} unit="m" />
            <ParamField ex={ex} k="x" label="Bề rộng lối đi" tone="a" min={0.5} max={4} step={0.5} unit="m" />
          </>
        ) : (
          <>
            <ParamField ex={ex} k="x" label="Chiều rộng mảnh đất" tone="a" min={5} max={40} unit="m" />
            <ParamField ex={ex} k="k" label="Chiều dài hơn chiều rộng" tone="b" min={1} max={20} unit="m" />
          </>
        )
      }
      solution={
        <>
          <Step>{`Gọi $x$ (m) là ${path ? 'bề rộng của lối đi' : 'chiều rộng của mảnh đất'}. Điều kiện: $x > 0$.`}</Step>
          {path
            ? <Step>{`Cả vườn và lối đi là hình chữ nhật có hai cạnh $${a} + 2x$ (m) và $${b} + 2x$ (m).`}</Step>
            : <Step>{`Chiều dài của mảnh đất là $x + ${k}$ (m).`}</Step>}
          <Step>Theo đề bài ta có phương trình:</Step>
          <Calc tex={path ? `(${a} + 2x)(${b} + 2x) = ${N(area)}` : `x(x + ${k}) = ${N(area)}`} />
          <Calc tex={`${quad(A, H, C)} = 0`} />
          <Calc tex={`\\Delta = ${H}^2 - 4 \\times ${A} \\times (${N(C)}) = ${B(show, N(delta))}`} />
          <Calc tex={`x_1 = ${B(show, N(x))};\\quad x_2 = ${B(show, N(other))}`} />
          {show && <Step>{`Vì $x > 0$ nên nhận $x = ${N(x)}$, loại $x = ${N(other)}$.`}</Step>}
          <Answer show={show} items={path ? [`lối đi rộng ${fmt(x)} m`] : [`chiều rộng ${x} m`, `chiều dài ${x + k} m`]} />
        </>
      }
      rules={[
        { term: 'Bước 1', text: 'lập phương trình: chọn ẩn, đặt điều kiện, biểu diễn các đại lượng theo ẩn' },
        { term: 'Bước 2', text: 'giải phương trình' },
        { term: 'Bước 3', text: 'đối chiếu nghiệm với điều kiện của ẩn rồi trả lời' },
      ]}
      playLabels={LABELS}
    />
  );
}
