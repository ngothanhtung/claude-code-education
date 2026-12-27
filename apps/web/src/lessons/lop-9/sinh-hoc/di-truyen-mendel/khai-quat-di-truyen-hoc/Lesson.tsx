'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, isExact } from '@/lib/format';
import { GENOTYPES, TRAITS, TRAIT_OPTIONS, cap, gametes, type TraitId } from '@/lib/genetics';
import { B, N, eq } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawGenotype, drawOffspring } from './sketch';

export interface Params {
  form: 'kieu-gene' | 'con-chau';
  trait: TraitId;
  /** số allele trội trong kiểu gene: 0, 1 hoặc 2 */
  g: number;
  /** số cây con và số cây con mang tính trạng lặn */
  N: number;
  w: number;
}

const FORMS = [
  { value: 'kieu-gene', label: 'Từ kiểu gene đến kiểu hình' },
  { value: 'con-chau', label: 'Di truyền và biến dị' },
] as const;
const READ = playLabels('Đọc kiểu gene');
const GROW = playLabels('Gieo hạt', 'Gieo tiếp', 'Gieo lại');

const RULES = [
  { term: 'Di truyền', text: 'truyền đạt các đặc điểm từ thế hệ này sang thế hệ khác' },
  { term: 'Biến dị', text: 'cá thể sinh ra trong một thế hệ có đặc điểm khác nhau và khác với bố mẹ' },
  { term: 'Allele', text: 'các trạng thái khác nhau của cùng một gene, ví dụ A và a' },
  { term: 'Kiểu gene', text: 'tổ hợp các gene (allele) quy định tính trạng; hai allele giống nhau là đồng hợp, khác nhau là dị hợp' },
  { term: 'Kiểu hình', text: 'tính trạng biểu hiện ra bên ngoài' },
];

const fix = (q: Params): Params => ({ ...q, w: Math.min(q.w, q.N - 1) });

export default function KhaiQuatDiTruyenLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const sim = useSimulation({ total: 2, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;
  const T = TRAITS[q.trait];
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) });
  const traitPick = <Segmented name="trait" legend="Tính trạng" options={TRAIT_OPTIONS} value={q.trait} onChange={(trait) => ex.edit({ trait })} />;

  if (q.form === 'con-chau') {
    const like = q.N - q.w;
    const pct = (like / q.N) * 100;
    const exact = isExact(pct);
    return (
      <LessonLayout
        slug="khai-quat-di-truyen-hoc" sim={sim} exercises={ex}
        problem={
          <p>
            Hai cây đậu {T.D} giao phấn với nhau, thu được <Num tone="t">{q.N} cây con</Num>, trong đó có <Num tone="a">{q.w} cây {T.r}</Num>, còn lại là {T.D}.
            Bao nhiêu phần trăm cây con có {T.name} giống bố mẹ? Nhóm cây nào thể hiện hiện tượng di truyền, nhóm nào thể hiện hiện tượng biến dị?
          </p>
        }
        draw={(p: p5) => drawOffspring(p, { trait: q.trait, N: q.N, w: q.w, t: sim.t, started: sim.started, done: sim.done, result: `Giống bố mẹ: ${like}/${q.N} ${exact ? '=' : '≈'} ${fmt(pct)}%` })}
        canvasLabel="Hai cây bố mẹ và các cây con, xếp thành nhóm giống bố mẹ và nhóm khác bố mẹ."
        readout={[
          { label: 'Giống bố mẹ', value: show ? `${like} cây` : '?', tone: 'b' },
          { label: 'Khác bố mẹ', value: `${q.w} cây`, tone: 'a' },
          { label: 'Tỉ lệ giống bố mẹ', value: show ? `${exact ? '' : '≈ '}${fmt(pct)}%` : '?', tone: 'time' },
        ]}
        forms={forms}
        mode={traitPick}
        fields={
          <>
            <ParamField ex={ex} k="N" label="Số cây con" tone="t" min={8} max={60} step={4} unit="cây" />
            <ParamField ex={ex} k="w" label={`Số cây ${T.r}`} tone="a" min={1} max={30} unit="cây" />
          </>
        }
        solution={
          <>
            <Step>{`Bố và mẹ đều có ${T.D}. Số cây con có ${T.D}, giống bố mẹ là:`}</Step>
            <Calc tex={`${q.N} - ${q.w} = ${B(show, String(like))}\\;(\\text{cây})`} />
            <Step>Tỉ lệ cây con giống bố mẹ là:</Step>
            <Calc tex={`${B(show, String(like))} \\chia ${q.N} \\times 100\\% ${eq(exact)} ${B(show, N(pct))}\\%`} />
            <Step>{`Các cây con ${T.D} giống bố mẹ: đó là hiện tượng ${show ? 'di truyền' : '?'}.`}</Step>
            <Step>{`Các cây con ${T.r} khác bố mẹ: đó là hiện tượng ${show ? 'biến dị' : '?'}.`}</Step>
            <Answer show={show} items={[`$${N(pct)}\\%$ cây con giống bố mẹ`, `${T.D}: di truyền`, `${T.r}: biến dị`]} />
          </>
        }
        rules={RULES}
        playLabels={GROW}
      />
    );
  }

  const g = GENOTYPES[q.g];
  const pheno = q.g > 0 ? T.D : T.r;
  const kinds = gametes(g);
  const pure = kinds.length === 1;
  const kind = q.g === 2 ? 'đồng hợp trội' : q.g === 0 ? 'đồng hợp lặn' : 'dị hợp';
  return (
    <LessonLayout
      slug="khai-quat-di-truyen-hoc" sim={sim} exercises={ex}
      problem={
        <p>
          Ở đậu Hà Lan, allele <Num tone="t">A</Num> quy định {T.D} trội hoàn toàn so với allele <Num tone="t">a</Num> quy định {T.r}. Một cây có kiểu gene{' '}
          <Num tone="a">{g}</Num>. Kiểu gene này là đồng hợp hay dị hợp? Cây có kiểu hình nào và tạo ra những loại giao tử nào?
        </p>
      }
      draw={(p: p5) => drawGenotype(p, { trait: q.trait, alleles: [g[0], g[1]], pheno: q.g > 0 ? 'D' : 'r', t: sim.t, started: sim.started, done: sim.done, result: `${g}: ${kind}, ${pheno}, giao tử ${kinds.join(' và ')}` })}
      canvasLabel="Cặp nhiễm sắc thể tương đồng mang hai allele, sau đó hai allele tách về hai giao tử."
      readout={[
        { label: 'Kiểu gene', value: g, sub: show ? kind : undefined, tone: 'a' },
        { label: 'Kiểu hình', value: show ? pheno : '?', tone: 'b' },
        { label: 'Loại giao tử', value: show ? kinds.join(' và ') : '?', tone: 'time' },
      ]}
      forms={forms}
      mode={
        <>
          {traitPick}
          <Segmented name="g" legend="Kiểu gene của cây" options={[2, 1, 0].map((v) => ({ value: v, label: GENOTYPES[v] }))} value={q.g} onChange={(v) => ex.edit({ g: v })} />
        </>
      }
      fields={null}
      solution={
        <>
          <Step>{`Kiểu gene $\\text{${g}}$ gồm hai allele ${pure ? 'giống nhau' : 'khác nhau'} nên là kiểu gene ${show ? kind : '?'}.`}</Step>
          <Step>{q.g > 0 ? `Trong kiểu gene có allele trội A nên cây có kiểu hình ${show ? pheno : '?'}.` : `Trong kiểu gene không có allele trội A nên cây có kiểu hình ${show ? pheno : '?'}.`}</Step>
          <Step>Khi tạo giao tử, hai allele phân li, mỗi giao tử nhận một allele:</Step>
          <Calc tex={`\\text{${g}} \\rightarrow ${B(show, pure ? `100\\%\\,\\text{${kinds[0]}}` : `50\\%\\,\\text{A};\\ 50\\%\\,\\text{a}`)}`} />
          <Answer show={show} items={[cap(kind), pheno, `giao tử ${kinds.join(' và ')}`]} />
        </>
      }
      rules={RULES}
      playLabels={READ}
    />
  );
}
