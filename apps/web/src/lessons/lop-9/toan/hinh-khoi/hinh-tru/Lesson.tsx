'use client';

import dynamic from 'next/dynamic';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, playLabels, formChoice } from '@/components/Controls';
import { Answer, Calc, Step, Summary } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, fmtG } from '@/lib/format';
import { B, N, UN, u } from '@/lib/tex';
import { EXERCISES } from './exercises';

const Scene = dynamic(() => import('./Scene'), { ssr: false, loading: () => <div className="scene3d" /> });

/** Đại lượng cần tìm: diện tích xung quanh, toàn phần, thể tích, chiều cao mực nước */
export type Find = 'xq' | 'tp' | 'V' | 'h';

export interface Params {
  find: Find;
  r: number; // cm
  h: number; // cm (không dùng khi tìm h)
  V: number; // cm³ (chỉ dùng khi tìm h)
}

const FIND_OPTIONS = [
  { value: 'xq', label: 'Diện tích xung quanh' },
  { value: 'tp', label: 'Diện tích toàn phần' },
  { value: 'V', label: 'Thể tích' },
  { value: 'h', label: 'Chiều cao' },
] as const;

const NET_LABELS = playLabels('Trải phẳng', 'Trải tiếp', 'Trải lại');
const FILL_LABELS = playLabels('Đổ nước', 'Đổ tiếp', 'Đổ lại');

/** Khoảng thể tích nước để mực nước cao từ 2 đến 20 cm */
const volumeRange = (r: number) => {
  const base = Math.PI * r * r;
  return [Math.ceil((base * 2) / 10) * 10, Math.floor((base * 20) / 10) * 10] as const;
};

function fix(q: Params): Params {
  const [min, max] = volumeRange(q.r);
  return { ...q, V: Math.min(max, Math.max(min, q.V)) };
}

const PI = '\\pi';
const SXQ = 'S_\\text{xq}';
const STP = 'S_\\text{tp}';
const SD = 'S_\\text{đáy}';

export default function HinhTruLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const net = q.find === 'xq' || q.find === 'tp';
  const sim = useSimulation({ total: net ? 2 : 1, defaultDuration: net ? 7 : 5, resetOn: ex.params });
  const show = sim.revealed;

  const { r } = q;
  const h = q.find === 'h' ? q.V / (Math.PI * r * r) : q.h;
  // hệ số của π (chính xác), chỉ làm tròn ở bước cuối
  const kXq = 2 * r * h;
  const kBase = r * r;
  const kTp = kXq + 2 * kBase;
  const kV = kBase * h;

  /** "80π ≈ 251,33 (cm²)", ẩn khi chưa hiện đáp án */
  const result = (k: number, unit: string) =>
    `${B(show, `${N(k, 3)}${PI}`)} \\approx ${B(show, N(k * Math.PI))}\\;(${UN(unit)})`;
  const answer = (name: string, k: number, unit: string) => `$${name} = ${N(k, 3)}${PI} \\approx ${N(k * Math.PI)}\\,${UN(unit)}$`;

  const givenR = `r = ${N(r)}${u('cm')}`;
  const givenH = `h = ${N(q.h)}${u('cm')}`;
  const rNum = <Num tone="a">{fmt(r)} cm</Num>;
  const hNum = <Num tone="b">{fmt(q.h)} cm</Num>;

  let problem;
  let solution;
  if (q.find === 'xq') {
    problem = (
      <p>
        Một hộp sữa hình trụ có bán kính đáy {rNum} và chiều cao {hNum}. Người ta dán giấy kín mặt xung quanh của hộp.
        Tính diện tích giấy cần dùng (bỏ qua mép dán, làm tròn đến hàng phần trăm).
      </p>
    );
    solution = (
      <>
        <Summary given={[givenR, givenH]} find={[SXQ]} />
        <Step>Diện tích giấy bằng diện tích xung quanh của hộp:</Step>
        <Calc tex={`${SXQ} = 2 \\times ${PI} \\times r \\times h = 2 \\times ${PI} \\times ${N(r)} \\times ${N(h)}`} />
        <Calc tex={`${SXQ} = ${result(kXq, 'cm²')}`} />
        <Answer show={show} items={[answer(SXQ, kXq, 'cm²')]} />
      </>
    );
  } else if (q.find === 'tp') {
    problem = (
      <p>
        Một hộp kín bằng tôn dạng hình trụ có bán kính đáy {rNum} và chiều cao {hNum}. Tính diện tích tôn để làm hộp
        (bỏ qua mép hàn, làm tròn đến hàng phần trăm).
      </p>
    );
    solution = (
      <>
        <Summary given={[givenR, givenH]} find={[STP]} />
        <Step>Diện tích xung quanh của hộp:</Step>
        <Calc tex={`${SXQ} = 2 \\times ${PI} \\times r \\times h = 2 \\times ${PI} \\times ${N(r)} \\times ${N(h)} = ${B(show, `${N(kXq, 3)}${PI}`)}\\;(${UN('cm²')})`} />
        <Step>Diện tích hai đáy:</Step>
        <Calc tex={`2 \\times ${PI} \\times r^2 = 2 \\times ${PI} \\times ${N(r)}^2 = ${B(show, `${N(2 * kBase, 3)}${PI}`)}\\;(${UN('cm²')})`} />
        <Step>Diện tích tôn bằng diện tích toàn phần của hộp:</Step>
        <Calc tex={`${STP} = ${B(show, `${N(kXq, 3)}${PI}`)} + ${B(show, `${N(2 * kBase, 3)}${PI}`)} = ${result(kTp, 'cm²')}`} />
        <Answer show={show} items={[answer(STP, kTp, 'cm²')]} />
      </>
    );
  } else if (q.find === 'V') {
    problem = (
      <p>
        Một bình hình trụ có bán kính đáy {rNum} và chiều cao {hNum} (đo bên trong bình). Bình chứa được nhiều nhất bao
        nhiêu xăng-ti-mét khối nước (làm tròn đến hàng phần trăm)?
      </p>
    );
    solution = (
      <>
        <Summary given={[givenR, givenH]} find={['V']} />
        <Step>Diện tích đáy của bình:</Step>
        <Calc tex={`${SD} = ${PI} \\times r^2 = ${PI} \\times ${N(r)}^2 = ${B(show, `${N(kBase, 3)}${PI}`)}\\;(${UN('cm²')})`} />
        <Step>Thể tích nước bằng thể tích của bình:</Step>
        <Calc tex={`V = ${SD} \\times h = ${B(show, `${N(kBase, 3)}${PI}`)} \\times ${N(h)} = ${result(kV, 'cm³')}`} />
        <Answer show={show} items={[answer('V', kV, 'cm³')]} />
      </>
    );
  } else {
    problem = (
      <p>
        Rót <Num tone="t">{fmtG(q.V)} cm³</Num> nước vào một bình hình trụ có bán kính đáy {rNum} (đo bên trong bình).
        Mực nước trong bình cao bao nhiêu xăng-ti-mét (làm tròn đến hàng phần trăm)?
      </p>
    );
    solution = (
      <>
        <Summary given={[givenR, `V = ${N(q.V)}\\,${UN('cm³')}`]} find={['h']} />
        <Step>{`Từ $V = ${PI} \\times r^2 \\times h$ suy ra chiều cao mực nước:`}</Step>
        <Calc tex={`h = V \\chia (${PI} \\times r^2) = ${N(q.V)} \\chia (${PI} \\times ${N(r)}^2) \\approx ${B(show, N(h))}\\;(\\text{cm})`} />
        <Answer show={show} items={[`$h \\approx ${N(h)}${u('cm')}$`]} />
      </>
    );
  }

  const hText = q.find === 'h' && !show ? '?' : `${q.find === 'h' ? '≈ ' : ''}${fmt(h)} cm`;
  const val = (k: number, unit: string) => (show ? `≈ ${fmtG(k * Math.PI)} ${unit}` : `? ${unit}`);
  const sub = (k: number) => (show ? `${fmtG(k, 3)}π` : undefined);
  const [vMin, vMax] = volumeRange(r);

  return (
    <LessonLayout
      slug="hinh-tru"
      sim={sim}
      exercises={ex}
      problem={problem}
      scene={<Scene find={q.find} r={r} h={h} hText={q.find === 'h' && !show ? 'h = ?' : `h ${q.find === 'h' ? '≈' : '='} ${fmt(h)} cm`} t={sim.t} />}
      readout={[
        { label: 'Bán kính đáy', value: `${fmt(r)} cm`, tone: 'a' },
        { label: 'Chiều cao', value: hText, tone: 'b' },
        q.find === 'h'
          ? { label: 'Thể tích nước', value: `${fmtG(q.V)} cm³`, tone: 'time' }
          : q.find === 'V'
            ? { label: 'Thể tích', value: val(kV, 'cm³'), sub: sub(kV), tone: 'time' }
            : q.find === 'xq'
              ? { label: 'Diện tích xung quanh', value: val(kXq, 'cm²'), sub: sub(kXq), tone: 'time' }
              : { label: 'Diện tích toàn phần', value: val(kTp, 'cm²'), sub: sub(kTp), tone: 'time' },
      ]}
      forms={formChoice({ options: FIND_OPTIONS, value: q.find, onChange: (v) => ex.setForm({ find: v }) })}
      fields={
        <>
          <RangeField id="r" label="Bán kính đáy" tone="a" min={1} max={10} step={0.5}
            value={r} display={`${fmt(r)} cm`} onChange={(x) => ex.edit({ r: x })} />
          <RangeField id="h" label="Chiều cao" tone="b" min={2} max={20} step={0.5}
            value={q.h} display={`${fmt(q.h)} cm`} onChange={(x) => ex.edit({ h: x })} hidden={q.find === 'h'} />
          <RangeField id="V" label="Thể tích nước" tone="t" min={vMin} max={vMax} step={10}
            value={q.V} display={`${fmtG(q.V)} cm³`} onChange={(x) => ex.edit({ V: x })} hidden={q.find !== 'h'} />
        </>
      }
      solution={solution}
      rules={[
        { key: 'xq', term: 'Diện tích xung quanh', text: `$${SXQ} = 2 \\times ${PI} \\times r \\times h$` },
        { key: 'tp', term: 'Diện tích toàn phần', text: `$${STP} = ${SXQ} + 2 \\times ${PI} \\times r^2$` },
        { key: 'V', term: 'Thể tích', text: `$V = ${SD} \\times h = ${PI} \\times r^2 \\times h$` },
      ]}
      activeRule={q.find === 'h' ? 'V' : q.find}
      playLabels={net ? NET_LABELS : FILL_LABELS}
    />
  );
}
