'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step, Summary } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { COL } from '@/lib/draw/colors';
import { drawFlow } from '@/lib/draw/reaction';
import { fmt, fmtG, isExact, round2 } from '@/lib/format';
import { B, N, U, UN, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawCycle } from './sketch';

type Fuel = 'than-da' | 'dau' | 'khi-dot';

export interface Params {
  form: 'mat-troi' | 'hoa-thach';
  /** ruộng lúa: diện tích (m²), năng lượng Mặt Trời mỗi m² nhận trong 1 giây (J), số giờ nắng, phần cây tích trữ (%) */
  S: number;
  E: number;
  hours: number;
  eta: number;
  /** nhà máy nhiệt điện: nhiên liệu, khối lượng (kg), hiệu suất (%) */
  fuel: Fuel;
  m: number;
  H: number;
}

const FORMS = [
  { value: 'mat-troi', label: 'Năng lượng từ Mặt Trời' },
  { value: 'hoa-thach', label: 'Điện từ nhiên liệu hóa thạch' },
] as const;
const FUELS: Record<Fuel, { name: string; q: number }> = {
  'than-da': { name: 'than đá', q: 27 },
  dau: { name: 'dầu', q: 44 },
  'khi-dot': { name: 'khí đốt', q: 44 },
};
const FUEL_OPTIONS = [
  { value: 'than-da', label: 'Than đá' },
  { value: 'dau', label: 'Dầu' },
  { value: 'khi-dot', label: 'Khí đốt' },
] as const;
const SUN = playLabels('Chiếu nắng', 'Chạy tiếp', 'Chạy lại');
const BURN = playLabels('Đốt nhiên liệu', 'Chạy tiếp', 'Chạy lại');

const RULES = [
  { key: 'mat-troi', term: 'Vòng năng lượng', text: 'năng lượng từ Mặt Trời truyền đến Trái Đất, chuyển hóa qua gió, nước, sinh vật rồi tỏa nhiệt trở lại không gian' },
  { key: 'hoa-thach', term: 'Năng lượng hóa thạch', text: 'than, dầu, khí thiên nhiên hình thành từ xác sinh vật qua hàng triệu năm, tích trữ năng lượng có nguồn gốc từ Mặt Trời' },
  { term: 'Hạn chế', text: 'nhiên liệu hóa thạch có hạn, khi đốt thải khí nhà kính và gây ô nhiễm' },
  { term: 'Đổi đơn vị', text: '$1\\,\\text{MJ} = 1\\,000\\,000\\,\\text{J}$; $1\\,\\text{kWh} = 3{,}6\\,\\text{MJ}$' },
];

export default function VongNangLuongLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const sun = q.form === 'mat-troi';
  const sim = useSimulation({ total: sun ? 4 : 1, defaultDuration: sun ? 9 : 7, resetOn: ex.params });
  const show = sim.revealed;
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (f) => ex.setForm({ form: f }) });

  if (sun) {
    const { S, E, hours, eta } = q;
    const sec = hours * 3600;
    const A = (E * S * sec) / 1e6;
    const stored = (A * eta) / 100;
    const exact = isExact(stored);
    return (
      <LessonLayout
        exercises={ex} slug="vong-nang-luong" sim={sim}
        problem={
          <p>
            Một ruộng lúa rộng <Num tone="b">{fmtG(S)} m²</Num>. Khi có nắng, mỗi mét vuông mặt ruộng nhận trung bình{' '}
            <Num tone="a">{E} J</Num> năng lượng từ Mặt Trời trong 1 giây. Cây lúa chỉ tích trữ được <Num tone="a">{fmt(eta)}%</Num>{' '}
            năng lượng đó nhờ quang hợp. Tính năng lượng ruộng nhận được và năng lượng cây lúa tích trữ trong{' '}
            <Num tone="t">{hours} giờ</Num> nắng.
          </p>
        }
        draw={(p: p5) => drawCycle(p, { t: sim.t, done: sim.done, total: `${fmtG(A)} MJ`, stored: `${exact ? '' : '≈ '}${fmtG(stored)} MJ` })}
        canvasLabel="Năng lượng Mặt Trời truyền tới biển, tạo gió và mưa, được cây xanh tích trữ, một phần thành than, dầu trong lòng đất."
        readout={[
          { label: 'Diện tích', value: `${fmtG(S)} m²`, tone: 'b' },
          { label: 'Thời gian nắng', value: `${hours} giờ`, sub: `= ${fmtG(sec)} s`, tone: 'time' },
          { label: 'Ruộng nhận', value: show ? `${fmtG(A)} MJ` : '?', tone: 'a' },
          { label: 'Cây tích trữ', value: show ? `${exact ? '' : '≈ '}${fmtG(stored)} MJ` : '?' },
        ]}
        forms={forms}
        fields={
          <>
            <ParamField ex={ex} k="S" label="Diện tích ruộng" tone="b" min={100} max={2000} step={100} unit="m²" />
            <ParamField ex={ex} k="E" label="Năng lượng mỗi m² nhận trong 1 giây" tone="a" min={100} max={1000} step={50} unit="J" />
            <ParamField ex={ex} k="hours" label="Số giờ nắng" tone="t" min={1} max={12} unit="giờ" />
            <ParamField ex={ex} k="eta" label="Phần cây tích trữ" tone="a" min={0.5} max={3} step={0.5} unit="%" />
          </>
        }
        solution={
          <>
            <Summary given={[`S = ${N(S)}\\,${UN('m²')};\\ t = ${hours}${u('giờ')} = ${N(sec)}${u('s')}`]} find={['A', 'A_\\text{cây}']} />
            <Step>Năng lượng cả ruộng nhận được trong 1 giây:</Step>
            <Calc tex={`${E} \\times ${N(S)} = ${B(show, N(E * S))}${U('J')}`} />
            <Step>{`Năng lượng cả ruộng nhận được trong ${hours} giờ:`}</Step>
            <Calc tex={`A = ${B(show, N(E * S))} \\times ${N(sec)} = ${B(show, N(E * S * sec))}${U('J')}`} />
            <Calc tex={`A = ${B(show, N(A))}${U('MJ')}`} />
            <Step>Năng lượng cây lúa tích trữ:</Step>
            <Calc tex={`A_\\text{cây} = ${N(eta)}\\% \\times ${B(show, N(A))} ${eq(exact)} ${B(show, N(stored))}${U('MJ')}`} />
            <Answer show={show} items={[`$A = ${N(A)}${u('MJ')}$`, `$A_\\text{cây} ${eq(exact)} ${N(stored)}${u('MJ')}$`]} />
          </>
        }
        rules={RULES}
        activeRule="mat-troi"
        playLabels={SUN}
      />
    );
  }

  const { m, H } = q;
  const fuel = FUELS[q.fuel];
  const Q = fuel.q * m;
  const A = (Q * H) / 100;
  const exA = isExact(A);
  const kwh = round2(A) / 3.6;
  const exK = exA && isExact(kwh);
  return (
    <LessonLayout
      exercises={ex} slug="vong-nang-luong" sim={sim}
      problem={
        <p>
          Một nhà máy nhiệt điện đốt <Num tone="a">{fmtG(m)} kg {fuel.name}</Num>. Đốt cháy hoàn toàn 1 kg {fuel.name} tỏa ra{' '}
          <Num tone="a">{fuel.q} MJ</Num>. Hiệu suất của nhà máy là <Num tone="t">{H}%</Num>. Tính điện năng nhà máy sản xuất được
          theo kWh.
        </p>
      }
      draw={(p: p5) =>
        drawFlow(
          p,
          [
            { title: `${fuel.name[0].toUpperCase()}${fuel.name.slice(1)}`, value: `${fmtG(m)} kg`, col: '#5B6478' },
            { title: 'Nhiệt tỏa ra', value: sim.done ? `${fmtG(Q)} MJ` : '? MJ', col: COL.a },
            { title: 'Hơi nước, tuabin', value: 'cơ năng', col: COL.b },
            { title: 'Điện năng', value: sim.done ? `${exK ? '' : '≈ '}${fmtG(kwh, 0)} kWh` : '? kWh', col: COL.ink },
          ],
          ['đốt trong lò', 'đun sôi nước', 'máy phát điện'],
          sim.t,
          ['Năng lượng hóa thạch có nguồn gốc từ Mặt Trời', 'Năng lượng hóa học chuyển dần thành điện năng', `Chỉ ${H}% thành điện năng, ${100 - H}% tỏa nhiệt ra môi trường`],
          sim.started, sim.done,
        )
      }
      canvasLabel="Chuỗi chuyển hóa năng lượng ở nhà máy nhiệt điện: nhiên liệu, nhiệt, cơ năng của tuabin, điện năng."
      readout={[
        { label: 'Nhiên liệu', value: `${fmtG(m)} kg`, sub: fuel.name, tone: 'a' },
        { label: 'Nhiệt tỏa ra', value: show ? `${fmtG(Q)} MJ` : '?', tone: 'a' },
        { label: 'Điện năng', value: show ? `${exK ? '' : '≈ '}${fmtG(kwh)} kWh` : '?', tone: 'time' },
      ]}
      forms={forms}
      mode={<Segmented name="fuel" legend="Nhiên liệu" options={FUEL_OPTIONS} value={q.fuel} onChange={(v) => ex.edit({ fuel: v })} />}
      fields={
        <>
          <ParamField ex={ex} k="m" label="Khối lượng nhiên liệu" tone="a" min={100} max={5000} step={100} unit="kg" />
          <ParamField ex={ex} k="H" label="Hiệu suất nhà máy" tone="t" min={30} max={60} step={2} unit="%" />
        </>
      }
      solution={
        <>
          <Summary given={[`m = ${N(m)}${u('kg')};\\ q = ${fuel.q}${u('MJ/kg')};\\ H = ${H}\\%`]} find={['A']} />
          <Step>{`Nhiệt lượng tỏa ra khi đốt cháy ${fuel.name}:`}</Step>
          <Calc tex={`Q = m \\times q = ${N(m)} \\times ${fuel.q} = ${B(show, N(Q))}${U('MJ')}`} />
          <Step>Điện năng sản xuất được:</Step>
          <Calc tex={`A = H \\times Q = ${H}\\% \\times ${B(show, N(Q))} ${eq(exA)} ${B(show, N(A))}${U('MJ')}`} />
          <Step>{'Đổi sang kWh, biết $1\\,\\text{kWh} = 3{,}6\\,\\text{MJ}$:'}</Step>
          <Calc tex={`A = ${B(show, N(A))} \\chia 3{,}6 ${eq(exK)} ${B(show, N(kwh))}${U('kWh')}`} />
          <Answer show={show} items={[`$A ${eq(exK)} ${N(kwh)}${u('kWh')}$`]} />
        </>
      }
      rules={RULES}
      activeRule="hoa-thach"
      playLabels={BURN}
    />
  );
}
