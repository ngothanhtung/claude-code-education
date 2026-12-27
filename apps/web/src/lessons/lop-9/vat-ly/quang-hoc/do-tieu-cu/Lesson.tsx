'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { LIGHT_LABELS, Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, isExact } from '@/lib/format';
import { B, N, U, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { benchState, drawBench, drawRuns } from './sketch';

type LensId = 'k1' | 'k2' | 'k3';

export interface Params {
  form: 'do' | 'xu-li';
  lens: LensId;
  /** vật – thấu kính, thấu kính – màn (cm) */
  bd: number;
  bdp: number;
  /** ba lần đo khoảng cách từ vật đến màn khi ảnh rõ nét và cao bằng vật (cm) */
  L1: number;
  L2: number;
  L3: number;
}

const FORMS = [
  { value: 'do', label: 'Tiến hành đo' },
  { value: 'xu-li', label: 'Xử lí số liệu ba lần đo' },
] as const;
const RUN_LABELS = playLabels('Đo lần lượt', 'Đo tiếp', 'Đo lại');

/** Tiêu cự thật của các thấu kính dùng khi thực hành (học sinh phải đo) */
const LENSES: Record<LensId, number> = { k1: 10, k2: 12, k3: 15 };
const LENS_OPTIONS = [
  { value: 'k1', label: 'Thấu kính 1' },
  { value: 'k2', label: 'Thấu kính 2' },
  { value: 'k3', label: 'Thấu kính 3' },
] as const;

const RULES = [
  { term: 'Ảnh rõ nét, cao bằng vật', text: "khi $d = d' = 2f$" },
  { term: 'Tiêu cự', text: "$f = (d + d') \\chia 4$" },
  { term: 'Đo nhiều lần', text: 'lấy giá trị trung bình của các lần đo để giảm sai số' },
  { term: 'Lưu ý', text: 'vật đặt ngoài khoảng tiêu cự ($d > f$) mới hứng được ảnh trên màn' },
];

export default function DoTieuCuLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const measure = q.form === 'do';
  const sim = useSimulation({ total: measure ? 1 : 3, defaultDuration: measure ? 5 : 8, resetOn: ex.params });
  const show = sim.revealed;
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (f) => ex.setForm({ form: f }) });

  if (!measure) {
    const L = [q.L1, q.L2, q.L3];
    const f = L.map((x) => x / 4);
    const mean = (f[0] + f[1] + f[2]) / 3;
    const exact = isExact(mean);
    return (
      <LessonLayout
        exercises={ex} slug="do-tieu-cu" sim={sim}
        problem={
          <p>
            Khi đo tiêu cự của một thấu kính hội tụ, một nhóm học sinh dịch thấu kính và màn để ảnh trên màn rõ nét, cao
            bằng vật. Khoảng cách từ vật đến màn trong ba lần đo là <Num tone="a">{fmt(q.L1)} cm</Num>,{' '}
            <Num tone="b">{fmt(q.L2)} cm</Num>, <Num tone="t">{fmt(q.L3)} cm</Num>. Tính tiêu cự trung bình của thấu kính.
          </p>
        }
        draw={(p: p5) => drawRuns(p, { L, t: sim.t, done: sim.done })}
        canvasLabel="Băng quang học trong ba lần đo; mỗi lần ảnh trên màn rõ nét và cao bằng vật."
        readout={[
          ...f.map((x, i) => ({ label: `Tiêu cự lần ${i + 1}`, value: show ? `${fmt(x)} cm` : '?', tone: (['a', 'b', 'time'] as const)[i] })),
          { label: 'Trung bình', value: show ? `${exact ? '' : '≈ '}${fmt(mean)} cm` : '?' },
        ]}
        forms={forms}
        fields={
          <>
            <ParamField ex={ex} k="L1" label="Vật – màn, lần 1" tone="a" min={32} max={72} step={0.4} unit="cm" />
            <ParamField ex={ex} k="L2" label="Vật – màn, lần 2" tone="b" min={32} max={72} step={0.4} unit="cm" />
            <ParamField ex={ex} k="L3" label="Vật – màn, lần 3" tone="t" min={32} max={72} step={0.4} unit="cm" />
          </>
        }
        solution={
          <>
            <Step>{"Ảnh rõ nét và cao bằng vật khi $d = d' = 2f$, nên khoảng cách từ vật đến màn là $L = 4f$."}</Step>
            <Step>Tiêu cự tính được trong mỗi lần đo:</Step>
            {L.map((x, i) => (
              <Calc key={i} tex={`f_${i + 1} = L_${i + 1} \\chia 4 = ${N(x)} \\chia 4 = ${B(show, N(f[i]))}${U('cm')}`} />
            ))}
            <Step>Tiêu cự trung bình:</Step>
            <Calc tex={`\\overline{f} = (f_1 + f_2 + f_3) \\chia 3 ${eq(exact)} ${B(show, N(mean))}${U('cm')}`} />
            <Answer show={show} items={[`$\\overline{f} ${eq(exact)} ${N(mean)}${u('cm')}$`]} />
          </>
        }
        rules={RULES}
        playLabels={RUN_LABELS}
      />
    );
  }

  const fTrue = LENSES[q.lens];
  const { sharp, equal } = benchState(fTrue, q.bd, q.bdp);
  const fMeasured = (q.bd + q.bdp) / 4;
  return (
    <LessonLayout
      exercises={ex} slug="do-tieu-cu" sim={sim}
      problem={
        <p>
          Trên băng quang học có vật sáng, <Num tone="t">thấu kính hội tụ số {q.lens.slice(1)}</Num> và màn. Hãy dịch chuyển
          thấu kính và màn để ảnh trên màn rõ nét, cao bằng vật, rồi tính tiêu cự của thấu kính.
        </p>
      }
      draw={(p: p5) => drawBench(p, { f: fTrue, d: q.bd, dp: q.bdp, t: sim.t })}
      canvasLabel="Băng quang học với vật sáng, thấu kính hội tụ và màn chắn; ảnh trên màn rõ nét khi màn đặt đúng vị trí ảnh."
      readout={[
        { label: 'Vật – thấu kính d', value: `${q.bd} cm`, tone: 'a' },
        { label: "Thấu kính – màn d'", value: `${q.bdp} cm`, tone: 'b' },
        { label: 'Ảnh trên màn', value: sharp ? 'rõ nét' : 'mờ', tone: 'time' },
        { label: 'So với vật', value: sharp ? (equal ? 'bằng vật' : q.bdp > q.bd ? 'lớn hơn' : 'nhỏ hơn') : '–' },
      ]}
      forms={forms}
      mode={<Segmented name="lens" legend="Dụng cụ" options={LENS_OPTIONS} value={q.lens} onChange={(l) => ex.edit({ lens: l })} />}
      fields={
        <>
          <ParamField ex={ex} k="bd" label="Khoảng cách vật – thấu kính" tone="a" min={8} max={50} unit="cm" />
          <ParamField ex={ex} k="bdp" label="Khoảng cách thấu kính – màn" tone="b" min={8} max={55} unit="cm" />
        </>
      }
      solution={
        <>
          <Step>
            <span className="u">Cách làm</span>
          </Step>
          <Step>{"Dịch thấu kính và màn tới khi ảnh trên màn rõ nét và cao bằng vật. Khi đó $d = d' = 2f$."}</Step>
          {equal ? (
            <>
              <Step>Kết quả đo:</Step>
              <Calc tex={`d = ${q.bd}${u('cm')};\\quad d' = ${q.bdp}${u('cm')}`} />
              <Step>Tiêu cự của thấu kính:</Step>
              <Calc tex={`f = (d + d') \\chia 4 = (${q.bd} + ${q.bdp}) \\chia 4 = ${B(show, N(fMeasured))}${U('cm')}`} />
              <Answer show={show} items={[`$f = ${N(fMeasured)}${u('cm')}$`]} />
            </>
          ) : (
            <>
              <Step>
                {`Chưa đạt: ${sharp ? 'ảnh đã rõ nét nhưng chưa cao bằng vật.' : 'ảnh trên màn còn mờ.'} Hãy dịch tiếp thấu kính hoặc màn.`}
              </Step>
              <Step>{"Gợi ý: giữ $d = d'$ rồi thay đổi cả hai cho tới khi ảnh rõ nét."}</Step>
              <Answer show={show} items={[`$f = ${fTrue}${u('cm')}$, đo được khi $d = d' = ${2 * fTrue}${u('cm')}$`]} />
            </>
          )}
        </>
      }
      rules={RULES}
      playLabels={LIGHT_LABELS}
    />
  );
}
