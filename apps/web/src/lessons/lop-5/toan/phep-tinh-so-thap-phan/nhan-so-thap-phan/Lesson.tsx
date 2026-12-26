'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { N5, f5 } from '@/lib/num5';
import { B, UN } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawArea } from './sketch';

export interface Params {
  a: number;
  b: number;
}

/** chiều rộng không dài hơn chiều dài */
const fix = (q: Params): Params => ({ ...q, b: Math.min(q.a, q.b) });
const LABELS = playLabels('Đếm ô vuông', 'Đếm tiếp', 'Xem lại');

export default function NhanLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { a, b } = ex.params;
  const A = Math.round(a * 10);
  const M = Math.round(b * 10);
  const decimals = (A % 10 ? 1 : 0) + (M % 10 ? 1 : 0);
  // hai thừa số sau khi bỏ dấu phẩy
  const wa = A % 10 ? A : A / 10;
  const wb = M % 10 ? M : M / 10;
  const area = (A * M) / 100;
  const sim = useSimulation({ total: 2, defaultDuration: 8, resetOn: ex.params });
  const show = sim.revealed;

  return (
    <LessonLayout
      slug="nhan-so-thap-phan"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          Một bồn hoa hình chữ nhật có chiều dài <Num tone="a">{f5(a)} m</Num>, chiều rộng <Num tone="b">{f5(b)} m</Num>. Tính diện
          tích bồn hoa đó.
        </p>
      }
      draw={(p: p5) => drawArea(p, { A, B: M, t: sim.t, done: sim.done })}
      canvasLabel={`Hình chữ nhật ${f5(a)} m × ${f5(b)} m chia thành các ô vuông 1 dm².`}
      readout={[
        { label: 'Chiều dài', value: `${f5(a)} m`, tone: 'a' },
        { label: 'Chiều rộng', value: `${f5(b)} m`, tone: 'b' },
        { label: 'Chữ số thập phân ở hai thừa số', value: `${decimals} chữ số`, tone: 'time' },
        { label: 'Diện tích', value: show ? `${f5(area)} m²` : '? m²' },
      ]}
      fields={
        <>
          <RangeField id="sA" label="Chiều dài" tone="a" min={1} max={6} step={0.1} value={a} display={`${f5(a)} m`} onChange={(v) => ex.edit({ a: v })} />
          <RangeField id="sB" label="Chiều rộng" tone="b" min={0.2} max={3} step={0.1} value={b} display={`${f5(b)} m`} onChange={(v) => ex.edit({ b: v })} />
        </>
      }
      solution={
        <>
          <Step>Diện tích bồn hoa là:</Step>
          <Calc tex={`${N5(a)} \\times ${N5(b)} = ${B(show, N5(area))}\\;(${UN('m²')})`} />
          {decimals > 0 && (
            <>
              <Step>Cách tính: bỏ dấu phẩy rồi nhân như nhân các số tự nhiên:</Step>
              <Calc tex={`${wa} \\times ${wb} = ${B(show, N5(wa * wb))}`} />
              <Step>{`Phần thập phân của hai thừa số có tất cả ${decimals} chữ số, nên dùng dấu phẩy tách ở tích ${decimals} chữ số kể từ phải sang trái.`}</Step>
            </>
          )}
          <Answer show={show} items={[`$${N5(area)}\\,${UN('m²')}$`]} />
        </>
      }
      rules={[
        { term: 'Bước 1', text: 'nhân như nhân các số tự nhiên' },
        { term: 'Bước 2', text: 'đếm xem phần thập phân của cả hai thừa số có bao nhiêu chữ số' },
        { term: 'Bước 3', text: 'dùng dấu phẩy tách ở tích bấy nhiêu chữ số kể từ phải sang trái' },
      ]}
      playLabels={LABELS}
    />
  );
}
