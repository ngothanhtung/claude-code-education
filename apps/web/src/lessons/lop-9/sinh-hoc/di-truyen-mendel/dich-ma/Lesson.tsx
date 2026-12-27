'use client';

import type p5 from 'p5';
import CodonTable from '@/components/CodonTable';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import SeqField from '@/components/SeqField';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmtG } from '@/lib/format';
import { codonTex, codonsOf, translate } from '@/lib/genetics';
import { B, N as F } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawCoding, drawTranslation } from './sketch';

export interface Params {
  form: 'dich-ma' | 'so-luong';
  /** đoạn mRNA bắt đầu bằng AUG */
  seq: string;
  /** số nucleotide từ mã mở đầu đến hết mã kết thúc */
  M: number;
}

const FORMS = [
  { value: 'dich-ma', label: 'Từ mRNA đến amino acid' },
  { value: 'so-luong', label: 'Tính số amino acid' },
] as const;
const LABELS = playLabels('Dịch mã', 'Dịch tiếp', 'Dịch lại');
const RULES = [
  { key: 'mbb', term: 'Mã bộ ba', text: 'ba nucleotide liền nhau trên mRNA quy định một amino acid' },
  { term: 'Mã mở đầu', text: 'AUG, quy định amino acid Met' },
  { term: 'Mã kết thúc', text: 'UAA, UAG, UGA, không quy định amino acid' },
  { key: 'dm', term: 'Dịch mã', text: 'tổng hợp chuỗi polypeptide dựa trên trình tự nucleotide của mRNA, diễn ra ở ribosome' },
  { term: 'Từ gene đến tính trạng', text: '$\\text{gene} \\rightarrow \\text{mRNA} \\rightarrow \\text{protein} \\rightarrow \\text{tính trạng}$' },
];

export default function DichMaLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const counting = q.form === 'so-luong';
  const tr = translate(q.seq);
  const sim = useSimulation({ total: counting ? 2 : tr.codons.length, defaultDuration: counting ? 6 : 2.2 * tr.codons.length, resetOn: ex.params });
  const show = sim.revealed;
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) });
  const common = { slug: 'dich-ma' as const, sim, exercises: ex, forms, rules: RULES, playLabels: LABELS };

  if (counting) {
    const codons = q.M / 3;
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Một phân tử mRNA có <Num tone="t">{q.M} nucleotide</Num> tính từ mã mở đầu đến hết mã kết thúc. Khi dịch mã một lần, chuỗi polypeptide được tổng hợp có bao nhiêu amino acid
            (kể cả amino acid mở đầu)?
          </p>
        }
        draw={(p: p5) => drawCoding(p, { M: q.M, codons, t: sim.t, started: sim.started, done: sim.done })}
        canvasLabel="mRNA được chia thành các bộ ba, mỗi bộ ba ứng với một amino acid, trừ mã kết thúc."
        readout={[
          { label: 'Số nucleotide', value: fmtG(q.M), tone: 'a' },
          { label: 'Số bộ ba', value: show ? fmtG(codons) : '?', tone: 'time' },
          { label: 'Số amino acid', value: show ? fmtG(codons - 1) : '?', tone: 'b' },
        ]}
        fields={<ParamField ex={ex} k="M" label="Số nucleotide từ mã mở đầu đến mã kết thúc" tone="t" min={300} max={3000} step={30} />}
        solution={
          <>
            <Step>Cứ 3 nucleotide liền nhau trên mRNA tạo thành một bộ ba. Số bộ ba là:</Step>
            <Calc tex={`${F(q.M)} \\chia 3 = ${B(show, F(codons))}`} />
            <Step>Mã kết thúc không quy định amino acid nên số amino acid là:</Step>
            <Calc tex={`${B(show, F(codons))} - 1 = ${B(show, F(codons - 1))}`} />
            <Answer show={show} items={[`${fmtG(codons - 1)} amino acid`]} />
          </>
        }
        activeRule="mbb"
      />
    );
  }

  const rest = codonsOf(q.seq).length > tr.codons.length;
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Một đoạn mRNA có trình tự <Num tone="a">5′–{codonsOf(q.seq).join('–')}–3′</Num>, được dịch mã từ bộ ba đầu tiên. Dùng bảng mã di truyền bên dưới, viết trình tự amino acid của
          chuỗi polypeptide được tổng hợp.
        </p>
      }
      draw={(p: p5) => drawTranslation(p, { mrna: q.seq, codons: tr.codons, chain: tr.chain, t: sim.t, started: sim.started, done: sim.done })}
      canvasLabel="Ribosome trượt trên mRNA, đọc từng bộ ba và nối các amino acid thành chuỗi polypeptide."
      readout={[
        { label: 'Số bộ ba', value: String(q.seq.length / 3), tone: 'a' },
        { label: 'Đã đọc', value: `${Math.min(tr.codons.length, Math.floor(sim.t))} bộ ba`, tone: 'time' },
        { label: 'Số amino acid', value: show ? String(tr.chain.length) : '?', tone: 'b' },
      ]}
      fields={<SeqField id="seq" label="Trình tự mRNA" value={q.seq} letters="AUGC" min={9} max={18} multiple={3} start="AUG" onChange={(seq) => ex.edit({ seq })} />}
      media={<CodonTable used={show ? tr.codons : []} />}
      solution={
        <>
          <Step>Đọc mRNA theo từng bộ ba, bắt đầu từ mã mở đầu AUG:</Step>
          <Calc tex={codonTex(q.seq)} />
          <Step>Tra bảng mã di truyền, viết amino acid ứng với từng bộ ba:</Step>
          <Calc tex={B(show, `\\text{${tr.chain.join('–')}}`)} />
          <Step>
            {tr.stopped
              ? `Bộ ba ${tr.codons[tr.codons.length - 1]} là mã ${show ? 'kết thúc' : '?'} nên quá trình dịch mã dừng lại${rest ? ', các bộ ba sau không được dịch' : ''}.`
              : 'Đoạn mRNA này chưa có mã kết thúc nên mọi bộ ba đều được dịch.'}
          </Step>
          <Answer show={show} items={[tr.chain.join('–')]} />
        </>
      }
      activeRule="dm"
    />
  );
}
