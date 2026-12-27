'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step, Summary } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, fmtG, isExact, round2 } from '@/lib/format';
import { B, N, U, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawKettle, drawLeds } from './sketch';

export interface Params {
  form: 'nhiet' | 'phat-sang';
  /** ấm điện: công suất (W), thể tích nước (L), nhiệt độ đầu (°C), hiệu suất (%) */
  P: number;
  V: number;
  t1: number;
  H: number;
  /** hai đèn LED: tần số (Hz), thời gian (s) */
  f: number;
  time: number;
}

const FORMS = [
  { value: 'nhiet', label: 'Tác dụng nhiệt: ấm điện' },
  { value: 'phat-sang', label: 'Tác dụng phát sáng: hai đèn LED' },
] as const;
const KETTLE = playLabels('Bật ấm điện', 'Đun tiếp', 'Đun lại');
const LED = playLabels('Nối với nguồn điện', 'Chạy tiếp', 'Chạy lại');

const RULES = [
  { key: 'nhiet', term: 'Tác dụng nhiệt', text: 'dòng điện làm nóng dây dẫn: ấm điện, bàn là, nồi cơm điện' },
  { key: 'phat-sang', term: 'Tác dụng phát sáng', text: 'dòng điện làm đèn sợi đốt, đèn huỳnh quang, đèn LED sáng' },
  { term: 'Tác dụng từ', text: 'dòng điện đổi chiều thì lực từ của nam châm điện tác dụng lên nam châm cũng đổi chiều' },
  { term: 'Tác dụng sinh lí', text: 'dòng điện qua cơ thể gây co giật, có thể nguy hiểm đến tính mạng' },
];

export default function TacDungXoayChieuLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const heat = q.form === 'nhiet';
  const sim = useSimulation({ total: heat ? 1 : 3, defaultDuration: heat ? 7 : 9, resetOn: ex.params });
  const show = sim.revealed;
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (f) => ex.setForm({ form: f }) });

  if (heat) {
    const { P, V, t1, H } = q;
    const Q = Math.round(V * 4200 * (100 - t1));
    const A = Q / (H / 100);
    const exA = isExact(A, 0);
    const a = Math.round(A);
    const t = a / P;
    const exT = exA && isExact(t);
    const s = round2(t);
    const min = s / 60;
    return (
      <LessonLayout
        exercises={ex} slug="tac-dung-dong-dien-xoay-chieu" sim={sim}
        problem={
          <p>
            Một ấm điện có công suất <Num tone="a">{fmtG(P)} W</Num> dùng dòng điện xoay chiều để đun sôi{' '}
            <Num tone="b">{fmt(V)} lít</Num> nước từ <Num tone="t">{t1} °C</Num>. Hiệu suất đun là <Num tone="a">{H}%</Num>. Biết
            1 lít nước có khối lượng 1 kg và cần 4 200 J để 1 kg nước nóng thêm 1 °C. Tính thời gian đun sôi nước.
          </p>
        }
        draw={(p: p5) => drawKettle(p, { V, P, H, temp: t1 + (100 - t1) * sim.t, seconds: s * sim.t, started: sim.started, done: sim.done })}
        canvasLabel="Ấm điện đang đun nước: dây đốt nóng đỏ, nhiệt kế tăng dần đến 100 °C."
        readout={[
          { label: 'Nhiệt lượng nước nhận', value: show ? `${fmtG(Q / 1000)} kJ` : '?', tone: 'b' },
          { label: 'Điện năng tiêu thụ', value: show ? `${exA ? '' : '≈ '}${fmtG(a / 1000)} kJ` : '?', tone: 'a' },
          { label: 'Thời gian đun', value: show ? `${exT ? '' : '≈ '}${fmt(s)} s` : '?', sub: show ? `≈ ${fmt(min, 1)} phút` : undefined, tone: 'time' },
        ]}
        forms={forms}
        fields={
          <>
            <ParamField ex={ex} k="P" label="Công suất của ấm" tone="a" min={500} max={2500} step={100} unit="W" />
            <ParamField ex={ex} k="V" label="Lượng nước" tone="b" min={0.5} max={3} step={0.5} unit="lít" />
            <ParamField ex={ex} k="t1" label="Nhiệt độ ban đầu" tone="t" min={10} max={40} step={5} unit="°C" />
            <ParamField ex={ex} k="H" label="Hiệu suất đun" tone="a" min={60} max={100} step={2} unit="%" />
          </>
        }
        solution={
          <>
            <Summary given={[`\\mathscr{P} = ${N(P)}${u('W')};\\ m = ${N(V)}${u('kg')}`, `t_1 = ${t1}^\\circ\\text{C};\\ t_2 = 100^\\circ\\text{C};\\ H = ${H}\\%`]} find={['t']} />
            <Step>Nhiệt lượng nước cần nhận để sôi:</Step>
            <Calc tex={`Q = m \\times 4200 \\times (t_2 - t_1) = ${N(V)} \\times 4200 \\times ${100 - t1} = ${B(show, N(Q))}${U('J')}`} />
            <Step>Điện năng ấm tiêu thụ (dòng điện chuyển thành nhiệt):</Step>
            <Calc tex={`A = Q \\chia H = ${B(show, N(Q))} \\chia ${N(H / 100)} ${eq(exA)} ${B(show, N(a))}${U('J')}`} />
            <Step>Thời gian đun sôi nước:</Step>
            <Calc tex={`t = A \\chia \\mathscr{P} = ${B(show, N(a))} \\chia ${N(P)} ${eq(exT)} ${B(show, N(s))}${U('s')}`} />
            <Answer show={show} items={[`$t ${eq(exT)} ${N(s)}${u('s')} ${eq(exT && isExact(min, 1))} ${N(min, 1)}${u('phút')}$`]} />
          </>
        }
        rules={RULES}
        activeRule="nhiet"
        playLabels={KETTLE}
      />
    );
  }

  const { f, time } = q;
  const T = 1 / f;
  const exT = isExact(T, 3);
  const flashes = f * time;
  return (
    <LessonLayout
      exercises={ex} slug="tac-dung-dong-dien-xoay-chieu" sim={sim}
      problem={
        <p>
          Hai đèn LED mắc song song, ngược chiều nhau vào nguồn điện xoay chiều có tần số <Num tone="a">{f} Hz</Num>. Mỗi đèn chỉ
          sáng khi dòng điện chạy qua nó theo một chiều. Tính chu kì của dòng điện, số lần mỗi đèn sáng và số lần dòng điện đổi
          chiều trong <Num tone="t">{time} giây</Num>.
        </p>
      }
      draw={(p: p5) => drawLeds(p, { f, t: sim.t, done: sim.done })}
      canvasLabel="Mạch điện có hai đèn LED mắc ngược chiều nhau và đồ thị cường độ dòng điện theo thời gian; hai đèn sáng luân phiên."
      readout={[
        { label: 'Chu kì', value: show ? `${exT ? '' : '≈ '}${fmt(T, 3)} s` : '?', tone: 'time' },
        { label: 'Mỗi đèn sáng', value: show ? `${fmtG(flashes)} lần` : '?', tone: 'a' },
        { label: 'Dòng điện đổi chiều', value: show ? `${fmtG(2 * flashes)} lần` : '?', tone: 'b' },
      ]}
      forms={forms}
      fields={
        <>
          <ParamField ex={ex} k="f" label="Tần số dòng điện" tone="a" min={10} max={100} step={10} unit="Hz" />
          <ParamField ex={ex} k="time" label="Thời gian" tone="t" min={1} max={60} unit="s" />
        </>
      }
      solution={
        <>
          <Summary given={[`f = ${f}${u('Hz')};\\ t = ${time}${u('s')}`]} find={['T', '\\text{số lần sáng}', '\\text{số lần đổi chiều}']} />
          <Step>Chu kì của dòng điện:</Step>
          <Calc tex={`T = 1 \\chia f = 1 \\chia ${f} ${eq(exT)} ${B(show, N(T, 3))}${U('s')}`} />
          <Step>{`Trong ${time} giây dòng điện thực hiện được:`}</Step>
          <Calc tex={`${f} \\times ${time} = ${B(show, N(flashes))}${U('chu kì')}`} />
          <Step>{`Trong mỗi chu kì, mỗi đèn sáng 1 lần. Vậy mỗi đèn sáng $${B(show, N(flashes))}$ lần.`}</Step>
          <Step>Mỗi chu kì dòng điện đổi chiều 2 lần, nên số lần đổi chiều là:</Step>
          <Calc tex={`2 \\times ${B(show, N(flashes))} = ${B(show, N(2 * flashes))}${U('lần')}`} />
          <Answer show={show} items={[`$T ${eq(exT)} ${N(T, 3)}${u('s')}$`, `mỗi đèn sáng ${fmtG(flashes)} lần`, `đổi chiều ${fmtG(2 * flashes)} lần`]} />
        </>
      }
      rules={RULES}
      activeRule="phat-sang"
      playLabels={LED}
    />
  );
}
