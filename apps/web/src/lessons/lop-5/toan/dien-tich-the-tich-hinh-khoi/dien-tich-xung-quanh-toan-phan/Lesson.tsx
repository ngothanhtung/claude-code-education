'use client';

import dynamic from 'next/dynamic';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { N5, clean, f5 } from '@/lib/num5';
import { B, UN } from '@/lib/tex';
import { EXERCISES } from './exercises';

const Scene = dynamic(() => import('./Scene'), { ssr: false, loading: () => <div className="scene3d" /> });

type Form = 'hop' | 'lapphuong';

export interface Params {
  form: Form;
  find: 'xq' | 'tp';
  a: number;
  b: number;
  c: number;
}

const FORMS = [
  { value: 'hop', label: 'Hình hộp chữ nhật' },
  { value: 'lapphuong', label: 'Hình lập phương' },
] as const;
const FIND = [
  { value: 'xq', label: 'Diện tích xung quanh' },
  { value: 'tp', label: 'Diện tích toàn phần' },
] as const;

/** Chiều dài không ngắn hơn chiều rộng */
const fix = (q: Params): Params => (q.form === 'hop' && q.b > q.a ? { ...q, b: q.a } : q);
const LABELS = playLabels('Mở hộp ra', 'Mở tiếp', 'Đóng lại và xem lại');
const M2 = `\\;(${UN('cm²')})`;

export default function DienTichHopLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, find, a } = ex.params;
  const cube = form === 'lapphuong';
  const b = cube ? a : ex.params.b;
  const c = cube ? a : ex.params.c;
  const total = find === 'tp';
  const side = clean((a + b) * 2 * c);
  const bases = clean(a * b * 2);
  const all = clean(side + bases);
  const answer = total ? all : side;
  const sim = useSimulation({ total: 2, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;
  const what = total ? 'toàn phần' : 'xung quanh';
  const L = (x: number) => <Num tone="t">{f5(x)} cm</Num>;

  return (
    <LessonLayout
      slug="dien-tich-xung-quanh-toan-phan"
      sim={sim}
      exercises={ex}
      problem={
        cube ? (
          <p>
            Tính diện tích {what} của một chiếc hộp dạng hình lập phương có cạnh {L(a)}.
          </p>
        ) : (
          <p>
            Tính diện tích {what} của một chiếc hộp dạng hình hộp chữ nhật có chiều dài {L(a)}, chiều rộng {L(b)} và chiều cao {L(c)}.
          </p>
        )
      }
      scene={<Scene cube={cube} total={total} a={a} b={b} c={c} t={sim.t} />}
      readout={[
        { label: cube ? 'Cạnh' : 'Chu vi mặt đáy', value: cube ? `${f5(a)} cm` : show ? `${f5((a + b) * 2)} cm` : '? cm', tone: 'time' },
        { label: 'Diện tích xung quanh', value: show ? `${f5(side)} cm²` : '? cm²', tone: 'time' },
        ...(total ? [
          { label: 'Hai mặt đáy', value: show ? `${f5(bases)} cm²` : '? cm²', tone: 'a' as const },
          { label: 'Diện tích toàn phần', value: show ? `${f5(all)} cm²` : '? cm²' },
        ] : []),
      ]}
      forms={formChoice({ legend: 'Hình', options: FORMS, value: form, onChange: (f) => ex.setForm(f === 'hop' ? { form: f, a: 6, b: 4, c: 5 } : { form: f, a: 5 }) })}
      mode={<Segmented name="find" legend="Cần tính" options={FIND} value={find} onChange={(v) => ex.edit({ find: v })} />}
      fields={
        <>
          <RangeField id="sA" label={cube ? 'Cạnh' : 'Chiều dài'} tone="t" min={1} max={12} step={0.5} value={a} display={`${f5(a)} cm`} onChange={(v) => ex.edit({ a: v })} />
          <RangeField id="sB" label="Chiều rộng" tone="t" min={1} max={12} step={0.5} value={b} display={`${f5(b)} cm`} onChange={(v) => ex.edit({ b: v })} hidden={cube} />
          <RangeField id="sC" label="Chiều cao" tone="t" min={1} max={12} step={0.5} value={c} display={`${f5(c)} cm`} onChange={(v) => ex.edit({ c: v })} hidden={cube} />
        </>
      }
      solution={
        cube ? (
          <>
            <Step>{`Diện tích ${what} của chiếc hộp là:`}</Step>
            <Calc tex={`${N5(a)} \\times ${N5(a)} \\times ${total ? 6 : 4} = ${B(show, N5(answer))}${M2}`} />
            <Answer show={show} items={[`$${N5(answer)}\\,${UN('cm²')}$`]} />
          </>
        ) : (
          <>
            <Step>Diện tích xung quanh của chiếc hộp là:</Step>
            <Calc tex={`(${N5(a)} + ${N5(b)}) \\times 2 \\times ${N5(c)} = ${B(show, N5(side))}${M2}`} />
            {total && (
              <>
                <Step>Diện tích hai mặt đáy của chiếc hộp là:</Step>
                <Calc tex={`${N5(a)} \\times ${N5(b)} \\times 2 = ${B(show, N5(bases))}${M2}`} />
                <Step>Diện tích toàn phần của chiếc hộp là:</Step>
                <Calc tex={`${B(show, N5(side))} + ${B(show, N5(bases))} = ${B(show, N5(all))}${M2}`} />
              </>
            )}
            <Answer show={show} items={[`$${N5(answer)}\\,${UN('cm²')}$`]} />
          </>
        )
      }
      rules={[
        { key: 'hop-xq', term: 'Diện tích xung quanh hình hộp chữ nhật', text: 'chu vi mặt đáy × chiều cao (cùng đơn vị đo)' },
        { key: 'hop-tp', term: 'Diện tích toàn phần hình hộp chữ nhật', text: 'diện tích xung quanh + diện tích hai mặt đáy' },
        { key: 'lapphuong-xq', term: 'Diện tích xung quanh hình lập phương', text: 'diện tích một mặt × 4' },
        { key: 'lapphuong-tp', term: 'Diện tích toàn phần hình lập phương', text: 'diện tích một mặt × 6' },
      ]}
      activeRule={`${form}-${find}`}
      playLabels={LABELS}
    />
  );
}
