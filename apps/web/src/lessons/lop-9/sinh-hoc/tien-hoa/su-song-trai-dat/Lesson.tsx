'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, fmtG, isExact } from '@/lib/format';
import { cap } from '@/lib/genetics';
import { B, N as F, NS, eq } from '@/lib/tex';
import { EARTH, EVENTS, EVENT_IDS, type EventId } from './events';
import { EXERCISES } from './exercises';
import { drawClock } from './sketch';

export interface Params {
  form: 'dong-ho' | 'khoang';
  /** mốc cần tìm giờ, hoặc mốc bắt đầu của khoảng thời gian */
  a: EventId;
  /** mốc kết thúc của khoảng thời gian */
  b: EventId;
}

const FORMS = [
  { value: 'dong-ho', label: 'Đồng hồ 24 giờ' },
  { value: 'khoang', label: 'Khoảng thời gian giữa hai mốc' },
] as const;
const RULES = [
  { term: 'Tiến hóa hóa học', text: 'từ chất vô cơ hình thành các chất hữu cơ đơn giản, rồi đến các đại phân tử hữu cơ' },
  { term: 'Tiến hóa tiền sinh học', text: 'các đại phân tử tập hợp trong màng, hình thành tế bào sơ khai' },
  { term: 'Tiến hóa sinh học', text: 'từ tế bào đầu tiên phát triển thành thế giới sinh vật đa dạng ngày nay' },
  { key: 'moc', term: 'Trình tự', text: 'sinh vật nhân sơ, sinh vật nhân thực đơn bào, sinh vật đa bào, sinh vật lên cạn' },
  { term: 'Loài người', text: 'xuất hiện rất muộn so với tuổi của Trái Đất' },
];

/** Mốc kết thúc luôn muộn hơn mốc bắt đầu */
const fix = (q: Params): Params => {
  if (q.form !== 'khoang') return q;
  const last = EVENT_IDS.length - 1;
  const i = Math.min(EVENT_IDS.indexOf(q.a), last - 1);
  const j = Math.max(EVENT_IDS.indexOf(q.b), i + 1);
  return { ...q, a: EVENT_IDS[i], b: EVENT_IDS[j] };
};
/** Số năm, số giây trong bài đều tách nhóm từ 4 chữ số (1 700), giống bảng mốc thời gian */
const my = (x: number) => fmtG(x).replace(/^(\d)(\d{3})(?=,|$)/, '$1\u00a0$2');
const options = EVENT_IDS.map((value) => ({ value, label: cap(EVENTS[value].short) }));

export default function SuSongTraiDatLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const gap = q.form === 'khoang';
  const sim = useSimulation({ total: 1, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;
  const [A, E] = [EVENTS[q.a], EVENTS[q.b]];
  const common = {
    slug: 'su-song-trai-dat' as const, sim, exercises: ex, rules: RULES, activeRule: 'moc',
    forms: formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) }),
    playLabels: playLabels('Quay đồng hồ', 'Quay tiếp', 'Quay lại'),
    canvasLabel: 'Đồng hồ 24 giờ nén lịch sử Trái Đất, bên cạnh là các mốc phát triển của sự sống.',
  };

  if (gap) {
    const d = Math.round((A.my - E.my) * 10) / 10;
    const pct = (d / EARTH) * 100;
    const exact = isExact(pct, 1);
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Trái Đất hình thành cách đây khoảng 4 600 triệu năm. Các bằng chứng cho thấy {A.name} cách đây khoảng <Num tone="a">{my(A.my)} triệu năm</Num>, {E.name} cách đây khoảng{' '}
            <Num tone="b">{my(E.my)} triệu năm</Num>. Hai mốc này cách nhau bao lâu? Khoảng thời gian đó chiếm bao nhiêu phần trăm lịch sử Trái Đất?
          </p>
        }
        draw={(p: p5) => drawClock(p, { cur: q.a, to: q.b, t: sim.t, started: sim.started, done: sim.done, time: `${exact ? '' : '≈ '}${fmt(pct, 1)}%`, result: `${my(A.my)} − ${my(E.my)} = ${my(d)} triệu năm` })}
        readout={[
          { label: cap(A.short), value: `${my(A.my)} triệu năm`, tone: 'a' },
          { label: cap(E.short), value: `${my(E.my)} triệu năm`, tone: 'b' },
          { label: 'Khoảng cách', value: show ? `${my(d)} triệu năm` : '?', sub: show ? `${exact ? '' : '≈ '}${fmt(pct, 1)}%` : undefined, tone: 'time' },
        ]}
        mode={
          <>
            <Segmented name="a" legend="Mốc bắt đầu" options={options.slice(0, -1)} value={q.a} onChange={(a) => ex.edit({ a })} />
            <Segmented name="b" legend="Mốc kết thúc" options={options.slice(EVENT_IDS.indexOf(q.a) + 1)} value={q.b} onChange={(b) => ex.edit({ b })} />
          </>
        }
        fields={null}
        solution={
          <>
            <Step>Khoảng thời gian giữa hai mốc là:</Step>
            <Calc tex={`${NS(my(A.my))} - ${NS(my(E.my))} = ${B(show, NS(my(d)))}\\;(\\text{triệu năm})`} />
            <Step>So với lịch sử Trái Đất, khoảng thời gian này chiếm:</Step>
            <Calc tex={`${B(show, NS(my(d)))} \\chia 4\\,600 \\times 100\\% ${eq(exact)} ${B(show, F(pct, 1))}\\%`} />
            <Answer show={show} items={[`khoảng ${my(d)} triệu năm`, `khoảng ${fmt(pct, 1)}%`]} />
          </>
        }
      />
    );
  }

  // 24 giờ = 86 400 giây ứng với 4 600 triệu năm
  const sec = (A.my * 86400) / EARTH;
  const left = Math.round(sec);
  const hms = (x: number) => {
    const [h, m, c] = [Math.floor(x / 3600), Math.floor((x % 3600) / 60), x % 60];
    return [h && `${h} giờ`, m && `${m} phút`, c && `${c} giây`].filter(Boolean).join(' ') || '0 giây';
  };
  const at = hms(86400 - left);
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Trái Đất hình thành cách đây khoảng 4 600 triệu năm. Nếu nén toàn bộ khoảng thời gian đó vào một ngày 24 giờ thì {A.name}, cách đây khoảng <Num tone="a">{my(A.my)} triệu năm</Num>, ứng với thời
          điểm nào trong ngày?
        </p>
      }
      draw={(p: p5) => drawClock(p, { cur: q.a, to: null, t: sim.t, started: sim.started, done: sim.done, time: '', result: `${cap(A.short)}: khoảng ${at}` })}
      readout={[
        { label: 'Cách đây', value: `${my(A.my)} triệu năm`, tone: 'a' },
        { label: 'Trước nửa đêm', value: show ? hms(left) : '?', tone: 'b' },
        { label: 'Thời điểm trong ngày', value: show ? at : '?', tone: 'time' },
      ]}
      mode={<Segmented name="a" legend="Mốc cần tìm" options={options} value={q.a} onChange={(a) => ex.edit({ a })} />}
      fields={null}
      solution={
        <>
          <Step>{'Đổi: 24 giờ $= 86\\,400$ giây, ứng với 4 600 triệu năm.'}</Step>
          <Step>{`Khoảng ${my(A.my)} triệu năm ứng với số giây là:`}</Step>
          <Calc tex={`${NS(my(A.my))} \\times 86\\,400 \\chia 4\\,600 ${eq(isExact(sec, 0))} ${B(show, NS(my(left)))}\\;(\\text{giây})`} />
          {left >= 60 && <Step>{`Đổi: ${show ? `${my(left)} giây = ${hms(left)}` : '?'}.`}</Step>}
          <Step>Lấy 24 giờ trừ đi khoảng thời gian đó, ta được thời điểm trong ngày:</Step>
          <Calc tex={`\\text{24 giờ} - \\text{${show ? hms(left) : '?'}} = ${B(show, `\\text{${at}}`)}`} />
          <Answer show={show} items={[`khoảng ${at}`]} />
        </>
      }
    />
  );
}
