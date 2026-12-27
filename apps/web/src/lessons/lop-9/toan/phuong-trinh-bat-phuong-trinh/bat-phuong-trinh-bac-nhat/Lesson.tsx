'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { Rich } from '@/components/Tex';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { lin, q, qTex, qUni, qVal, uni } from '@/lib/alg';
import { fmtG } from '@/lib/format';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawInequation } from './sketch';

type Op = 'lt' | 'gt' | 'le' | 'ge';

export interface Params {
  form: 'co-ban' | 'hai-ve';
  a: number;
  b: number;
  c: number;
  d: number;
  op: Op;
}

const FORMS = [
  { value: 'co-ban', label: 'Vế phải bằng 0' },
  { value: 'hai-ve', label: 'Ẩn ở cả hai vế' },
] as const;
const OPS = [
  { value: 'lt', label: '<' },
  { value: 'gt', label: '>' },
  { value: 'le', label: '≤' },
  { value: 'ge', label: '≥' },
] as const;
const TEX = { lt: '<', gt: '>', le: '\\le', ge: '\\ge' } as const;
const SIGN = { lt: '<', gt: '>', le: '≤', ge: '≥' } as const;
const FLIP = { lt: 'gt', gt: 'lt', le: 'ge', ge: 'le' } as const;
const LABELS = playLabels('Thử các số', 'Tiếp tục', 'Thử lại');

const fix = (p: Params): Params => (p.form === 'hai-ve' && p.a === p.c ? { ...p, c: p.c === 5 ? 4 : p.c + 1 || 1 } : p);

export default function BatPhuongTrinhLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, a, b, op } = ex.params;
  const two = form === 'hai-ve';
  const c = two ? ex.params.c : 0;
  const d = two ? ex.params.d : 0;
  const sim = useSimulation({ total: 2, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;

  const K = a - c;
  const R = d - b;
  const r = q(R, K);
  const last: Op = K < 0 ? FLIP[op] : op;
  const problem = `${lin(a, b)} ${TEX[op]} ${lin(c, d)}`;
  const uniProblem = `${uni(lin(a, b))} ${SIGN[op]} ${uni(lin(c, d))}`;
  const ans = `x ${TEX[last]} ${qTex(r)}`;

  return (
    <LessonLayout
      slug="bat-phuong-trinh-bac-nhat"
      sim={sim}
      exercises={ex}
      problem={<p><Rich text={`Giải bất phương trình $${problem}$.`} /></p>}
      draw={(p: p5) => drawInequation(p, {
        title: uniProblem, at: qVal(r), mark: qUni(r), right: last === 'gt' || last === 'ge', closed: last === 'le' || last === 'ge',
        answer: `x ${SIGN[last]} ${qUni(r)}`, t: sim.t, done: sim.done,
      })}
      canvasLabel="Trục số: các số nguyên được thử lần lượt, phần tô xanh là các nghiệm của bất phương trình."
      readout={[
        { label: 'Bất phương trình', value: uniProblem, tone: 'time' },
        { label: 'Hệ số của x sau khi chuyển vế', value: show ? fmtG(K) : '?', tone: 'a' },
        { label: 'Nghiệm', value: show ? `x ${SIGN[last]} ${qUni(r)}` : '?', tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      mode={<Segmented name="op" legend="Dấu của bất phương trình" options={OPS} value={op} onChange={(v) => ex.edit({ op: v })} />}
      fields={
        <>
          <ParamField ex={ex} k="a" label="Hệ số của x (vế trái)" tone="a" min={-5} max={5} nonZero />
          <ParamField ex={ex} k="b" label="Hệ số tự do (vế trái)" tone="a" min={-12} max={12} />
          {two && <ParamField ex={ex} k="c" label="Hệ số của x (vế phải)" tone="b" min={-5} max={5} nonZero />}
          {two && <ParamField ex={ex} k="d" label="Hệ số tự do (vế phải)" tone="b" min={-12} max={12} />}
        </>
      }
      solution={
        <>
          <Step>Ta có:</Step>
          <Calc tex={problem} />
          {two ? (
            <>
              <Calc tex={`${lin(a, 0)} ${c < 0 ? '+' : '-'} ${lin(Math.abs(c), 0)} ${TEX[op]} ${d} ${b < 0 ? '+' : '-'} ${Math.abs(b)}`} />
              <Calc tex={`${lin(K, 0)} ${TEX[op]} ${B(show, String(R))}`} />
            </>
          ) : (
            <Calc tex={`${lin(K, 0)} ${TEX[op]} ${B(show, String(R + 0))}`} />
          )}
          {K !== 1 && <Step>{K === -1 ? 'Nhân hai vế với số âm −1, bất đẳng thức đổi chiều:' : `Chia hai vế cho ${K < 0 ? 'số âm' : 'số dương'} ${fmtG(K)}, bất đẳng thức ${K < 0 ? 'đổi chiều' : 'giữ nguyên chiều'}:`}</Step>}
          {K !== 1 && <Calc tex={B(show, ans)} />}
          <Answer lead="Vậy nghiệm của bất phương trình là" show={show} items={[`$${ans}$`]} />
        </>
      }
      rules={[
        { term: 'Chuyển vế', text: 'chuyển một hạng tử sang vế kia thì đổi dấu hạng tử đó' },
        { key: 'duong', term: 'Nhân (chia) với số dương', text: 'giữ nguyên chiều của bất phương trình' },
        { key: 'am', term: 'Nhân (chia) với số âm', text: 'đổi chiều của bất phương trình' },
      ]}
      activeRule={K < 0 ? 'am' : 'duong'}
      playLabels={LABELS}
    />
  );
}
