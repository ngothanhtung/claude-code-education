'use client';

import type { ReactNode } from 'react';
import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { B, T } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawTime, type TimeOp } from './sketch';

export interface Params {
  op: TimeOp;
  h1: number;
  m1: number;
  h2: number;
  m2: number;
  k: number;
}

const FORMS = [
  { value: 'cong', label: 'Cộng số đo thời gian' },
  { value: 'tru', label: 'Trừ số đo thời gian' },
  { value: 'nhan', label: 'Nhân với một số' },
  { value: 'chia', label: 'Chia cho một số' },
] as const;

/** Phép chia: làm tròn số phút để chia hết */
function fix(q: Params): Params {
  if (q.op !== 'chia') return q;
  const total = Math.round((q.h1 * 60 + q.m1) / q.k) * q.k;
  return { ...q, h1: Math.floor(total / 60), m1: total % 60 };
}

const LABELS = playLabels('Tính từng bước', 'Tính tiếp', 'Xem lại');
const dur = (h: number, m: number) => [h > 0 && `${h} giờ`, (m > 0 || h === 0) && `${m} phút`].filter(Boolean).join(' ');

export default function SoDoThoiGianLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { op, h1, m1, h2, m2, k } = ex.params;
  const first = h1 * 60 + m1;
  const second = h2 * 60 + m2;
  const valid = op !== 'tru' || first > second;
  const borrow = op === 'tru' && m1 < m2;
  const total = { cong: first + second, tru: Math.max(first - second, 0), nhan: first * k, chia: Math.round(first / k) }[op];
  const h = Math.floor(total / 60);
  const m = total % 60;
  const [rawH, rawM] = op === 'cong' ? [h1 + h2, m1 + m2] : op === 'nhan' ? [h1 * k, m1 * k] : [h, m];

  const sim = useSimulation({ total: 2, enabled: valid, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed && valid;
  const answer = dur(h, m);
  const notice = valid ? null : 'Thời gian ban đầu phải lớn hơn thời gian trừ đi. Hãy đổi lại số giờ hoặc số phút.';
  const A = <Num tone="a">{dur(h1, m1)}</Num>;
  const C = <Num tone="b">{dur(h2, m2)}</Num>;
  const D = (hh: number, mm: number) => T(dur(hh, mm));

  const problems: Record<TimeOp, ReactNode> = {
    cong: <p>Cô Hoa làm bánh hết {A}, sau đó trang trí hết {C}. Hỏi cô Hoa làm xong bánh hết tất cả bao nhiêu thời gian?</p>,
    tru: <p>Một chuyến tàu đi từ ga A đến ga B hết {A}, một chuyến xe khách đi hết {C}. Hỏi xe khách đi nhanh hơn tàu bao nhiêu thời gian?</p>,
    nhan: <p>Một người thợ làm một chiếc ghế hết {A}. Hỏi người thợ làm <Num tone="b">{k} chiếc ghế</Num> như thế hết bao nhiêu thời gian?</p>,
    chia: <p>Một người thợ làm <Num tone="b">{k} chiếc ghế</Num> như nhau hết {A}. Hỏi trung bình làm mỗi chiếc ghế hết bao nhiêu thời gian?</p>,
  };
  const sign = { cong: '+', tru: '-', nhan: '\\times', chia: '\\chiaTH' }[op];
  const lead = {
    cong: 'Cô Hoa làm xong bánh hết số thời gian là:', tru: 'Xe khách đi nhanh hơn tàu số thời gian là:',
    nhan: `Làm ${k} chiếc ghế hết số thời gian là:`, chia: 'Trung bình làm mỗi chiếc ghế hết số thời gian là:',
  }[op];
  const twoTimes = op === 'cong' || op === 'tru';

  return (
    <LessonLayout
      slug="so-do-thoi-gian"
      sim={sim}
      exercises={ex}
      notice={notice}
      problem={problems[op]}
      draw={(p: p5) => drawTime(p, { op, h1, m1, h2, m2, k, rawH, rawM, h, m, t: valid ? sim.t : 0, done: sim.done })}
      canvasLabel="Phép tính đặt theo cột giờ và cột phút, các phút xếp thành khối 60 ô."
      readout={[
        { label: 'Thời gian đã cho', value: dur(h1, m1), tone: 'a' },
        { label: twoTimes ? (op === 'cong' ? 'Cộng với' : 'Trừ đi') : op === 'nhan' ? 'Nhân với' : 'Chia cho', value: twoTimes ? dur(h2, m2) : String(k), tone: 'b' },
        { label: 'Kết quả', value: show ? answer : '?' },
      ]}
      forms={formChoice({ legend: 'Phép tính', options: FORMS, value: op, onChange: (v) => ex.setForm({ ...EXERCISES.find((e) => e.op === v)! }) })}
      fields={
        <>
          <RangeField id="sH1" label="Số giờ" tone="a" min={1} max={op === 'nhan' ? 3 : 9} step={1} value={h1} display={`${h1} giờ`} onChange={(v) => ex.edit({ h1: v })} />
          <RangeField id="sM1" label="Số phút" tone="a" min={0} max={59} step={1} value={m1} display={`${m1} phút`} onChange={(v) => ex.edit({ m1: v })} />
          <RangeField id="sH2" label={op === 'tru' ? 'Số giờ trừ đi' : 'Số giờ cộng thêm'} tone="b" min={0} max={8} step={1} value={h2} display={`${h2} giờ`} onChange={(v) => ex.edit({ h2: v })} hidden={!twoTimes} />
          <RangeField id="sM2" label={op === 'tru' ? 'Số phút trừ đi' : 'Số phút cộng thêm'} tone="b" min={5} max={55} step={5} value={m2} display={`${m2} phút`} onChange={(v) => ex.edit({ m2: v })} hidden={!twoTimes} />
          <RangeField id="sK" label="Số chiếc ghế" tone="b" min={2} max={5} step={1} value={k} display={`${k} chiếc`} onChange={(v) => ex.edit({ k: v })} hidden={twoTimes} />
        </>
      }
      solution={
        !valid ? (
          <Step>{notice}</Step>
        ) : (
          <>
            <Step>{lead}</Step>
            {borrow && <Step>{`Đổi: $${D(h1, m1)} = ${T(`${h1 - 1} giờ ${m1 + 60} phút`)}$`}</Step>}
            <Calc tex={`${borrow ? T(`${h1 - 1} giờ ${m1 + 60} phút`) : D(h1, m1)} ${sign} ${twoTimes ? D(h2, m2) : k} = ${B(show, op === 'cong' || op === 'nhan' ? T(`${rawH > 0 ? `${rawH} giờ ` : ''}${rawM} phút`) : D(h, m))}`} />
            {show && rawM >= 60 && (op === 'cong' || op === 'nhan') && (
              <Step>{`$${T(`${rawM} phút`)} = ${T(dur(Math.floor(rawM / 60), rawM % 60))}$. Vậy kết quả là $${T(answer)}$.`}</Step>
            )}
            {show && op === 'chia' && h1 % k > 0 && (
              <Step>{`(${h1} giờ chia ${k} được ${Math.floor(h1 / k)} giờ, dư ${h1 % k} giờ; đổi thành ${(h1 % k) * 60} phút rồi chia tiếp)`}</Step>
            )}
            <Answer show={show} items={[answer]} />
          </>
        )
      }
      rules={[
        { key: 'cong', term: 'Cộng', text: 'cộng theo từng loại đơn vị; số phút từ 60 trở lên thì đổi ra giờ' },
        { key: 'tru', term: 'Trừ', text: 'trừ theo từng loại đơn vị; thiếu phút thì đổi 1 giờ thành 60 phút rồi trừ' },
        { key: 'nhan', term: 'Nhân', text: 'nhân từng số đo với số đó; số phút từ 60 trở lên thì đổi ra giờ' },
        { key: 'chia', term: 'Chia', text: 'chia từ đơn vị lớn; còn dư thì đổi ra đơn vị bé hơn rồi chia tiếp' },
        { term: 'Đổi đơn vị', text: '1 giờ = 60 phút, 1 phút = 60 giây, 1 ngày = 24 giờ' },
      ]}
      activeRule={op}
      playLabels={LABELS}
    />
  );
}
