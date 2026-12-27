'use client';

import dynamic from 'next/dynamic';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step, Summary } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { q, qTex, qUni, qVal } from '@/lib/alg';
import { fmt, fmtG } from '@/lib/format';
import { B, N, UN, u } from '@/lib/tex';
import { EXERCISES } from './exercises';

const Scene = dynamic(() => import('./Scene'), { ssr: false, loading: () => <div className="scene3d" /> });

export type Find = 'S' | 'V';

export interface Params {
  find: Find;
  R: number;
}

const FORMS = [
  { value: 'S', label: 'Diện tích mặt cầu' },
  { value: 'V', label: 'Thể tích hình cầu' },
] as const;
const DISCS = playLabels('Tách hình tròn', 'Tiếp tục', 'Xem lại');
const FILL = playLabels('So với hình trụ', 'Tiếp tục', 'Xem lại');

export default function HinhCauLesson() {
  const ex = useExercises(EXERCISES);
  const { find, R } = ex.params;
  const area = find === 'S';
  const sim = useSimulation({ total: 2, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;

  // hệ số của π; R là bội của 0,5 nên 8R³ là số nguyên
  const kS = 4 * R * R;
  const kV = q(Math.round(32 * R ** 3), 24);
  const value = (area ? kS : qVal(kV)) * Math.PI;
  const unit = area ? 'cm²' : 'cm³';
  const coef = area ? `${N(kS)}\\pi` : kV.d === 1 ? `${qTex(kV)}\\pi` : N(qVal(kV), 3).length < 9 && kV.d % 3 !== 0 ? `${N(qVal(kV), 3)}\\pi` : `\\frac{${N(kV.n)}\\pi}{${kV.d}}`;
  const coefUni = area ? `${fmtG(kS)}π` : kV.d === 1 ? `${qUni(kV)}π` : kV.d % 3 !== 0 ? `${fmtG(qVal(kV), 3)}π` : `${fmtG(kV.n)}π/${kV.d}`;
  const answer = `${coef} \\approx ${N(value)}`;

  return (
    <LessonLayout
      slug="hinh-cau"
      sim={sim}
      exercises={ex}
      problem={
        area ? (
          <p>
            Người ta sơn kín mặt ngoài của một quả cầu trang trí có bán kính <Num tone="a">{fmt(R)} cm</Num>. Tính diện tích cần sơn (làm tròn đến hàng phần trăm).
          </p>
        ) : (
          <p>
            Một viên bi đá hình cầu có đường kính <Num tone="a">{fmt(2 * R)} cm</Num>. Tính thể tích của viên bi (làm tròn đến hàng phần trăm).
          </p>
        )
      }
      scene={<Scene find={find} rText={`R = ${fmt(R)} cm`} t={sim.t} />}
      readout={[
        { label: 'Bán kính', value: `${fmt(R)} cm`, tone: 'a' },
        { label: area ? 'Diện tích mặt cầu' : 'Thể tích hình cầu', value: show ? `≈ ${fmtG(value)} ${unit}` : `? ${unit}`, sub: show ? coefUni : undefined, tone: 'time' },
      ]}
      forms={formChoice({ options: FORMS, value: find, onChange: (f) => ex.setForm({ find: f }) })}
      fields={<ParamField ex={ex} k="R" label="Bán kính" tone="a" min={1} max={15} step={0.5} unit="cm" />}
      solution={
        area ? (
          <>
            <Summary given={[`R = ${N(R)}${u('cm')}`]} find={['S']} />
            <Step>Diện tích cần sơn bằng diện tích mặt cầu:</Step>
            <Calc tex={`S = 4 \\times \\pi \\times R^2 = 4 \\times \\pi \\times ${N(R)}^2`} />
            <Calc tex={`S = ${B(show, answer)}\\;(${UN(unit)})`} />
            <Answer show={show} items={[`$S = ${answer}\\,${UN(unit)}$`]} />
          </>
        ) : (
          <>
            <Summary given={[`2R = ${N(2 * R)}${u('cm')}`]} find={['V']} />
            <Step>{`Bán kính của viên bi là $R = ${N(R)}${u('cm')}$. Thể tích của viên bi:`}</Step>
            <Calc tex={`V = \\frac{4}{3} \\times \\pi \\times R^3 = \\frac{4}{3} \\times \\pi \\times ${N(R)}^3`} />
            <Calc tex={`V = ${B(show, answer)}\\;(${UN(unit)})`} />
            <Answer show={show} items={[`$V = ${answer}\\,${UN(unit)}$`]} />
          </>
        )
      }
      rules={[
        { key: 'S', term: 'Diện tích mặt cầu', text: '$S = 4 \\times \\pi \\times R^2$' },
        { key: 'V', term: 'Thể tích hình cầu', text: '$V = \\frac{4}{3} \\times \\pi \\times R^3$' },
        { term: 'Phần chung với mặt phẳng', text: 'cắt hình cầu bằng một mặt phẳng ta được một hình tròn; mặt phẳng đi qua tâm cho hình tròn lớn' },
      ]}
      activeRule={find}
      playLabels={area ? DISCS : FILL}
    />
  );
}
