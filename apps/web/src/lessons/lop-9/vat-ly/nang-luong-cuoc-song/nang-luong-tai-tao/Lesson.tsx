'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step, Summary } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, fmtG, isExact, round2 } from '@/lib/format';
import { B, N, U, UN, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawSolar, drawWind } from './sketch';

export interface Params {
  form: 'pin' | 'gio';
  /** pin mặt trời: diện tích (m²), năng lượng mỗi m² nhận trong 1 giây (J), hiệu suất (%), số giờ nắng */
  S: number;
  E: number;
  eta: number;
  hours: number;
  /** tuabin gió: diện tích cánh quạt quét (m²), tốc độ gió (m/s), hiệu suất (%) */
  area: number;
  v: number;
  H: number;
}

const FORMS = [
  { value: 'pin', label: 'Pin mặt trời' },
  { value: 'gio', label: 'Tuabin gió' },
] as const;
const SUN = playLabels('Chiếu nắng', 'Chạy tiếp', 'Chạy lại');
const WIND = playLabels('Cho gió thổi', 'Chạy tiếp', 'Chạy lại');
const PD = '\\mathscr{P}_\\text{đ}';

const RULES = [
  { term: 'Năng lượng tái tạo', text: 'có sẵn trong thiên nhiên và được bổ sung liên tục: Mặt Trời, gió, dòng chảy, sóng biển, thủy triều' },
  { term: 'Ưu điểm', text: 'không cạn kiệt, ít gây ô nhiễm khi vận hành' },
  { term: 'Hạn chế', text: 'phụ thuộc thời tiết, chi phí lắp đặt ban đầu cao' },
  { term: 'Công suất điện', text: '$\\mathscr{P}_\\text{đ} = H \\times \\mathscr{P}$' },
];

export default function NangLuongTaiTaoLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const sim = useSimulation({ total: 2, defaultDuration: 8, resetOn: ex.params });
  const show = sim.revealed;
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (f) => ex.setForm({ form: f }) });

  if (q.form === 'pin') {
    const { S, E, eta, hours } = q;
    const P = E * S;
    const Pe = Math.round(P * eta) / 100;
    const kwh = (Pe / 1000) * hours;
    const exact = isExact(kwh);
    return (
      <LessonLayout
        exercises={ex} slug="nang-luong-tai-tao" sim={sim}
        problem={
          <p>
            Mái nhà lắp <Num tone="b">{S} m²</Num> pin mặt trời. Khi có nắng, mỗi mét vuông nhận <Num tone="a">{fmtG(E)} J</Num> năng
            lượng trong 1 giây. Hiệu suất của pin là <Num tone="a">{eta}%</Num>. Tính công suất điện của hệ thống và điện năng sản xuất
            trong <Num tone="t">{hours} giờ</Num> nắng.
          </p>
        }
        draw={(p: p5) => drawSolar(p, { S, eta, t: sim.t, started: sim.started, done: sim.done, Pe: `${fmtG(Pe / 1000)} kW`, kwh: (kwh * Math.max(0, sim.t - 1)), full: `${exact ? '' : '≈ '}${fmtG(kwh)} kWh` })}
        canvasLabel="Ngôi nhà có pin mặt trời trên mái, dòng điện chạy tới bộ đổi điện, bóng đèn và công tơ điện."
        readout={[
          { label: 'Pin nhận mỗi giây', value: show ? `${fmtG(P)} J` : '?', tone: 'a' },
          { label: 'Công suất điện', value: show ? `${fmtG(Pe)} W` : '?', tone: 'b' },
          { label: 'Điện năng', value: show ? `${exact ? '' : '≈ '}${fmtG(kwh)} kWh` : '?', sub: `trong ${hours} giờ`, tone: 'time' },
        ]}
        forms={forms}
        fields={
          <>
            <ParamField ex={ex} k="S" label="Diện tích pin" tone="b" min={5} max={60} step={5} unit="m²" />
            <ParamField ex={ex} k="E" label="Năng lượng mỗi m² nhận trong 1 giây" tone="a" min={100} max={1000} step={50} unit="J" />
            <ParamField ex={ex} k="eta" label="Hiệu suất của pin" tone="a" min={10} max={24} unit="%" />
            <ParamField ex={ex} k="hours" label="Số giờ nắng" tone="t" min={1} max={10} unit="giờ" />
          </>
        }
        solution={
          <>
            <Summary given={[`S = ${S}\\,${UN('m²')};\\ H = ${eta}\\%;\\ t = ${hours}${u('giờ')}`]} find={[PD, 'A']} />
            <Step>Năng lượng pin nhận được trong 1 giây:</Step>
            <Calc tex={`${N(E)} \\times ${S} = ${B(show, N(P))}${U('J')}`} />
            <Step>{`Vậy công suất nhận được là $\\mathscr{P} = ${B(show, N(P))}${u('W')}$. Công suất điện:`}</Step>
            <Calc tex={`${PD} = H \\times \\mathscr{P} = ${eta}\\% \\times ${B(show, N(P))} = ${B(show, N(Pe))}${U('W')}`} />
            <Calc tex={`${PD} = ${B(show, N(Pe / 1000, 3))}${U('kW')}`} />
            <Step>{`Điện năng sản xuất trong ${hours} giờ:`}</Step>
            <Calc tex={`A = ${PD} \\times t = ${B(show, N(Pe / 1000, 3))} \\times ${hours} ${eq(exact)} ${B(show, N(kwh))}${U('kWh')}`} />
            <Answer show={show} items={[`$${PD} = ${N(Pe)}${u('W')}$`, `$A ${eq(exact)} ${N(kwh)}${u('kWh')}$`]} />
          </>
        }
        rules={RULES}
        playLabels={SUN}
      />
    );
  }

  const { area, v, H } = q;
  const V = area * v;
  const m = Math.round(1.2 * V);
  const W = (m * v * v) / 2;
  const Pe = (W * H) / 100;
  const kW = round2(Pe / 1000);
  const exact = isExact(Pe / 1000);
  return (
    <LessonLayout
      exercises={ex} slug="nang-luong-tai-tao" sim={sim}
      problem={
        <p>
          Gió thổi vuông góc vào tuabin với tốc độ <Num tone="t">{v} m/s</Num>. Cánh quạt quét qua một hình tròn có diện tích{' '}
          <Num tone="b">{fmtG(area)} m²</Num>. Khối lượng riêng của không khí là 1,2 kg/m³. Tuabin chuyển <Num tone="a">{H}%</Num> động
          năng của gió thành điện năng. Tính công suất điện của tuabin.
        </p>
      }
      draw={(p: p5) => drawWind(p, { v, t: sim.t, started: sim.started, done: sim.done, H, W: `${fmtG(W / 1000)} kJ`, Pe: `${exact ? '' : '≈ '}${fmtG(kW)} kW` })}
      canvasLabel="Tuabin gió quay khi gió thổi qua; khối không khí đi qua cánh quạt trong một giây dài bằng quãng đường gió đi được."
      readout={[
        { label: 'Không khí mỗi giây', value: show ? `${fmtG(m)} kg` : '?', tone: 'b' },
        { label: 'Động năng của gió', value: show ? `${fmtG(W / 1000)} kJ` : '?', sub: 'trong 1 giây', tone: 'a' },
        { label: 'Công suất điện', value: show ? `${exact ? '' : '≈ '}${fmtG(kW)} kW` : '?', tone: 'time' },
      ]}
      forms={forms}
      fields={
        <>
          <ParamField ex={ex} k="v" label="Tốc độ gió" tone="t" min={3} max={14} unit="m/s" />
          <ParamField ex={ex} k="area" label="Diện tích cánh quạt quét" tone="b" min={500} max={5000} step={500} unit="m²" />
          <ParamField ex={ex} k="H" label="Hiệu suất" tone="a" min={20} max={50} step={5} unit="%" />
        </>
      }
      solution={
        <>
          <Summary given={[`v = ${v}${u('m/s')};\\ S = ${N(area)}\\,${UN('m²')}`, `D = 1{,}2\\,\\text{kg/m}^3;\\ H = ${H}\\%`]} find={[PD]} />
          <Step>Trong 1 giây, thể tích không khí đi qua cánh quạt là:</Step>
          <Calc tex={`V = S \\times v = ${N(area)} \\times ${v} = ${B(show, N(V))}\\;(${UN('m³')})`} />
          <Step>Khối lượng không khí đó:</Step>
          <Calc tex={`m = D \\times V = 1{,}2 \\times ${B(show, N(V))} = ${B(show, N(m))}${U('kg')}`} />
          <Step>Động năng của không khí:</Step>
          <Calc tex={`W_\\text{đ} = \\frac{1}{2} \\times m \\times v^2 = \\frac{1}{2} \\times ${B(show, N(m))} \\times ${v}^2 = ${B(show, N(W))}${U('J')}`} />
          <Step>{`Mỗi giây gió cung cấp $${B(show, N(W))}${u('J')}$, nên công suất điện là:`}</Step>
          <Calc tex={`${PD} = ${H}\\% \\times ${B(show, N(W))} = ${B(show, N(Pe))}${U('W')}`} />
          <Answer show={show} items={[`$${PD} = ${N(Pe)}${u('W')} ${eq(exact)} ${N(kW)}${u('kW')}$`]} />
        </>
      }
      rules={RULES}
      playLabels={WIND}
    />
  );
}
