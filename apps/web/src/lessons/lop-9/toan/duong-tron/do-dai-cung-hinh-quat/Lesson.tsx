'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { q, qVal, type Q } from '@/lib/alg';
import { fmt, fmtG } from '@/lib/format';
import { B, N, UN } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawSector } from './sketch';

export interface Params {
  form: 'cung' | 'quat' | 'vanh';
  R: number;
  r: number;
  n: number;
}

const FORMS = [
  { value: 'cung', label: 'Độ dài cung' },
  { value: 'quat', label: 'Diện tích hình quạt tròn' },
  { value: 'vanh', label: 'Diện tích hình vành khuyên' },
] as const;
const SWEEP = playLabels('Quét cung', 'Quét tiếp', 'Quét lại');
const CUT = playLabels('Cắt hình', 'Cắt tiếp', 'Cắt lại');

const fix = (s: Params): Params => ({ ...s, r: Math.min(s.r, s.R - 1) });

/** Bội hữu tỉ của π: 2π, 5π/3 */
const piTex = ({ n, d }: Q) => (d === 1 ? `${n === 1 ? '' : N(n)}\\pi` : `\\frac{${n === 1 ? '' : N(n)}\\pi}{${d}}`);
const piUni = ({ n, d }: Q) => `${n === 1 ? '' : fmtG(n)}π${d === 1 ? '' : `/${d}`}`;

export default function CungHinhQuatLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, R, r, n } = ex.params;
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const coef = form === 'cung' ? q(n * R, 180) : form === 'quat' ? q(n * R * R, 360) : q(R * R - r * r);
  const value = qVal(coef) * Math.PI;
  const unit = form === 'cung' ? 'cm' : 'cm²';
  const result = `${B(show, piTex(coef))} \\approx ${B(show, N(value))}\\;(${UN(unit)})`;
  const name = form === 'cung' ? 'l' : 'S';

  return (
    <LessonLayout
      slug="do-dai-cung-hinh-quat"
      sim={sim}
      exercises={ex}
      problem={
        form === 'cung' ? (
          <p>
            Đầu một con lắc đồng hồ dài <Num tone="t">{R} cm</Num> vạch nên một cung tròn khi dây quay được góc <Num tone="a">{n}°</Num>. Tính độ dài cung đó
            (làm tròn đến hàng phần trăm).
          </p>
        ) : form === 'quat' ? (
          <p>
            Một miếng bìa hình quạt tròn có bán kính <Num tone="t">{R} cm</Num>, ứng với góc ở tâm <Num tone="a">{n}°</Num>. Tính diện tích miếng bìa (làm tròn
            đến hàng phần trăm).
          </p>
        ) : (
          <p>
            Một miếng đệm có dạng hình vành khuyên, giới hạn bởi hai đường tròn cùng tâm có bán kính <Num tone="a">{R} cm</Num> và <Num tone="b">{r} cm</Num>.
            Tính diện tích miếng đệm (làm tròn đến hàng phần trăm).
          </p>
        )
      }
      draw={(p: p5) => drawSector(p, {
        form, R, r, n,
        whole: form === 'cung' ? ['Cả đường tròn', `2πR = ${2 * R}π (cm)`] : ['Cả hình tròn', `πR² = ${R * R}π (cm²)`],
        part: form === 'vanh' ? ['Hình tròn nhỏ', `πr² = ${r * r}π (cm²)`] : [`Phần ứng với ${n}°`, `lấy ${n}/360 của cả vòng`],
        result: `${piUni(coef)} ≈ ${fmtG(value)} (${unit})`,
        t: sim.t, done: sim.done,
      })}
      canvasLabel={form === 'vanh' ? 'Hai đường tròn cùng tâm, phần giữa là hình vành khuyên.' : `Đường tròn bán kính ${R} cm và phần ứng với góc ở tâm ${n} độ.`}
      readout={[
        { label: form === 'vanh' ? 'Bán kính lớn' : 'Bán kính', value: `${R} cm`, tone: 'time' },
        form === 'vanh' ? { label: 'Bán kính nhỏ', value: `${r} cm`, tone: 'b' as const } : { label: 'Góc ở tâm', value: `${n}°`, tone: 'plain' as const },
        { label: form === 'cung' ? 'Độ dài cung' : 'Diện tích', value: show ? `≈ ${fmtG(value)} ${unit}` : `? ${unit}`, sub: show ? piUni(coef) : undefined, tone: 'a' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          <ParamField ex={ex} k="R" label={form === 'vanh' ? 'Bán kính lớn' : 'Bán kính'} min={2} max={30} unit="cm" />
          {form === 'vanh'
            ? <ParamField ex={ex} k="r" label="Bán kính nhỏ" tone="b" min={1} max={R - 1} unit="cm" />
            : <ParamField ex={ex} k="n" label="Góc ở tâm" tone="a" min={10} max={350} step={5} unit="°" />}
        </>
      }
      solution={
        <>
          {form === 'cung' && (
            <>
              <Step>{`Cung tròn có bán kính $R = ${R}$ cm, số đo $${n}^\\circ$. Độ dài cung là:`}</Step>
              <Calc tex={`l = \\frac{n}{180} \\times \\pi \\times R = \\frac{${n}}{180} \\times \\pi \\times ${R}`} />
            </>
          )}
          {form === 'quat' && (
            <>
              <Step>{`Hình quạt tròn có bán kính $R = ${R}$ cm, ứng với cung $${n}^\\circ$. Diện tích là:`}</Step>
              <Calc tex={`S = \\frac{n}{360} \\times \\pi \\times R^2 = \\frac{${n}}{360} \\times \\pi \\times ${R}^2`} />
            </>
          )}
          {form === 'vanh' && (
            <>
              <Step>Diện tích hình vành khuyên bằng hiệu diện tích hai hình tròn:</Step>
              <Calc tex={`S = \\pi \\times (R^2 - r^2) = \\pi \\times (${R}^2 - ${r}^2)`} />
            </>
          )}
          <Calc tex={`${name} = ${result}`} />
          <Answer show={show} items={[`khoảng ${fmt(value)} ${unit}`]} />
        </>
      }
      rules={[
        { key: 'cung', term: 'Độ dài cung n°', text: '$l = \\frac{n}{180} \\times \\pi \\times R$' },
        { key: 'quat', term: 'Diện tích hình quạt tròn', text: '$S = \\frac{n}{360} \\times \\pi \\times R^2 = \\frac{l \\times R}{2}$' },
        { key: 'vanh', term: 'Diện tích hình vành khuyên', text: '$S = \\pi \\times (R^2 - r^2)$ với $R > r$' },
      ]}
      activeRule={form}
      playLabels={form === 'vanh' ? CUT : SWEEP}
    />
  );
}
