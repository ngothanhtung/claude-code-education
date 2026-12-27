'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import SeqField from '@/components/SeqField';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmtG } from '@/lib/format';
import { complement, countOf, seqTex, transcribe } from '@/lib/genetics';
import { B, N as F } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawReplication, drawTranscription } from './sketch';

export interface Params {
  form: 'phien-ma' | 'tai-ban';
  /** mạch khuôn, viết từ đầu 3′ */
  seq: string;
  /** số nucleotide của gene, số lần tái bản */
  N: number;
  k: number;
}

const FORMS = [
  { value: 'phien-ma', label: 'Phiên mã tạo mRNA' },
  { value: 'tai-ban', label: 'Tái bản DNA' },
] as const;
const RULES = [
  { key: 'tb', term: 'Tái bản DNA', text: 'từ một DNA mẹ tạo ra hai DNA con giống nhau và giống DNA mẹ, mỗi DNA con giữ lại một mạch cũ' },
  { key: 'sl', term: 'Sau k lần tái bản', text: '$\\text{số DNA} = 2^k$, số nucleotide môi trường cung cấp $= N \\times (2^k - 1)$' },
  { key: 'pm', term: 'Phiên mã', text: 'tổng hợp RNA dựa trên mạch khuôn của gene: A–U, T–A, G–C, C–G' },
  { term: 'Ba loại RNA', text: 'mRNA mang thông tin, tRNA vận chuyển amino acid, rRNA tham gia cấu tạo ribosome' },
];

export default function TaiBanPhienMaLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const rep = q.form === 'tai-ban';
  const sim = useSimulation({ total: rep ? q.k : q.seq.length, defaultDuration: rep ? 3 + q.k * 1.5 : 9, resetOn: ex.params });
  const show = sim.revealed;
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) });
  const common = { slug: 'tai-ban-phien-ma' as const, sim, exercises: ex, forms, rules: RULES };

  if (rep) {
    const n = 2 ** q.k;
    const need = q.N * (n - 1);
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Một phân tử DNA có <Num tone="t">{q.N} nucleotide</Num> tái bản liên tiếp <Num tone="b">{q.k} lần</Num>. Tính số phân tử DNA được tạo thành, số phân tử DNA còn chứa mạch
            của DNA ban đầu và số nucleotide tự do môi trường đã cung cấp.
          </p>
        }
        draw={(p: p5) => drawReplication(p, { k: q.k, t: sim.t, started: sim.started, done: sim.done, result: `${n} phân tử DNA, cần ${fmtG(need)} nucleotide` })}
        canvasLabel="Cây tái bản DNA: mỗi phân tử tách hai mạch và tạo ra hai phân tử con."
        readout={[
          { label: 'Số DNA tạo thành', value: show ? String(n) : '?', tone: 'b' },
          { label: 'DNA còn mạch cũ', value: show ? '2' : '?', tone: 'time' },
          { label: 'Nucleotide cung cấp', value: show ? fmtG(need) : '?', tone: 'a' },
        ]}
        fields={
          <>
            <ParamField ex={ex} k="k" label="Số lần tái bản" tone="b" min={1} max={5} unit="lần" />
            <ParamField ex={ex} k="N" label="Số nucleotide của DNA" tone="t" min={600} max={6000} step={200} />
          </>
        }
        solution={
          <>
            <Step>Sau mỗi lần tái bản, số phân tử DNA tăng gấp đôi.</Step>
            <Calc tex={`\\text{Số DNA} = 2^{${q.k}} = ${B(show, String(n))}\\;(\\text{phân tử})`} />
            <Step>Hai mạch của DNA ban đầu không mất đi mà nằm ở hai phân tử DNA khác nhau.</Step>
            <Step>{`Vậy có ${show ? 2 : '?'} phân tử DNA còn chứa mạch ban đầu.`}</Step>
            <Step>{`Tổng số nucleotide của ${show ? n : '?'} phân tử DNA trừ đi số nucleotide ban đầu:`}</Step>
            <Calc tex={`${B(show, String(n))} \\times ${F(q.N)} - ${F(q.N)} = ${F(q.N)} \\times (${B(show, String(n))} - 1) = ${B(show, F(need))}`} />
            <Answer show={show} items={[`${n} phân tử DNA`, '2 phân tử còn mạch cũ', `${fmtG(need)} nucleotide`]} />
          </>
        }
        activeRule="sl"
        playLabels={playLabels('Cho tái bản')}
      />
    );
  }

  const mrna = transcribe(q.seq);
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Một đoạn mạch khuôn của gene có trình tự <Num tone="t">3′–{[...q.seq].join('–')}–5′</Num>. Viết trình tự nucleotide của đoạn mRNA được phiên mã từ mạch khuôn này. Đoạn mRNA
          có bao nhiêu nucleotide loại U?
        </p>
      }
      draw={(p: p5) => drawTranscription(p, { template: q.seq, coding: complement(q.seq), mrna, t: sim.t, started: sim.started, done: sim.done })}
      canvasLabel="Enzyme trượt trên mạch khuôn của gene, mRNA dài dần theo nguyên tắc bổ sung."
      readout={[
        { label: 'Độ dài mạch khuôn', value: `${q.seq.length} nucleotide`, tone: 'time' },
        { label: 'Đã phiên mã', value: `${Math.floor(sim.t)} nucleotide`, tone: 'b' },
        { label: 'Số U trên mRNA', value: show ? String(countOf(mrna, 'U')) : '?', tone: 'a' },
      ]}
      fields={<SeqField id="seq" label="Mạch khuôn, viết từ đầu 3′" value={q.seq} letters="ATGC" min={6} max={12} onChange={(seq) => ex.edit({ seq })} />}
      solution={
        <>
          <Step>mRNA được tổng hợp theo nguyên tắc bổ sung với mạch khuôn:</Step>
          <Step>A khuôn với U, T khuôn với A, G khuôn với C, C khuôn với G.</Step>
          <Calc tex={`\\text{Mạch khuôn: 3′–}${seqTex(q.seq)}\\text{–5′}`} />
          <Calc tex={`\\text{mRNA: 5′–}${B(show, seqTex(mrna))}\\text{–3′}`} />
          <Step>{`Số U trên mRNA bằng số A trên mạch khuôn, tức là ${show ? countOf(q.seq, 'A') : '?'}.`}</Step>
          <Answer show={show} items={[`5′–${[...mrna].join('–')}–3′`, `${countOf(mrna, 'U')} nucleotide loại U`]} />
        </>
      }
      activeRule="pm"
      playLabels={playLabels('Phiên mã', 'Phiên mã tiếp', 'Phiên mã lại')}
    />
  );
}
