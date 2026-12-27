'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { cap } from '@/lib/genetics';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawLinkCounts, drawLinkage } from './sketch';

export interface Params {
  form: 'du-doan' | 'nhan-biet';
  /** hai chiếc NST của ruồi đực dị hợp */
  kg: 'BV/bv' | 'Bv/bV';
  /** số con (dự đoán) */
  N: number;
  /** số con mỗi loại kiểu hình (nhận biết) và số loại kiểu hình thu được: 2 hoặc 4 */
  n: number;
  loai: number;
}

const FORMS = [
  { value: 'du-doan', label: 'Dự đoán đời con' },
  { value: 'nhan-biet', label: 'Nhận biết từ kết quả' },
] as const;
const KG = [
  { value: 'BV/bv', label: 'BV và bv' },
  { value: 'Bv/bV', label: 'Bv và bV' },
] as const;
const RULES = [
  { key: 'lk', term: 'Di truyền liên kết', text: 'các gene quy định các tính trạng nằm trên cùng một nhiễm sắc thể có xu hướng di truyền cùng nhau' },
  { term: 'Liên kết hoàn toàn', text: 'dị hợp hai cặp gene chỉ cho 2 loại giao tử' },
  { term: 'Phân li độc lập', text: 'hai cặp gene nằm trên hai cặp NST khác nhau, dị hợp hai cặp gene cho 4 loại giao tử' },
  { term: 'Ý nghĩa', text: 'chọn được những nhóm tính trạng tốt luôn đi cùng nhau trong chọn giống' },
];
const pheno = (g: string) => ({ grey: g[0] === 'B', long: g[1] === 'V', name: `${g[0] === 'B' ? 'xám' : 'đen'}, ${g[1] === 'V' ? 'dài' : 'cụt'}` });
const nst = (a: string, b: string) => `\\frac{\\text{${a}}}{\\text{${b}}}`;

export default function DiTruyenLienKetLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const guess = q.form === 'du-doan';
  const sim = useSimulation({ total: guess ? 2 : 1, defaultDuration: guess ? 8 : 5, resetOn: ex.params });
  const show = sim.revealed;
  const [g1, g2] = q.kg.split('/');
  const [k1, k2] = [pheno(g1), pheno(g2)];
  const common = {
    slug: 'di-truyen-lien-ket' as const, sim, exercises: ex, rules: RULES, activeRule: 'lk',
    forms: formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) }),
  };
  const intro = 'Ở ruồi giấm, allele B quy định thân xám, b quy định thân đen; allele V quy định cánh dài, v quy định cánh cụt. ';

  if (guess) {
    const half = q.N / 2;
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            {intro}Hai gene này cùng nằm trên một nhiễm sắc thể và liên kết hoàn toàn. Cho ruồi đực thân xám, cánh dài có hai nhiễm sắc thể mang <Num tone="b">{g1}</Num> và{' '}
            <Num tone="b">{g2}</Num> lai với ruồi cái thân đen, cánh cụt, thu được <Num tone="t">{q.N} con</Num>. Tính số con theo lí thuyết của mỗi loại kiểu hình.
          </p>
        }
        draw={(p: p5) => drawLinkage(p, { g1, g2, classes: [{ ...k1, ratio: '1' }, { ...k2, ratio: '1' }], t: sim.t, started: sim.started, done: sim.done, result: `${half} con ${k1.name}; ${half} con ${k2.name}` })}
        canvasLabel="Ruồi đực dị hợp hai cặp gene liên kết lai với ruồi cái đồng hợp lặn, đời con có hai loại kiểu hình."
        readout={[
          { label: 'Loại giao tử của ruồi đực', value: show ? '2 loại' : '?', tone: 'b' },
          { label: cap(k1.name), value: show ? `${half} con` : '?', tone: 'time' },
          { label: cap(k2.name), value: show ? `${half} con` : '?', tone: 'a' },
        ]}
        mode={<Segmented name="kg" legend="Hai nhiễm sắc thể của ruồi đực mang" options={KG} value={q.kg} onChange={(kg) => ex.edit({ kg })} />}
        fields={<ParamField ex={ex} k="N" label="Số ruồi con" tone="t" min={100} max={800} step={20} unit="con" />}
        solution={
          <>
            <Step>Viết các gene trên cùng một nhiễm sắc thể về một phía của gạch ngang:</Step>
            <Calc tex={`\\text{P: ♂ } ${nst(g1, g2)} \\times \\text{♀ } ${nst('bv', 'bv')}`} />
            <Step>Hai gene liên kết hoàn toàn nên mỗi nhiễm sắc thể đi nguyên vẹn về giao tử:</Step>
            <Calc tex={`\\text{G: } ${B(show, `\\text{${g1}},\\ \\text{${g2}};\\quad \\text{bv}`)}`} />
            <Calc tex={`\\text{F: } ${B(show, `1\\,${nst(g1, 'bv')} : 1\\,${nst(g2, 'bv')}`)}`} />
            <Step>{`Tỉ lệ kiểu hình: ${show ? `1 ${k1.name} : 1 ${k2.name}` : '?'}. Số con mỗi loại là:`}</Step>
            <Calc tex={`${q.N} \\chia 2 = ${B(show, String(half))}\\;(\\text{con})`} />
            <Answer show={show} items={[`${half} con ${k1.name}`, `${half} con ${k2.name}`]} />
          </>
        }
        playLabels={playLabels('Cho lai', 'Lai tiếp', 'Lai lại')}
      />
    );
  }

  // lệch nhỏ cố định quanh tỉ lệ lí thuyết, như số đếm được trong thí nghiệm
  const linked = q.loai === 2;
  const raw = [q.n, q.n - 3, q.n + 2, q.n - 1];
  const list = ['BV', 'Bv', 'bV', 'bv'].map((g, i) => ({ ...pheno(g), n: !linked || g === g1 || g === g2 ? raw[i] : 0 }));
  const seen = list.filter((c) => c.n > 0);
  const total = list.reduce((a, c) => a + c.n, 0);
  const ratio = linked ? '1:1' : '1:1:1:1';
  const verdict = linked ? 'cùng nằm trên một nhiễm sắc thể' : 'nằm trên hai cặp nhiễm sắc thể khác nhau';
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          {intro}Lai ruồi đực thân xám, cánh dài dị hợp hai cặp gene với ruồi cái thân đen, cánh cụt, thu được{' '}
          {seen.map((c, i) => (
            <span key={c.name}>{i > 0 && (i === seen.length - 1 ? ' và ' : '; ')}<Num tone={i % 2 ? 'b' : 'a'}>{c.n} con {c.name}</Num></span>
          ))}
          . Hai gene này nằm trên cùng một nhiễm sắc thể hay trên hai cặp nhiễm sắc thể khác nhau?
        </p>
      }
      draw={(p: p5) => drawLinkCounts(p, { classes: list, t: sim.t, started: sim.started, done: sim.done, result: `Tỉ lệ xấp xỉ ${ratio.split(':').join(' : ')}: ${linked ? 'hai gene liên kết' : 'phân li độc lập'}` })}
      canvasLabel="Số ruồi con của bốn loại kiểu hình về màu thân và độ dài cánh."
      readout={[
        { label: 'Tổng số con', value: String(total), tone: 'time' },
        { label: 'Số loại kiểu hình', value: String(seen.length), tone: 'b' },
        { label: 'Tỉ lệ xấp xỉ', value: show ? ratio.split(':').join(' : ') : '?', tone: 'a' },
      ]}
      mode={
        <>
          <Segmented name="loai" legend="Kết quả phép lai có" options={[{ value: 2, label: '2 loại kiểu hình' }, { value: 4, label: '4 loại kiểu hình' }]} value={q.loai} onChange={(loai) => ex.edit({ loai })} />
          {linked && <Segmented name="kg" legend="Hai nhiễm sắc thể của ruồi đực mang" options={KG} value={q.kg} onChange={(kg) => ex.edit({ kg })} />}
        </>
      }
      fields={<ParamField ex={ex} k="n" label="Số con mỗi loại (khoảng)" tone="t" min={30} max={150} unit="con" />}
      solution={
        <>
          <Step>Ruồi cái thân đen, cánh cụt đồng hợp lặn, chỉ cho một loại giao tử là bv.</Step>
          <Step>Vì vậy số loại kiểu hình của đời con bằng số loại giao tử của ruồi đực.</Step>
          <Step>{`Đời con có ${seen.length} loại kiểu hình với tỉ lệ xấp xỉ $${B(show, ratio)}$.`}</Step>
          <Step>{`Vậy ruồi đực cho ${show ? seen.length : '?'} loại giao tử với tỉ lệ ngang nhau.`}</Step>
          <Step>{linked ? 'Nếu hai cặp gene phân li độc lập thì phải có 4 loại kiểu hình.' : 'Nếu hai gene liên kết hoàn toàn thì chỉ có 2 loại kiểu hình.'}</Step>
          <Answer lead="Vậy hai gene" show={show} items={[verdict]} />
        </>
      }
      playLabels={playLabels('Đếm ruồi con', 'Đếm tiếp', 'Đếm lại')}
    />
  );
}
