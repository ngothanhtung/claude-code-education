'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { GENOTYPES, TRAITS, TRAIT_OPTIONS, cap, cross, dominant, gametes, reduceRatio, tally, type TraitId } from '@/lib/genetics';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawMendel, drawTestCross } from './sketch';

const TWO = [
  { value: 'AaBb-AaBb', label: 'AaBb × AaBb' },
  { value: 'AaBb-aabb', label: 'AaBb × aabb' },
  { value: 'AaBb-Aabb', label: 'AaBb × Aabb' },
  { value: 'AABb-aaBb', label: 'AABb × aaBb' },
] as const;

export interface Params {
  form: 'mot-cap' | 'hai-cap' | 'phan-tich';
  trait: TraitId;
  /** số allele trội của mẹ và bố (lai một cặp tính trạng) */
  m: number;
  f: number;
  two: (typeof TWO)[number]['value'];
  /** số cây con */
  N: number;
  /** lai phân tích: số cây con mang tính trạng trội, lặn */
  D: number;
  R: number;
}

const FORMS = [
  { value: 'mot-cap', label: 'Lai một cặp tính trạng' },
  { value: 'hai-cap', label: 'Lai hai cặp tính trạng' },
  { value: 'phan-tich', label: 'Lai phân tích' },
] as const;
const LABELS = playLabels('Cho lai', 'Lai tiếp', 'Lai lại');
const RULES = [
  { key: 'pl', term: 'Quy luật phân li', text: 'mỗi tính trạng do một cặp allele quy định; khi tạo giao tử, hai allele phân li đồng đều về các giao tử' },
  { key: 'dl', term: 'Quy luật phân li độc lập', text: 'các cặp allele quy định các tính trạng khác nhau phân li độc lập trong quá trình tạo giao tử' },
  { key: 'pt', term: 'Lai phân tích', text: 'lai cá thể mang tính trạng trội chưa biết kiểu gene với cá thể mang tính trạng lặn' },
  { term: 'Tỉ lệ thường gặp', text: 'Aa lai Aa cho 3 trội, 1 lặn; Aa lai aa cho 1 trội, 1 lặn' },
];
const tx = (s: string) => `\\text{${s}}`;
/** Kết quả lai phân tích luôn gần 1 : 1 hoặc toàn tính trạng trội, nên giữ hai số không lệch quá 25% */
const fix = (q: Params): Params =>
  q.R === 0 ? q : { ...q, R: Math.max(Math.ceil(q.D * 0.75), Math.min(Math.floor(q.D * 1.25), q.R)) };

export default function QuyLuatMendelLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const sim = useSimulation({ total: q.form === 'phan-tich' ? 2 : 3, defaultDuration: 9, resetOn: ex.params });
  const show = sim.revealed;
  const T = TRAITS[q.trait];
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) });
  const traitPick = <Segmented name="trait" legend="Tính trạng" options={TRAIT_OPTIONS} value={q.trait} onChange={(trait) => ex.edit({ trait })} />;
  const common = { slug: 'quy-luat-mendel' as const, sim, exercises: ex, forms, rules: RULES, playLabels: LABELS };

  if (q.form === 'phan-tich') {
    const { D, R } = q;
    const parent = R ? 'Aa' : 'AA';
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Ở đậu Hà Lan, allele A quy định {T.D} trội hoàn toàn so với allele a quy định {T.r}. Lai một cây {T.D} chưa biết kiểu gene với cây {T.r}, thu được{' '}
            <Num tone="a">{D} cây {T.D}</Num> và <Num tone="b">{R} cây {T.r}</Num>. Xác định kiểu gene của cây {T.D} đem lai.
          </p>
        }
        draw={(p: p5) => drawTestCross(p, { trait: q.trait, D, R, t: sim.t, started: sim.started, done: sim.done, parent, result: `Cây ${T.D} đem lai có kiểu gene ${parent}` })}
        canvasLabel="Cây mang tính trạng trội lai với cây mang tính trạng lặn và các cây con của phép lai."
        readout={[
          { label: `Con ${T.D}`, value: `${D} cây`, tone: 'a' },
          { label: `Con ${T.r}`, value: `${R} cây`, tone: 'b' },
          { label: 'Kiểu gene cần tìm', value: show ? parent : '?', tone: 'time' },
        ]}
        mode={traitPick}
        fields={
          <>
            <ParamField ex={ex} k="D" label={`Số cây con ${T.D}`} tone="a" min={20} max={80} unit="cây" />
            <ParamField ex={ex} k="R" label={`Số cây con ${T.r}`} tone="b" min={0} max={80} unit="cây" />
          </>
        }
        solution={
          <>
            <Step>{`Cây ${T.r} có kiểu gene $\\text{aa}$, chỉ cho một loại giao tử là a.`}</Step>
            {R ? (
              <>
                <Step>{`Đời con có cây ${T.r} ($\\text{aa}$): cây này nhận một allele ${show ? 'a' : '?'} từ cây ${T.D}.`}</Step>
                <Step>{`Vậy cây ${T.D} có cả allele A và allele ${show ? 'a' : '?'}, kiểu gene là ${show ? parent : '?'}.`}</Step>
              </>
            ) : (
              <>
                <Step>{`Tất cả ${D} cây con đều có ${T.D} nên đều nhận allele ${show ? 'A' : '?'} từ cây ${T.D}.`}</Step>
                <Step>{`Vậy cây ${T.D} chỉ cho một loại giao tử là ${show ? 'A' : '?'}, kiểu gene là ${show ? parent : '?'}.`}</Step>
              </>
            )}
            <Step>Viết sơ đồ lai để kiểm tra:</Step>
            <Calc tex={`\\text{P: } ${B(show, tx(parent))} \\times \\text{aa} \\rightarrow \\text{F}_1\\text{: } ${B(show, R ? '1\\,\\text{Aa} : 1\\,\\text{aa}' : '100\\%\\,\\text{Aa}')}`} />
            {R > 0 && <Step>{`Theo lí thuyết, tỉ lệ kiểu hình là $1:1$, phù hợp với kết quả $${D}:${R}$.`}</Step>}
            <Answer lead={`Cây ${T.D} đem lai có kiểu gene`} show={show} items={[parent]} />
          </>
        }
        activeRule="pt"
      />
    );
  }

  const hai = q.form === 'hai-cap';
  const [mo, fa] = hai ? q.two.split('-') : [GENOTYPES[q.m], GENOTYPES[q.f]];
  const cr = cross(mo, fa);
  const all = cr.cells.flat();
  const nameOf = (fl: readonly boolean[]) => (hai ? `${fl[0] ? 'vàng' : 'xanh'}, ${fl[1] ? 'trơn' : 'nhăn'}` : fl[0] ? T.D : T.r);
  // "0" (trội) đứng trước "1" (lặn)
  const classes = tally(all.map((g) => dominant(g).map((d) => (d ? '0' : '1')).join(''))).map(([key, n]) => {
    const flags = [...key].map((c) => c === '0');
    return { flags, name: nameOf(flags), n };
  });
  const ratio = reduceRatio(classes.map((c) => c.n));
  const genos = tally(all);
  const gRatio = reduceRatio(genos.map(([, n]) => n));
  const sum = ratio.reduce((a, b) => a + b, 0);
  const pure = classes.length === 1;
  const ratioTex = pure ? `100\\%\\,${tx(classes[0].name)}` : classes.map((c, i) => `${ratio[i]}\\,${tx(c.name)}`).join(' : ');
  const ratioText = pure ? `100% ${classes[0].name}` : ratio.join(' : ');
  const first = classes[0];
  const expect = (q.N * ratio[0]) / sum;
  /** tỉ lệ kiểu hình của riêng một cặp allele, ví dụ "3 vàng : 1 xanh" */
  const single = (i: number, D: string, r: string) => {
    const one = tally(cross(mo.slice(i, i + 2), fa.slice(i, i + 2)).cells.flat().map((g) => (dominant(g)[0] ? '0' : '1')));
    const rr = reduceRatio(one.map(([, n]) => n));
    return one.length === 1 ? `100\\%\\,${tx(one[0][0] === '0' ? D : r)}` : `${rr[0]}\\,${tx(D)} : ${rr[1]}\\,${tx(r)}`;
  };

  return (
    <LessonLayout
      {...common}
      problem={
        hai ? (
          <p>
            Ở đậu Hà Lan, allele A quy định hạt vàng, a quy định hạt xanh; allele B quy định hạt trơn, b quy định hạt nhăn. Các allele trội là trội hoàn toàn và hai cặp allele
            phân li độc lập. Cho cây <Num tone="a">{mo}</Num> lai với cây <Num tone="b">{fa}</Num>. Xác định tỉ lệ kiểu hình ở F₁. Nếu thu được{' '}
            <Num tone="t">{q.N} hạt</Num> thì theo lí thuyết có bao nhiêu hạt {first.name}?
          </p>
        ) : (
          <p>
            Ở đậu Hà Lan, allele A quy định {T.D} trội hoàn toàn so với allele a quy định {T.r}. Cho cây <Num tone="a">{mo}</Num> lai với cây{' '}
            <Num tone="b">{fa}</Num>. Viết sơ đồ lai và xác định tỉ lệ kiểu hình ở F₁. Nếu F₁ có <Num tone="t">{q.N} cây</Num> thì theo lí thuyết có bao nhiêu cây{' '}
            {first.name}?
          </p>
        )
      }
      draw={(p: p5) => drawMendel(p, { cross: cr, mother: mo, father: fa, trait: hai ? null : q.trait, t: sim.t, started: sim.started, done: sim.done, classes, result: `F₁: ${pure ? ratioText : `${ratio.join(' : ')} (${sum} phần)`}` })}
      canvasLabel="Bảng kết hợp giao tử của bố và mẹ, mỗi ô là một kiểu gene của đời con cùng hình kiểu hình."
      readout={[
        { label: 'Số loại giao tử', value: `${cr.rows.length} ♀, ${cr.cols.length} ♂`, tone: 'plain' },
        { label: 'Tỉ lệ kiểu hình', value: show ? ratioText : '?', tone: 'time' },
        { label: cap(first.name), value: show ? `${expect} ${hai ? 'hạt' : 'cây'}` : '?', sub: 'theo lí thuyết', tone: 'a' },
      ]}
      mode={
        hai ? (
          <Segmented name="two" legend="Phép lai" options={TWO} value={q.two} onChange={(two) => ex.edit({ two })} />
        ) : (
          <>
            {traitPick}
            <Segmented name="m" legend="Kiểu gene cây mẹ" options={[2, 1, 0].map((v) => ({ value: v, label: GENOTYPES[v] }))} value={q.m} onChange={(m) => ex.edit({ m })} />
            <Segmented name="f" legend="Kiểu gene cây bố" options={[2, 1, 0].map((v) => ({ value: v, label: GENOTYPES[v] }))} value={q.f} onChange={(f) => ex.edit({ f })} />
          </>
        )
      }
      fields={<ParamField ex={ex} k="N" label={hai ? 'Số hạt thu được' : 'Số cây F₁'} tone="t" min={80} max={800} step={80} unit={hai ? 'hạt' : 'cây'} />}
      solution={
        <>
          <Step>Sơ đồ lai:</Step>
          <Calc tex={`\\text{P: } ${tx(mo)} \\times ${tx(fa)}`} />
          <Calc tex={`\\text{G: } ${B(show, `${gametes(mo).map(tx).join(',\\ ')};\\quad ${gametes(fa).map(tx).join(',\\ ')}`)}`} />
          {hai ? (
            <>
              <Step>Hai cặp allele phân li độc lập nên xét riêng từng cặp:</Step>
              <Calc tex={`${tx(mo.slice(0, 2))} \\times ${tx(fa.slice(0, 2))} \\rightarrow ${B(show, single(0, 'vàng', 'xanh'))}`} />
              <Calc tex={`${tx(mo.slice(2))} \\times ${tx(fa.slice(2))} \\rightarrow ${B(show, single(2, 'trơn', 'nhăn'))}`} />
              <Step>Nhân hai tỉ lệ với nhau, tỉ lệ kiểu hình ở F₁ là:</Step>
            </>
          ) : (
            <>
              <Calc tex={`\\text{F}_1\\text{: } ${B(show, genos.length === 1 ? `100\\%\\,${tx(genos[0][0])}` : [...genos].map(([g], i) => `${gRatio[i]}\\,${tx(g)}`).join(' : '))}`} />
              <Step>Tỉ lệ kiểu hình ở F₁ là:</Step>
            </>
          )}
          <Calc tex={B(show, ratioTex)} />
          <Step>{`Theo lí thuyết, số ${hai ? 'hạt' : 'cây'} ${first.name} là:`}</Step>
          <Calc tex={pure ? `${q.N} \\times 100\\% = ${B(show, String(expect))}` : `${q.N} \\times ${B(show, `\\frac{${ratio[0]}}{${sum}}`)} = ${B(show, String(expect))}`} />
          <Answer show={show} items={[pure ? ratioText : `tỉ lệ $${ratio.join(':')}$`, `${expect} ${hai ? 'hạt' : 'cây'} ${first.name}`]} />
        </>
      }
      activeRule={hai ? 'dl' : 'pl'}
    />
  );
}
