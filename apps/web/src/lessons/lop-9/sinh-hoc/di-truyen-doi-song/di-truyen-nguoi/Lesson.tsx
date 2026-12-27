'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmtG } from '@/lib/format';
import { GENOTYPES, cross, gametes, reduceRatio, tally } from '@/lib/genetics';
import { B, N as F } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawAge, drawDisease } from './sketch';

export interface Params {
  form: 'benh' | 'tuoi-me';
  benh: 'bach-tang' | 'cam-diec';
  /** số allele A của mẹ và bố */
  m: number;
  f: number;
  tuoi: number;
  /** số trẻ sinh ra */
  N: number;
}

/** Số liệu tham khảo (làm tròn) về tỉ lệ sinh con mắc hội chứng Down theo tuổi mẹ, ghi rõ trong đề bài */
const AGES = [20, 25, 30, 35, 40, 45] as const;
const ONE_IN = [1500, 1350, 950, 350, 85, 35] as const;

const FORMS = [
  { value: 'benh', label: 'Bệnh do allele lặn' },
  { value: 'tuoi-me', label: 'Tuổi mẹ và hội chứng Down' },
] as const;
const BENH = { 'bach-tang': 'bạch tạng', 'cam-diec': 'câm điếc bẩm sinh' } as const;
const RULES = [
  { key: 'benh', term: 'Bệnh di truyền', text: 'do đột biến gene hoặc đột biến NST gây ra, ví dụ bạch tạng, câm điếc bẩm sinh, hội chứng Down' },
  { term: 'Tật di truyền', text: 'bất thường hình thái bẩm sinh như dính ngón tay, thừa ngón tay' },
  { term: 'Kết hôn cận huyết', text: 'làm tăng khả năng con nhận hai allele lặn gây bệnh, vì vậy pháp luật cấm kết hôn trong phạm vi ba đời' },
  { key: 'tuoi', term: 'Tuổi sinh con', text: 'nên sinh con trước tuổi 35 vì sau đó tỉ lệ con mắc bệnh do đột biến NST tăng nhanh' },
  { term: 'Phòng tránh', text: 'giữ môi trường sạch, tư vấn di truyền trước khi kết hôn và sinh con' },
];
const stateOf = (g: string) => (g === 'aa' ? 'bị bệnh' : 'không bị bệnh');

export default function DiTruyenNguoiLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const sim = useSimulation({ total: 2, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;
  const common = {
    slug: 'di-truyen-nguoi' as const, sim, exercises: ex, rules: RULES,
    forms: formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) }),
  };

  if (q.form === 'tuoi-me') {
    const cur = AGES.indexOf(q.tuoi as (typeof AGES)[number]);
    const r = ONE_IN[cur];
    const cases = Math.round(q.N / r);
    const base = Math.round(q.N / ONE_IN[0]);
    const sign = q.N % r === 0 ? '=' : '\\approx';
    const sign0 = q.N % ONE_IN[0] === 0 ? '=' : '\\approx';
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Theo một thống kê, tỉ lệ sinh con mắc hội chứng Down khi mẹ 20 tuổi khoảng 1/1500, còn khi mẹ <Num tone="t">{q.tuoi} tuổi</Num> khoảng <Num tone="a">1/{r}</Num>. Trong{' '}
            <Num tone="b">{fmtG(q.N)} trẻ</Num> có mẹ {q.tuoi} tuổi, dự đoán có khoảng bao nhiêu trẻ mắc hội chứng Down? Nếu các bà mẹ đều 20 tuổi thì con số này là bao nhiêu? Rút ra lời khuyên về tuổi sinh con.
          </p>
        }
        draw={(p: p5) => drawAge(p, { ages: AGES, oneIn: ONE_IN, cur, t: sim.t, started: sim.started, done: sim.done, result: `${fmtG(q.N)} trẻ: khoảng ${cases} trẻ mắc hội chứng Down` })}
        canvasLabel="Đồ thị tỉ lệ sinh con mắc hội chứng Down theo tuổi của mẹ."
        readout={[
          { label: `Mẹ ${q.tuoi} tuổi`, value: show ? `≈ ${cases} trẻ` : '?', tone: 'a' },
          { label: 'Mẹ 20 tuổi', value: show ? `≈ ${base} trẻ` : '?', tone: 'b' },
          { label: 'Số trẻ sinh ra', value: fmtG(q.N), tone: 'time' },
        ]}
        fields={
          <>
            <ParamField ex={ex} k="tuoi" label="Tuổi của mẹ" tone="t" min={20} max={45} step={5} unit="tuổi" />
            <ParamField ex={ex} k="N" label="Số trẻ sinh ra" tone="b" min={5000} max={60000} step={1000} unit="trẻ" />
          </>
        }
        solution={
          <>
            <Step>{`Nếu các bà mẹ ${q.tuoi} tuổi, số trẻ mắc hội chứng Down dự đoán là:`}</Step>
            <Calc tex={`${F(q.N)} \\times \\frac{1}{${r}} ${sign} ${B(show, String(cases))}\\;(\\text{trẻ})`} />
            <Step>Nếu các bà mẹ 20 tuổi, số trẻ mắc hội chứng Down dự đoán là:</Step>
            <Calc tex={`${F(q.N)} \\times \\frac{1}{1500} ${sign0} ${B(show, String(base))}\\;(\\text{trẻ})`} />
            <Step>{`Tuổi mẹ càng cao, tỉ lệ sinh con mắc hội chứng Down càng ${show ? 'tăng' : '?'}, nhất là sau 35 tuổi.`}</Step>
            <Answer show={show} items={[`khoảng ${cases} trẻ`, `khoảng ${base} trẻ`, 'nên sinh con trước tuổi 35']} />
          </>
        }
        activeRule="tuoi"
        playLabels={playLabels('Vẽ đồ thị')}
      />
    );
  }

  const [mo, fa] = [GENOTYPES[q.m], GENOTYPES[q.f]];
  const cr = cross(mo, fa);
  const all = cr.cells.flat();
  const genos = tally(all);
  const ratio = reduceRatio(genos.map(([, n]) => n));
  const sick = all.filter((g) => g === 'aa').length;
  const pct = (100 * sick) / all.length;
  const name = BENH[q.benh];
  const [sn, sd] = sick ? reduceRatio([sick, all.length]) : [0, 1];
  const chance = sick === 0 ? '0' : sn === sd ? '1' : `\\frac{${sn}}{${sd}}`;
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Bệnh {name} ở người do allele lặn a nằm trên nhiễm sắc thể thường quy định, allele trội A quy định không bị bệnh. Người mẹ có kiểu gene <Num tone="a">{mo}</Num>, người bố có kiểu gene{' '}
          <Num tone="b">{fa}</Num>. Viết sơ đồ lai và tính xác suất sinh con bị bệnh của cặp vợ chồng này.
        </p>
      }
      draw={(p: p5) => drawDisease(p, { mother: mo, father: fa, cross: cr, t: sim.t, started: sim.started, done: sim.done, result: `Xác suất con bị bệnh: ${sick ? `${sick}/${all.length} = ` : ''}${pct}%` })}
      canvasLabel="Bố, mẹ và bảng kết hợp giao tử cho biết con bị bệnh, mang gene bệnh hay bình thường."
      readout={[
        { label: 'Mẹ', value: stateOf(mo), sub: mo, tone: 'a' },
        { label: 'Bố', value: stateOf(fa), sub: fa, tone: 'b' },
        { label: 'Xác suất con bị bệnh', value: show ? `${pct}%` : '?', tone: 'time' },
      ]}
      mode={
        <>
          <Segmented name="benh" legend="Bệnh" options={(Object.keys(BENH) as (keyof typeof BENH)[]).map((value) => ({ value, label: BENH[value][0].toUpperCase() + BENH[value].slice(1) }))} value={q.benh} onChange={(benh) => ex.edit({ benh })} />
          <Segmented name="m" legend="Kiểu gene của mẹ" options={[2, 1, 0].map((v) => ({ value: v, label: GENOTYPES[v] }))} value={q.m} onChange={(m) => ex.edit({ m })} />
          <Segmented name="f" legend="Kiểu gene của bố" options={[2, 1, 0].map((v) => ({ value: v, label: GENOTYPES[v] }))} value={q.f} onChange={(f) => ex.edit({ f })} />
        </>
      }
      fields={null}
      solution={
        <>
          <Step>Sơ đồ lai:</Step>
          <Calc tex={`\\text{P: ♀ ${mo}} \\times \\text{♂ ${fa}}`} />
          <Calc tex={`\\text{G: } ${B(show, `${gametes(mo).map((g) => `\\text{${g}}`).join(',\\ ')};\\quad ${gametes(fa).map((g) => `\\text{${g}}`).join(',\\ ')}`)}`} />
          <Calc tex={`\\text{F}_1\\text{: } ${B(show, genos.length === 1 ? `100\\%\\,\\text{${genos[0][0]}}` : genos.map(([g], i) => `${ratio[i]}\\,\\text{${g}}`).join(' : '))}`} />
          <Step>{`Chỉ người có kiểu gene $\\text{aa}$ bị bệnh. Xác suất sinh con bị bệnh là:`}</Step>
          <Calc tex={sick === 0 || sn === sd ? `${B(show, `${pct}\\%`)}` : `${B(show, chance)} = ${B(show, `${pct}\\%`)}`} />
          {mo === 'Aa' && fa === 'Aa' && <Step>Bố mẹ không bị bệnh vẫn có thể sinh con bị bệnh vì cả hai đều mang allele a.</Step>}
          <Answer lead="Xác suất sinh con bị bệnh là" show={show} items={[`${pct}%`]} />
        </>
      }
      activeRule="benh"
      playLabels={playLabels('Lập sơ đồ lai')}
    />
  );
}
