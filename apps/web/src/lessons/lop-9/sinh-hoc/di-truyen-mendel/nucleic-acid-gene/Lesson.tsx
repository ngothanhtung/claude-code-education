'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import SeqField from '@/components/SeqField';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, fmtG } from '@/lib/format';
import { complement, countOf, seqTex } from '@/lib/genetics';
import { B, N as F, U } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawCounts, drawPairing } from './sketch';

export interface Params {
  form: 'bo-sung' | 'so-luong' | 'phan-tram';
  /** trình tự mạch 1 */
  seq: string;
  /** tổng số nucleotide của gene và số nucleotide loại A */
  N: number;
  A: number;
  /** phần trăm nucleotide loại A */
  pA: number;
}

const FORMS = [
  { value: 'bo-sung', label: 'Viết mạch bổ sung' },
  { value: 'so-luong', label: 'Số nucleotide, chiều dài' },
  { value: 'phan-tram', label: 'Tỉ lệ phần trăm' },
] as const;
const PAIR = playLabels('Ghép cặp base', 'Ghép tiếp', 'Ghép lại');
const COUNT = playLabels('Đếm nucleotide', 'Đếm tiếp', 'Đếm lại');
const RULES = [
  { key: 'bs', term: 'Nguyên tắc bổ sung', text: 'A liên kết với T bằng 2 liên kết hydrogen, G liên kết với C bằng 3 liên kết hydrogen' },
  { key: 'sl', term: 'Trong phân tử DNA', text: '$A = T;\\ G = C;\\ A + G = N \\chia 2$' },
  { key: 'dai', term: 'Chiều dài', text: '$L = N \\chia 2 \\times 0{,}34\\,\\text{nm}$' },
  { term: 'Gene', text: 'một đoạn của phân tử DNA mang thông tin mã hóa một sản phẩm: chuỗi polypeptide hoặc RNA' },
  { term: 'RNA', text: 'thường có một mạch, dùng base U thay cho T' },
];
const fix = (q: Params): Params => ({ ...q, A: Math.min(q.A, q.N / 2 - 50) });

export default function NucleicAcidLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const pairing = q.form === 'bo-sung';
  const sim = useSimulation({ total: pairing ? q.seq.length : q.form === 'so-luong' ? 3 : 2, defaultDuration: 8, resetOn: ex.params });
  const show = sim.revealed;
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) });
  const common = { slug: 'nucleic-acid-gene' as const, sim, exercises: ex, forms, rules: RULES };

  if (pairing) {
    const comp = complement(q.seq);
    const at = countOf(q.seq, 'A') + countOf(q.seq, 'T');
    const gc = q.seq.length - at;
    const H = 2 * at + 3 * gc;
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Một đoạn mạch của phân tử DNA có trình tự nucleotide là <Num tone="t">{[...q.seq].join('–')}</Num>. Viết trình tự nucleotide của đoạn mạch bổ sung và tính số liên kết
            hydrogen giữa hai mạch của đoạn DNA này.
          </p>
        }
        draw={(p: p5) => drawPairing(p, { seq: q.seq, comp, t: sim.t, started: sim.started, done: sim.done, result: `2 × ${at} + 3 × ${gc} = ${H} liên kết hydrogen` })}
        canvasLabel="Hai mạch DNA ghép với nhau theo nguyên tắc bổ sung."
        readout={[
          { label: 'Số cặp nucleotide', value: String(q.seq.length), tone: 'time' },
          { label: 'Cặp A–T và T–A', value: show ? String(at) : '?', tone: 'b' },
          { label: 'Cặp G–C và C–G', value: show ? String(gc) : '?', tone: 'a' },
          { label: 'Liên kết hydrogen', value: show ? String(H) : '?', tone: 'plain' },
        ]}
        fields={<SeqField id="seq" label="Trình tự mạch 1" value={q.seq} letters="ATGC" min={6} max={12} onChange={(seq) => ex.edit({ seq })} />}
        solution={
          <>
            <Step>Theo nguyên tắc bổ sung: A liên kết với T, G liên kết với C.</Step>
            <Calc tex={`\\text{Mạch 1: } ${seqTex(q.seq)}`} />
            <Calc tex={`\\text{Mạch 2: } ${B(show, seqTex(comp))}`} />
            <Step>{`Đoạn DNA có ${show ? at : '?'} cặp A–T (hoặc T–A) và ${show ? gc : '?'} cặp G–C (hoặc C–G).`}</Step>
            <Step>Số liên kết hydrogen giữa hai mạch là:</Step>
            <Calc tex={`2 \\times ${B(show, String(at))} + 3 \\times ${B(show, String(gc))} = ${B(show, String(H))}`} />
            <Answer show={show} items={[[...comp].join('–'), `${H} liên kết hydrogen`]} />
          </>
        }
        activeRule="bs"
        playLabels={PAIR}
      />
    );
  }

  if (q.form === 'phan-tram') {
    const pG = 50 - q.pA;
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Phân tích một phân tử DNA, người ta thấy nucleotide loại A chiếm <Num tone="b">{q.pA}%</Num> tổng số nucleotide. Tính tỉ lệ phần trăm của mỗi loại nucleotide còn lại.
          </p>
        }
        draw={(p: p5) => drawCounts(p, { values: [q.pA, q.pA, pG, pG], labels: [`${q.pA}%`, `${q.pA}%`, `${pG}%`, `${pG}%`], t: sim.t, started: sim.started, done: sim.done, result: `A = T = ${q.pA}%,  G = C = ${pG}%` })}
        canvasLabel="Phân tử DNA xoắn kép và cột tỉ lệ của bốn loại nucleotide."
        readout={[
          { label: 'A', value: `${q.pA}%`, tone: 'b' },
          { label: 'T', value: show ? `${q.pA}%` : '?', tone: 'a' },
          { label: 'G', value: show ? `${pG}%` : '?', tone: 'time' },
          { label: 'C', value: show ? `${pG}%` : '?', tone: 'plain' },
        ]}
        fields={<ParamField ex={ex} k="pA" label="Tỉ lệ nucleotide loại A" tone="b" min={10} max={40} unit="%" />}
        solution={
          <>
            <Step>Theo nguyên tắc bổ sung, trong phân tử DNA có A = T và G = C.</Step>
            <Calc tex={`\\%T = \\%A = ${B(show, String(q.pA))}\\%`} />
            <Step>{'Vì $\\%A + \\%T + \\%G + \\%C = 100\\%$ nên $\\%A + \\%G = 50\\%$.'}</Step>
            <Calc tex={`\\%G = \\%C = 50\\% - ${q.pA}\\% = ${B(show, String(pG))}\\%`} />
            <Answer show={show} items={[`$\\%T = ${q.pA}\\%$`, `$\\%G = \\%C = ${pG}\\%$`]} />
          </>
        }
        activeRule="sl"
        playLabels={COUNT}
      />
    );
  }

  const half = q.N / 2;
  const G = half - q.A;
  const L = half * 0.34;
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Một gene có <Num tone="t">{q.N} nucleotide</Num>, trong đó có <Num tone="b">{q.A} nucleotide loại A</Num>. Tính số nucleotide mỗi loại còn lại và chiều dài của gene. Biết mỗi
          cặp nucleotide dài 0,34 nm.
        </p>
      }
      draw={(p: p5) => drawCounts(p, { values: [q.A, q.A, G, G], labels: [String(q.A), String(q.A), String(G), String(G)], t: sim.t, started: sim.started, done: sim.done, span: `L = ${fmtG(L)} nm`, result: `A = T = ${q.A},  G = C = ${G},  L = ${fmtG(L)} nm` })}
      canvasLabel="Phân tử DNA xoắn kép và cột số lượng của bốn loại nucleotide."
      readout={[
        { label: 'A = T', value: show ? String(q.A) : '?', tone: 'b' },
        { label: 'G = C', value: show ? String(G) : '?', tone: 'time' },
        { label: 'Chiều dài', value: show ? `${fmtG(L)} nm` : '?', tone: 'a' },
        { label: 'Số chu kì xoắn', value: show ? fmt(q.N / 20) : '?', tone: 'plain' },
      ]}
      fields={
        <>
          <ParamField ex={ex} k="N" label="Tổng số nucleotide" tone="t" min={1200} max={3600} step={100} />
          <ParamField ex={ex} k="A" label="Số nucleotide loại A" tone="b" min={100} max={1500} step={20} />
        </>
      }
      solution={
        <>
          <Step>Theo nguyên tắc bổ sung, A = T và G = C.</Step>
          <Calc tex={`T = A = ${B(show, String(q.A))}`} />
          <Step>Tổng số nucleotide loại A và G bằng một nửa số nucleotide của gene:</Step>
          <Calc tex={`A + G = ${q.N} \\chia 2 = ${B(show, String(half))}`} />
          <Calc tex={`G = C = ${B(show, String(half))} - ${q.A} = ${B(show, String(G))}`} />
          <Step>{`Gene có ${show ? half : '?'} cặp nucleotide nên chiều dài của gene là:`}</Step>
          <Calc tex={`L = ${B(show, String(half))} \\times 0{,}34 = ${B(show, F(L))}${U('nm')}`} />
          <Answer show={show} items={[`$T = ${q.A}$`, `$G = C = ${G}$`, `$L = ${F(L)}\\,\\text{nm}$`]} />
        </>
      }
      activeRule="dai"
      playLabels={COUNT}
    />
  );
}
