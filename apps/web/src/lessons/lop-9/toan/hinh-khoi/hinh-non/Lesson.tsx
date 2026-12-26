'use client';

import dynamic from 'next/dynamic';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, playLabels, formChoice, type PlayLabels, type ReadoutItem } from '@/components/Controls';
import { Answer, Calc, Step, Summary } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, fmtG, isExact, round2 } from '@/lib/format';
import { B, N, UN, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';

const Scene = dynamic(() => import('./Scene'), { ssr: false, loading: () => <div className="scene3d" /> });

/** Đại lượng cần tìm: đường sinh, diện tích xung quanh, toàn phần, thể tích */
export type Find = 'l' | 'xq' | 'tp' | 'V';

export interface Params {
  find: Find;
  r: number; // cm
  h: number; // cm (không dùng khi tìm diện tích xung quanh)
  l: number; // cm (chỉ dùng khi tìm diện tích xung quanh)
}

const FIND_OPTIONS = [
  { value: 'l', label: 'Đường sinh' },
  { value: 'xq', label: 'Diện tích xung quanh' },
  { value: 'tp', label: 'Diện tích toàn phần' },
  { value: 'V', label: 'Thể tích' },
] as const;

const NET_LABELS = playLabels('Trải phẳng', 'Trải tiếp', 'Trải lại');
const LABELS: Record<Find, PlayLabels> = {
  l: playLabels('Quay tam giác', 'Quay tiếp', 'Quay lại'),
  xq: NET_LABELS,
  tp: NET_LABELS,
  V: playLabels('Đổ nước', 'Đổ tiếp', 'Đổ lại'),
};

const TOTAL: Record<Find, number> = { l: 1, xq: 2, tp: 2, V: 3 };
const DURATION: Record<Find, number> = { l: 5, xq: 7, tp: 7, V: 9 };

/** Đường sinh luôn dài hơn bán kính đáy */
const fix = (q: Params): Params => ({ ...q, l: Math.max(q.l, q.r + 1) });

const PI = '\\pi';
const SXQ = 'S_\\text{xq}';
const STP = 'S_\\text{tp}';

export default function HinhNonLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const sim = useSimulation({ total: TOTAL[q.find], defaultDuration: DURATION[q.find], resetOn: ex.params });
  const show = sim.revealed;

  const { r } = q;
  const h = q.find === 'xq' ? Math.sqrt(q.l * q.l - r * r) : q.h;
  const l2 = r * r + q.h * q.h;
  const lTrue = q.find === 'xq' ? q.l : Math.sqrt(l2);
  const lExact = isExact(lTrue);
  // làm tròn đường sinh đến hàng phần trăm rồi dùng tiếp, như học sinh làm trong vở
  const l = round2(lTrue);
  const kXq = r * l;
  const kBase = r * r;
  const kTp = kXq + kBase;
  const kV = (kBase * q.h) / 3;
  const vExact = isExact(kV, 3);

  const givenR = `r = ${N(r)}${u('cm')}`;
  const givenH = `h = ${N(q.h)}${u('cm')}`;
  const rNum = <Num tone="a">{fmt(r)} cm</Num>;
  const hNum = <Num tone="b">{fmt(q.h)} cm</Num>;
  const E = eq(lExact);
  const lLine = (
    <>
      <Step>{`Theo định lí Pythagore: $l^2 = r^2 + h^2 = ${N(r)}^2 + ${N(q.h)}^2 = ${B(show, N(l2))}$`}</Step>
      <Calc tex={`l = \\sqrt{${B(show, N(l2))}} ${E} ${B(show, N(l))}\\;(\\text{cm})`} />
    </>
  );

  let problem;
  let solution;
  let result: ReadoutItem;
  const area = (k: number) => (show ? `≈ ${fmtG(k * Math.PI)} cm²` : '? cm²');
  if (q.find === 'l') {
    problem = (
      <p>
        Quay một tam giác vuông quanh một cạnh góc vuông, ta được hình nón có bán kính đáy {rNum} và chiều cao {hNum}.
        Tính độ dài đường sinh của hình nón (nếu cần, làm tròn đến hàng phần trăm).
      </p>
    );
    solution = (
      <>
        <Summary given={[givenR, givenH]} find={['l']} />
        <Step>Đường sinh là cạnh huyền của tam giác vuông có hai cạnh góc vuông r và h.</Step>
        {lLine}
        <Answer show={show} items={[`$l ${E} ${N(l)}${u('cm')}$`]} />
      </>
    );
    result = { label: 'Đường sinh', value: show ? `${lExact ? '' : '≈ '}${fmt(l)} cm` : '? cm', tone: 'time' };
  } else if (q.find === 'xq') {
    problem = (
      <p>
        Một chiếc mũ sinh nhật bằng giấy dạng hình nón có bán kính đáy {rNum} và độ dài đường sinh{' '}
        <Num tone="t">{fmt(q.l)} cm</Num>. Tính diện tích giấy để làm mũ (mũ không có đáy, bỏ qua mép dán, làm tròn đến
        hàng phần trăm).
      </p>
    );
    solution = (
      <>
        <Summary given={[givenR, `l = ${N(q.l)}${u('cm')}`]} find={[SXQ]} />
        <Step>Diện tích giấy bằng diện tích xung quanh của hình nón:</Step>
        <Calc tex={`${SXQ} = ${PI} \\times r \\times l = ${PI} \\times ${N(r)} \\times ${N(l)}`} />
        <Calc tex={`${SXQ} = ${B(show, `${N(kXq, 3)}${PI}`)} \\approx ${B(show, N(kXq * Math.PI))}\\;(${UN('cm²')})`} />
        <Answer show={show} items={[`$${SXQ} = ${N(kXq, 3)}${PI} \\approx ${N(kXq * Math.PI)}\\,${UN('cm²')}$`]} />
      </>
    );
    result = { label: 'Diện tích xung quanh', value: area(kXq), sub: show ? `${fmtG(kXq, 3)}π` : undefined, tone: 'time' };
  } else if (q.find === 'tp') {
    problem = (
      <p>
        Một khối gỗ dạng hình nón có bán kính đáy {rNum} và chiều cao {hNum}. Người ta sơn kín toàn bộ bề mặt khối gỗ.
        Tính diện tích cần sơn (làm tròn đến hàng phần trăm).
      </p>
    );
    solution = (
      <>
        <Summary given={[givenR, givenH]} find={[STP]} />
        {lLine}
        <Step>Diện tích xung quanh của hình nón:</Step>
        <Calc tex={`${SXQ} = ${PI} \\times r \\times l ${E} ${PI} \\times ${N(r)} \\times ${B(show, N(l))} = ${B(show, `${N(kXq, 3)}${PI}`)}\\;(${UN('cm²')})`} />
        <Step>Diện tích đáy:</Step>
        <Calc tex={`${PI} \\times r^2 = ${PI} \\times ${N(r)}^2 = ${B(show, `${N(kBase, 3)}${PI}`)}\\;(${UN('cm²')})`} />
        <Step>Diện tích cần sơn bằng diện tích toàn phần:</Step>
        <Calc tex={`${STP} ${E} ${B(show, `${N(kXq, 3)}${PI}`)} + ${B(show, `${N(kBase, 3)}${PI}`)} = ${B(show, `${N(kTp, 3)}${PI}`)} \\approx ${B(show, N(kTp * Math.PI))}\\;(${UN('cm²')})`} />
        <Answer show={show} items={[`$${STP} ${E} ${N(kTp, 3)}${PI} \\approx ${N(kTp * Math.PI)}\\,${UN('cm²')}$`]} />
      </>
    );
    result = { label: 'Diện tích toàn phần', value: area(kTp), sub: show ? `${lExact ? '' : '≈ '}${fmtG(kTp, 3)}π` : undefined, tone: 'time' };
  } else {
    problem = (
      <p>
        Một cái phễu dạng hình nón có bán kính đáy {rNum} và chiều cao {hNum} (đo bên trong). Phễu chứa được nhiều nhất
        bao nhiêu xăng-ti-mét khối nước (làm tròn đến hàng phần trăm)?
      </p>
    );
    // hệ số của π không gọn thì viết thẳng kết quả gần đúng
    const value = vExact
      ? `= ${B(show, `${N(kV, 3)}${PI}`)} \\approx ${B(show, N(kV * Math.PI))}`
      : `\\approx ${B(show, N(kV * Math.PI))}`;
    solution = (
      <>
        <Summary given={[givenR, givenH]} find={['V']} />
        <Step>Thể tích nước bằng thể tích của hình nón:</Step>
        <Calc tex={`V = \\frac{1}{3} \\times ${PI} \\times r^2 \\times h = \\frac{1}{3} \\times ${PI} \\times ${N(r)}^2 \\times ${N(q.h)}`} />
        <Calc tex={`V ${value}\\;(${UN('cm³')})`} />
        <Answer show={show} items={[`$V ${vExact ? `= ${N(kV, 3)}${PI} ` : ''}\\approx ${N(kV * Math.PI)}\\,${UN('cm³')}$`]} />
      </>
    );
    result = {
      label: 'Thể tích', value: show ? `≈ ${fmtG(kV * Math.PI)} cm³` : '? cm³',
      sub: show && vExact ? `${fmtG(kV, 3)}π` : undefined, tone: 'time',
    };
  }

  const lKnown = q.find === 'xq' || show;
  return (
    <LessonLayout
      slug="hinh-non"
      sim={sim}
      exercises={ex}
      problem={problem}
      scene={
        <Scene find={q.find} r={r} h={h} l={lTrue} t={sim.t}
          hText={`h = ${fmt(h)} cm`} lText={lKnown ? `l ${lExact ? '=' : '≈'} ${fmt(l)} cm` : 'l = ?'} />
      }
      readout={[
        { label: 'Bán kính đáy', value: `${fmt(r)} cm`, tone: 'a' },
        q.find === 'xq'
          ? { label: 'Đường sinh', value: `${fmt(q.l)} cm`, tone: 'time' }
          : { label: 'Chiều cao', value: `${fmt(q.h)} cm`, tone: 'b' },
        result,
      ]}
      forms={formChoice({ options: FIND_OPTIONS, value: q.find, onChange: (v) => ex.setForm({ find: v }) })}
      fields={
        <>
          <RangeField id="r" label="Bán kính đáy" tone="a" min={1} max={10} step={0.5}
            value={r} display={`${fmt(r)} cm`} onChange={(x) => ex.edit({ r: x })} />
          <RangeField id="h" label="Chiều cao" tone="b" min={2} max={20} step={0.5}
            value={q.h} display={`${fmt(q.h)} cm`} onChange={(x) => ex.edit({ h: x })} hidden={q.find === 'xq'} />
          <RangeField id="l" label="Đường sinh" tone="t" min={r + 1} max={25} step={0.5}
            value={q.l} display={`${fmt(q.l)} cm`} onChange={(x) => ex.edit({ l: x })} hidden={q.find !== 'xq'} />
        </>
      }
      solution={solution}
      rules={[
        { key: 'l', term: 'Đường sinh', text: '$l^2 = r^2 + h^2$' },
        { key: 'xq', term: 'Diện tích xung quanh', text: `$${SXQ} = ${PI} \\times r \\times l$` },
        { key: 'tp', term: 'Diện tích toàn phần', text: `$${STP} = ${SXQ} + ${PI} \\times r^2$` },
        { key: 'V', term: 'Thể tích', text: `$V = \\frac{1}{3} \\times ${PI} \\times r^2 \\times h$` },
      ]}
      activeRule={q.find}
      playLabels={LABELS[q.find]}
    />
  );
}
