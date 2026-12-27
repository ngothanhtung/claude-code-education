'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmtG } from '@/lib/format';
import { SPECIES, SPECIES_OPTIONS, type SpeciesId } from '@/lib/genetics';
import { B, N as F } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawMeiosis, drawMitosis } from './sketch';

export interface Params {
  form: 'nguyen-phan' | 'giam-phan';
  loai: SpeciesId;
  /** số lần nguyên phân */
  k: number;
  /** số tế bào sinh giao tử */
  c: number;
  gioi: 'duc' | 'cai';
}

const FORMS = [
  { value: 'nguyen-phan', label: 'Nguyên phân' },
  { value: 'giam-phan', label: 'Giảm phân' },
] as const;
const SEX = [
  { value: 'duc', label: 'Sinh tinh' },
  { value: 'cai', label: 'Sinh trứng' },
] as const;
const RULES = [
  { key: 'np', term: 'Nguyên phân', text: 'một tế bào mẹ (2n) tạo ra hai tế bào con giống nhau và giống tế bào mẹ (2n)' },
  { key: 'k', term: 'Sau k lần nguyên phân', text: 'một tế bào tạo ra $2^k$ tế bào con' },
  { key: 'gp', term: 'Giảm phân', text: 'NST nhân đôi một lần nhưng tế bào phân chia hai lần, tạo bốn tế bào con có bộ NST đơn bội (n)' },
  { term: 'Tạo giao tử', text: 'một tế bào sinh tinh cho 4 tinh trùng; một tế bào sinh trứng cho 1 trứng và 3 thể cực' },
  { term: 'Thụ tinh', text: 'giao tử n kết hợp với giao tử n tạo hợp tử 2n' },
];

export default function PhanBaoLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const mito = q.form === 'nguyen-phan';
  const sim = useSimulation({ total: mito ? 5 : 6, defaultDuration: 14, resetOn: ex.params });
  const show = sim.revealed;
  const { name, n2 } = SPECIES[q.loai];
  const n = n2 / 2;
  const common = {
    slug: 'nguyen-phan-giam-phan' as const, sim, exercises: ex, rules: RULES,
    forms: formChoice({ legend: 'Quá trình', options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) }),
    playLabels: playLabels('Cho phân bào', 'Tiếp tục', 'Xem lại'),
  };
  const species = <Segmented name="loai" legend="Loài" options={SPECIES_OPTIONS} value={q.loai} onChange={(loai) => ex.edit({ loai })} />;

  if (mito) {
    const cells = 2 ** q.k;
    const need = n2 * (cells - 1);
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Một tế bào sinh dưỡng của <Num tone="t">{name}</Num> (<Num tone="a">2n = {n2}</Num>) nguyên phân liên tiếp <Num tone="b">{q.k} lần</Num>. Tính số tế bào con được tạo thành, tổng số nhiễm sắc
            thể trong các tế bào con và số nhiễm sắc thể mới tương đương mà môi trường đã cung cấp nguyên liệu để tổng hợp.
          </p>
        }
        draw={(p: p5) => drawMitosis(p, { t: sim.t, started: sim.started, done: sim.done })}
        canvasLabel="Các kì của nguyên phân ở một tế bào mẫu có bốn nhiễm sắc thể."
        readout={[
          { label: 'Số tế bào con', value: show ? String(cells) : '?', tone: 'b' },
          { label: 'Tổng số NST', value: show ? fmtG(cells * n2) : '?', tone: 'time' },
          { label: 'NST môi trường cung cấp', value: show ? fmtG(need) : '?', tone: 'a' },
        ]}
        mode={species}
        fields={<ParamField ex={ex} k="k" label="Số lần nguyên phân" tone="b" min={1} max={8} unit="lần" />}
        solution={
          <>
            <Step>Mỗi lần nguyên phân, số tế bào tăng gấp đôi. Số tế bào con là:</Step>
            <Calc tex={`2^{${q.k}} = ${B(show, String(cells))}\\;(\\text{tế bào})`} />
            <Step>{`Mỗi tế bào con có bộ nhiễm sắc thể $2n = ${n2}$. Tổng số nhiễm sắc thể là:`}</Step>
            <Calc tex={`${B(show, String(cells))} \\times ${n2} = ${B(show, F(cells * n2))}`} />
            <Step>{`Tế bào ban đầu đã có ${n2} nhiễm sắc thể nên môi trường cung cấp:`}</Step>
            <Calc tex={`${B(show, F(cells * n2))} - ${n2} = ${B(show, F(need))}`} />
            <Answer show={show} items={[`${cells} tế bào`, `${fmtG(cells * n2)} NST`, `cung cấp ${fmtG(need)} NST`]} />
          </>
        }
        activeRule="k"
      />
    );
  }

  const male = q.gioi === 'duc';
  const gam = male ? 4 * q.c : q.c;
  const what = male ? 'tinh trùng' : 'trứng';
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Có <Num tone="b">{q.c} tế bào {male ? 'sinh tinh' : 'sinh trứng'}</Num> của <Num tone="t">{name}</Num> (<Num tone="a">2n = {n2}</Num>) giảm phân bình thường. Tính số {what} được tạo thành
          {male ? '' : ', số thể cực'} và tổng số nhiễm sắc thể có trong các {what} đó.
        </p>
      }
      draw={(p: p5) => drawMeiosis(p, { t: sim.t, started: sim.started, done: sim.done, female: !male })}
      canvasLabel="Các kì của giảm phân ở một tế bào mẫu có bốn nhiễm sắc thể, tạo ra bốn tế bào con."
      readout={[
        { label: male ? 'Số tinh trùng' : 'Số trứng', value: show ? String(gam) : '?', tone: 'b' },
        { label: 'NST mỗi giao tử', value: show ? `n = ${n}` : '?', tone: 'time' },
        { label: 'Tổng số NST', value: show ? fmtG(gam * n) : '?', tone: 'a' },
      ]}
      mode={
        <>
          {species}
          <Segmented name="gioi" legend="Tế bào" options={SEX} value={q.gioi} onChange={(gioi) => ex.edit({ gioi })} />
        </>
      }
      fields={<ParamField ex={ex} k="c" label="Số tế bào giảm phân" tone="b" min={1} max={50} unit="tế bào" />}
      solution={
        <>
          <Step>{male ? 'Mỗi tế bào sinh tinh giảm phân tạo ra 4 tinh trùng.' : 'Mỗi tế bào sinh trứng giảm phân tạo ra 1 trứng và 3 thể cực.'}</Step>
          <Calc tex={`\\text{Số ${what}: } ${q.c} \\times ${male ? 4 : 1} = ${B(show, String(gam))}`} />
          {!male && <Calc tex={`\\text{Số thể cực: } ${q.c} \\times 3 = ${B(show, String(3 * q.c))}`} />}
          <Step>{`Mỗi ${what} có bộ nhiễm sắc thể đơn bội:`}</Step>
          <Calc tex={`n = ${n2} \\chia 2 = ${B(show, String(n))}`} />
          <Step>{`Tổng số nhiễm sắc thể trong các ${what} là:`}</Step>
          <Calc tex={`${B(show, String(gam))} \\times ${B(show, String(n))} = ${B(show, F(gam * n))}`} />
          <Answer show={show} items={[`${gam} ${what}`, ...(male ? [] : [`${3 * q.c} thể cực`]), `${fmtG(gam * n)} NST`]} />
        </>
      }
      activeRule="gp"
    />
  );
}
