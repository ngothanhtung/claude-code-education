'use client';

import type p5 from 'p5';
import CodonTable from '@/components/CodonTable';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import SeqField from '@/components/SeqField';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { codonTex, complement, transcribe, translate } from '@/lib/genetics';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawMutation } from './sketch';

type Base = 'A' | 'T' | 'G' | 'C';
export interface Params {
  form: 'thay-the' | 'mat' | 'them';
  /** mạch khuôn từ đầu 3′, mở đầu bằng TAC */
  seq: string;
  /** vị trí đột biến, tính từ 1 */
  pos: number;
  /** nucleotide mới trên mạch khuôn (thay thế, thêm) */
  base: Base;
}

const FORMS = [
  { value: 'thay-the', label: 'Thay thế một cặp' },
  { value: 'mat', label: 'Mất một cặp' },
  { value: 'them', label: 'Thêm một cặp' },
] as const;
const BASES = (['A', 'T', 'G', 'C'] as const).map((value) => ({ value, label: value }));
const RULES = [
  { term: 'Đột biến gene', text: 'những biến đổi trong cấu trúc của gene, liên quan đến một hoặc một số cặp nucleotide' },
  { term: 'Các dạng', text: 'mất, thêm, thay thế một hoặc một số cặp nucleotide' },
  { key: 'thay-the', term: 'Thay thế một cặp', text: 'chỉ ảnh hưởng một bộ ba; có thể không đổi, đổi một amino acid hoặc tạo mã kết thúc sớm' },
  { key: 'khung', term: 'Mất hoặc thêm một cặp', text: 'các bộ ba từ chỗ đột biến trở đi bị đọc lệch' },
  { term: 'Hậu quả', text: 'đa số có hại, một số trung tính hoặc có lợi; tạo nguồn biến dị cho tiến hóa và chọn giống' },
];

/** Không đột biến mã mở đầu; nucleotide thay thế phải khác nucleotide cũ */
const fix = (q: Params): Params => {
  const pos = Math.min(q.seq.length, Math.max(4, q.pos));
  const base = q.form === 'thay-the' && q.seq[pos - 1] === q.base ? BASES[(BASES.findIndex((b) => b.value === q.base) + 1) % 4].value : q.base;
  return { ...q, pos, base };
};

export default function DotBienGeneLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const sim = useSimulation({ total: 3, defaultDuration: 10, resetOn: ex.params });
  const show = sim.revealed;
  const i = q.pos - 1;
  const after = q.seq.slice(0, i) + (q.form === 'mat' ? '' : q.base) + q.seq.slice(q.form === 'them' ? i : i + 1);
  const [m1, m2] = [transcribe(q.seq), transcribe(after)];
  const [t1, t2] = [translate(m1), translate(m2)];
  const [c1, c2] = [t1.chain.join('–'), t2.chain.join('–')];
  const changed = t1.chain.filter((a, j) => t2.chain[j] !== undefined && t2.chain[j] !== a).length;
  const early = t2.stopped && t2.chain.length < t1.chain.length;
  const effect =
    c1 === c2
      ? t1.stopped && !t2.stopped ? 'mất mã kết thúc' : 'chuỗi amino acid không đổi'
      : early ? 'mã kết thúc xuất hiện sớm, chuỗi ngắn lại'
        : q.form === 'thay-the' ? (t2.chain.length > t1.chain.length ? 'mất mã kết thúc, chuỗi dài thêm' : 'thay đổi một amino acid')
          : 'trình tự amino acid thay đổi từ chỗ đột biến';
  const old = q.seq[i];
  const pair = (b: string) => `${b}–${complement(b)}`;
  const N0 = q.seq.length;
  const lenTex = q.form === 'thay-the' ? `${N0}` : q.form === 'mat' ? `${N0} - 1 = ${N0 - 1}` : `${N0} + 1 = ${N0 + 1}`;
  const what =
    q.form === 'thay-the' ? <>cặp <Num tone="a">{pair(old)}</Num> ở vị trí <Num tone="t">số {q.pos}</Num> bị thay bằng cặp <Num tone="a">{pair(q.base)}</Num></>
      : q.form === 'mat' ? <>cặp <Num tone="a">{pair(old)}</Num> ở vị trí <Num tone="t">số {q.pos}</Num> bị mất</>
        : <>một cặp <Num tone="a">{pair(q.base)}</Num> được thêm vào ngay trước vị trí <Num tone="t">số {q.pos}</Num></>;

  return (
    <LessonLayout
      slug="dot-bien-gene" sim={sim} exercises={ex}
      problem={
        <p>
          Một đoạn gene có mạch khuôn <Num tone="b">3′–{(q.seq.match(/.{3}/g) ?? []).join('–')}–5′</Num>. Do đột biến, {what} (tính từ đầu 3′ của mạch khuôn). Số cặp nucleotide của đoạn gene
          thay đổi thế nào? So sánh trình tự amino acid trước và sau đột biến.
        </p>
      }
      draw={(p: p5) => drawMutation(p, { before: q.seq, after, mrna: m1, mrna2: m2, at: i, kind: q.form, t: sim.t, started: sim.started, done: sim.done, result: effect[0].toUpperCase() + effect.slice(1) })}
      canvasLabel="Mạch khuôn, mRNA và chuỗi amino acid của gene ban đầu và của gene đột biến, đặt trên dưới để so sánh."
      readout={[
        { label: 'Số cặp nucleotide', value: show ? String(after.length) : '?', sub: `ban đầu ${N0}`, tone: 'time' },
        { label: 'Số amino acid', value: show ? String(t2.chain.length) : '?', sub: `ban đầu ${t1.chain.length}`, tone: 'b' },
        { label: 'Amino acid bị đổi', value: show ? String(changed) : '?', tone: 'a' },
      ]}
      forms={formChoice({ legend: 'Dạng đột biến', options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) })}
      mode={q.form === 'mat' ? null : <Segmented name="base" legend="Nucleotide mới trên mạch khuôn" options={BASES} value={q.base} onChange={(base) => ex.edit({ base })} />}
      fields={
        <>
          <ParamField ex={ex} k="pos" label="Vị trí đột biến" tone="t" min={4} max={q.seq.length} />
          <SeqField id="seq" label="Mạch khuôn, viết từ đầu 3′" value={q.seq} letters="ATGC" min={12} max={15} multiple={3} start="TAC" onChange={(seq) => ex.edit({ seq })} />
        </>
      }
      media={<CodonTable used={show ? [...t1.codons, ...t2.codons] : []} />}
      solution={
        <>
          <Step>{q.form === 'thay-the' ? 'Thay một cặp bằng một cặp khác nên số cặp nucleotide không đổi:' : 'Số cặp nucleotide của đoạn gene sau đột biến:'}</Step>
          <Calc tex={`${q.form === 'thay-the' ? B(show, lenTex) : lenTex.replace(/= \d+$/, `= ${B(show, String(after.length))}`)}\\;(\\text{cặp})`} />
          <Step>Trước đột biến:</Step>
          <Calc tex={`\\text{mRNA: } ${B(show, codonTex(m1))}`} />
          <Calc tex={`\\text{Amino acid: } ${B(show, `\\text{${c1}}`)}`} />
          <Step>Sau đột biến:</Step>
          <Calc tex={`\\text{mRNA: } ${B(show, codonTex(m2))}`} />
          <Calc tex={`\\text{Amino acid: } ${B(show, `\\text{${c2}}`)}`} />
          <Answer lead="Kết luận:" show={show} items={[`gene có ${after.length} cặp nucleotide`, effect]} />
        </>
      }
      rules={RULES}
      activeRule={q.form === 'thay-the' ? 'thay-the' : 'khung'}
      playLabels={playLabels('Gây đột biến')}
    />
  );
}
