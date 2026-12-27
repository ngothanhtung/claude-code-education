'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { SPECIES, SPECIES_OPTIONS, type SpeciesId } from '@/lib/genetics';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawSet, drawStructure } from './sketch';

export interface Params {
  form: 'bo-nst' | 'cau-truc';
  loai: SpeciesId;
  /** số tế bào (bo-nst: giao tử; cau-truc: tế bào ở kì giữa) */
  c: number;
}

const FORMS = [
  { value: 'bo-nst', label: 'Bộ NST 2n và n' },
  { value: 'cau-truc', label: 'NST kép, chromatid, tâm động' },
] as const;
const RULES = [
  { term: 'Nhiễm sắc thể (NST)', text: 'cấu trúc mang gene nằm trong nhân tế bào, gồm DNA và protein' },
  { key: 'bo', term: 'Bộ NST lưỡng bội (2n)', text: 'có trong tế bào sinh dưỡng, các NST tồn tại thành cặp tương đồng' },
  { key: 'n', term: 'Bộ NST đơn bội (n)', text: 'có trong giao tử, chỉ chứa một chiếc của mỗi cặp tương đồng' },
  { key: 'kep', term: 'NST kép', text: 'gồm hai chromatid giống nhau dính nhau ở một tâm động' },
  { term: 'Tính đặc trưng', text: 'bộ NST của mỗi loài có số lượng và hình dạng đặc trưng' },
];

export default function NhiemSacTheLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const set = q.form === 'bo-nst';
  const sim = useSimulation({ total: set ? 1 : 3, defaultDuration: set ? 6 : 8, resetOn: ex.params });
  const show = sim.revealed;
  const { name, n2 } = SPECIES[q.loai];
  const n = n2 / 2;
  const common = {
    slug: 'nhiem-sac-the' as const, sim, exercises: ex, rules: RULES,
    forms: formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) }),
    mode: <Segmented name="loai" legend="Loài" options={SPECIES_OPTIONS} value={q.loai} onChange={(loai) => ex.edit({ loai })} />,
  };

  if (set) {
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Tế bào sinh dưỡng của <Num tone="t">{name}</Num> có bộ nhiễm sắc thể <Num tone="a">2n = {n2}</Num>. Tế bào đó có bao nhiêu cặp nhiễm sắc thể tương đồng? <Num tone="b">{q.c} giao
            tử</Num> bình thường của loài này có tất cả bao nhiêu nhiễm sắc thể?
          </p>
        }
        draw={(p: p5) => drawSet(p, { pairs: n, human: q.loai === 'nguoi', t: sim.t, started: sim.started, done: sim.done, result: `2n = ${n2},  n = ${n}` })}
        canvasLabel={`Bộ nhiễm sắc thể của ${name} được xếp thành các cặp tương đồng.`}
        readout={[
          { label: 'Tế bào sinh dưỡng', value: `2n = ${n2}`, tone: 'a' },
          { label: 'Số cặp tương đồng', value: show ? `${n} cặp` : '?', tone: 'time' },
          { label: 'Mỗi giao tử', value: show ? `n = ${n}` : '?', tone: 'b' },
        ]}
        fields={<ParamField ex={ex} k="c" label="Số giao tử" tone="b" min={1} max={10} unit="giao tử" />}
        solution={
          <>
            <Step>Trong tế bào sinh dưỡng, nhiễm sắc thể tồn tại thành từng cặp tương đồng.</Step>
            <Calc tex={`2n = ${n2} \\Rightarrow n = ${n2} \\chia 2 = ${B(show, String(n))}`} />
            <Step>{`Vậy tế bào có ${show ? n : '?'} cặp nhiễm sắc thể tương đồng.`}</Step>
            <Step>{`Mỗi giao tử chỉ chứa một chiếc của mỗi cặp, tức là ${show ? n : '?'} nhiễm sắc thể.`}</Step>
            <Step>{`Số nhiễm sắc thể trong ${q.c} giao tử là:`}</Step>
            <Calc tex={`${q.c} \\times ${B(show, String(n))} = ${B(show, String(q.c * n))}`} />
            <Answer show={show} items={[`${n} cặp tương đồng`, `${q.c * n} nhiễm sắc thể`]} />
          </>
        }
        activeRule="n"
        playLabels={playLabels('Xếp thành cặp', 'Xếp tiếp', 'Xếp lại')}
      />
    );
  }

  const k = q.c * n2;
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Quan sát <Num tone="b">{q.c} tế bào</Num> của <Num tone="t">{name}</Num> (<Num tone="a">2n = {n2}</Num>) đang ở kì giữa của nguyên phân. Trong {q.c > 1 ? 'các tế bào' : 'tế bào'} này có tất cả bao
          nhiêu nhiễm sắc thể kép, bao nhiêu chromatid và bao nhiêu tâm động?
        </p>
      }
      draw={(p: p5) => drawStructure(p, { t: sim.t, started: sim.started, done: sim.done, result: `${k} NST kép, ${2 * k} chromatid, ${k} tâm động` })}
      canvasLabel="Nhiễm sắc thể kép với hai chromatid, tâm động, và cấu tạo từ DNA quấn quanh protein."
      readout={[
        { label: 'NST kép', value: show ? String(k) : '?', tone: 'time' },
        { label: 'Chromatid', value: show ? String(2 * k) : '?', tone: 'b' },
        { label: 'Tâm động', value: show ? String(k) : '?', tone: 'a' },
      ]}
      fields={<ParamField ex={ex} k="c" label="Số tế bào" tone="b" min={1} max={10} unit="tế bào" />}
      solution={
        <>
          <Step>{`Ở kì giữa, mỗi tế bào có ${n2} nhiễm sắc thể, đều ở trạng thái kép.`}</Step>
          <Calc tex={`\\text{Số NST kép: } ${q.c} \\times ${n2} = ${B(show, String(k))}`} />
          <Step>Mỗi nhiễm sắc thể kép gồm hai chromatid dính nhau ở một tâm động.</Step>
          <Calc tex={`\\text{Số chromatid: } ${B(show, String(k))} \\times 2 = ${B(show, String(2 * k))}`} />
          <Calc tex={`\\text{Số tâm động: } ${B(show, String(k))}`} />
          <Answer show={show} items={[`${k} NST kép`, `${2 * k} chromatid`, `${k} tâm động`]} />
        </>
      }
      activeRule="kep"
      playLabels={playLabels('Tháo xoắn', 'Tháo tiếp', 'Xem lại')}
    />
  );
}
