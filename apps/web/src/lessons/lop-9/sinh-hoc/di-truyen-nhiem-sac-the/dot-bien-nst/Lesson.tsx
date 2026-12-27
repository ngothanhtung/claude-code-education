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
import { drawNumber, drawStruct } from './sketch';

export interface Params {
  form: 'so-luong' | 'cau-truc';
  loai: SpeciesId;
  dang: '2n+1' | '2n-1' | '3n' | '4n';
  /** cặp bị thừa hoặc thiếu một chiếc */
  cap: number;
  /** 1 mất đoạn, 2 lặp đoạn, 3 đảo đoạn, 4 chuyển đoạn */
  kieu: number;
  /** đoạn bị đột biến: chữ đầu (1 = A) và số đoạn */
  from: number;
  len: number;
}

const FORMS = [
  { value: 'so-luong', label: 'Đột biến số lượng' },
  { value: 'cau-truc', label: 'Đột biến cấu trúc' },
] as const;
const KINDS = [
  { value: '2n+1', label: '2n + 1' },
  { value: '2n-1', label: '2n − 1' },
  { value: '3n', label: '3n' },
  { value: '4n', label: '4n' },
] as const;
const RULES = [
  { key: 'ct', term: 'Đột biến cấu trúc', text: 'mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn nhiễm sắc thể' },
  { key: 'lech', term: 'Lệch bội', text: 'số lượng NST thay đổi ở một hoặc một số cặp, ví dụ $2n+1$, $2n-1$' },
  { key: 'da', term: 'Đa bội', text: 'mọi cặp đều tăng, bộ NST là bội số của n và lớn hơn 2n, ví dụ $3n$, $4n$' },
  { term: 'Hội chứng Down', text: 'người có 3 NST số 21, bộ NST là $2n+1=47$' },
  { term: 'Hậu quả', text: 'đa số có hại; cây đa bội thường có thân, lá, quả to và được dùng trong chọn giống' },
];
const WHOLE = 'ABCDEFGH';
const NAMES = ['', 'mất đoạn', 'lặp đoạn', 'đảo đoạn', 'chuyển đoạn'];

/** Đoạn đột biến nằm trọn trên một phía của tâm động (sau đoạn C); đảo đoạn cần ít nhất hai đoạn */
const fix = (q: Params): Params => {
  const cap = Math.min(q.cap, SPECIES[q.loai].n2 / 2);
  const len = q.kieu === 3 ? Math.max(2, q.len) : q.len;
  if (q.from <= 3) {
    const L = Math.min(len, 3);
    return { ...q, cap, len: L, from: Math.min(q.from, 4 - L) };
  }
  return { ...q, cap, len, from: Math.min(q.from, 9 - len) };
};

export default function DotBienNstLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const sim = useSimulation({ total: 1.3, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;
  const common = {
    slug: 'dot-bien-nst' as const, sim, exercises: ex, rules: RULES,
    forms: formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) }),
  };

  if (q.form === 'cau-truc') {
    const [i, j] = [q.from - 1, q.from - 1 + q.len];
    const seg = WHOLE.slice(i, j);
    const right = q.from > 3;
    const after =
      q.kieu === 1 ? WHOLE.slice(0, i) + WHOLE.slice(j)
        : q.kieu === 2 ? WHOLE.slice(0, j) + seg + WHOLE.slice(j)
          : q.kieu === 3 ? WHOLE.slice(0, i) + [...seg].reverse().join('') + WHOLE.slice(j)
            : right ? `${WHOLE}MN` : `MN${WHOLE}`;
    const name = NAMES[q.kieu];
    const dotted = (s: string) => { const c = s.indexOf('C') + 1; return `${s.slice(0, c)}•${s.slice(c)}`; };
    const marked = q.kieu === 4 ? 'MN' : seg;
    const why = ['', `Đoạn ${seg} có trước đột biến nhưng không còn sau đột biến.`, `Đoạn ${seg} xuất hiện hai lần liền nhau.`, `Đoạn ${seg} quay ngược lại thành ${[...seg].reverse().join('')}, không thêm và không mất đoạn nào.`, 'Đoạn MN không có trên nhiễm sắc thể ban đầu, nó đến từ một nhiễm sắc thể khác.'][q.kieu];
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Một nhiễm sắc thể có các đoạn theo thứ tự <Num tone="b">{dotted(WHOLE)}</Num> (dấu • là tâm động). Sau đột biến, nhiễm sắc thể này có trình tự các đoạn là{' '}
            <Num tone="a">{dotted(after)}</Num>. Đây là dạng đột biến cấu trúc nào? Những đoạn nào có liên quan?
          </p>
        }
        draw={(p: p5) => drawStruct(p, { before: WHOLE, after, marked, t: sim.t, started: sim.started, done: sim.done, result: `Đột biến ${name} (${marked})` })}
        canvasLabel="Các đoạn của nhiễm sắc thể trước và sau đột biến cấu trúc."
        readout={[
          { label: 'Số đoạn ban đầu', value: '8', tone: 'b' },
          { label: 'Số đoạn sau đột biến', value: String(after.length), tone: 'a' },
          { label: 'Dạng đột biến', value: show ? name : '?', tone: 'time' },
        ]}
        mode={<Segmented name="kieu" legend="Trường hợp" options={[1, 2, 3, 4].map((v) => ({ value: v, label: String(v) }))} value={q.kieu} onChange={(kieu) => ex.edit({ kieu })} />}
        fields={
          q.kieu === 4 ? <p className="field-hint">Trường hợp này không có số liệu để đổi. Chọn trường hợp khác để đổi đoạn đột biến.</p> : (
            <>
              <ParamField ex={ex} k="from" label="Đoạn đột biến bắt đầu từ đoạn thứ" tone="t" min={1} max={8} />
              <ParamField ex={ex} k="len" label="Số đoạn bị đột biến" tone="a" min={1} max={3} unit="đoạn" />
            </>
          )
        }
        solution={
          <>
            <Step>So sánh thứ tự các đoạn trước và sau đột biến:</Step>
            <Calc tex={`\\text{Trước: } \\text{${dotted(WHOLE)}}`} />
            <Calc tex={`\\text{Sau: } \\text{${dotted(after)}}`} />
            <Step>{show ? why : '?'}</Step>
            <Answer lead="Vậy đây là đột biến" show={show} items={[name, `đoạn liên quan: ${marked}`]} />
          </>
        }
        activeRule="ct"
        playLabels={playLabels('Gây đột biến')}
      />
    );
  }

  const { name, n2 } = SPECIES[q.loai];
  const n = n2 / 2;
  const aneu = q.dang === '2n+1' || q.dang === '2n-1';
  const per = q.dang === '3n' ? 3 : q.dang === '4n' ? 4 : 2;
  const counts = Array.from({ length: n }, (_, i) => (aneu && i === q.cap - 1 ? (q.dang === '2n+1' ? 3 : 1) : per));
  const total = counts.reduce((a, b) => a + b, 0);
  const label = q.dang === '2n+1' ? '2n + 1' : q.dang === '2n-1' ? '2n − 1' : q.dang;
  const type = aneu ? 'lệch bội' : 'đa bội';
  const calc = q.dang === '2n+1' ? `2n + 1 = ${n2} + 1` : q.dang === '2n-1' ? `2n - 1 = ${n2} - 1` : `${per}n = ${per} \\times ${n}`;
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Loài <Num tone="t">{name}</Num> có bộ nhiễm sắc thể <Num tone="b">2n = {n2}</Num>. Một thể đột biến có{' '}
          {aneu ? <>cặp nhiễm sắc thể <Num tone="a">số {q.cap}</Num> {q.dang === '2n+1' ? 'thừa một chiếc' : 'chỉ còn một chiếc'}, các cặp khác bình thường</> : <>mỗi nhóm nhiễm sắc thể tương đồng gồm <Num tone="a">{per} chiếc</Num></>}.
          Tế bào của thể đột biến có bao nhiêu nhiễm sắc thể? Đây là đột biến lệch bội hay đa bội?
        </p>
      }
      draw={(p: p5) => drawNumber(p, { counts, hi: aneu ? q.cap - 1 : undefined, human: false, t: sim.t, started: sim.started, done: sim.done, result: `${label} = ${total} nhiễm sắc thể (${type})` })}
      canvasLabel="Bộ nhiễm sắc thể của thể đột biến xếp thành các nhóm tương đồng."
      readout={[
        { label: 'Bộ NST của loài', value: `2n = ${n2}`, tone: 'b' },
        { label: 'Thể đột biến', value: show ? `${label} = ${total}` : '?', tone: 'a' },
        { label: 'Dạng đột biến', value: show ? type : '?', tone: 'time' },
      ]}
      mode={
        <>
          <Segmented name="loai" legend="Loài" options={SPECIES_OPTIONS.filter((o) => o.value !== 'ga')} value={q.loai} onChange={(loai) => ex.edit({ loai })} />
          <Segmented name="dang" legend="Bộ nhiễm sắc thể" options={KINDS} value={q.dang} onChange={(dang) => ex.edit({ dang })} />
        </>
      }
      fields={aneu ? <ParamField ex={ex} k="cap" label="Cặp bị đột biến" tone="a" min={1} max={n} /> : null}
      solution={
        <>
          <Step>{aneu ? `Chỉ cặp số ${q.cap} thay đổi số lượng, các cặp khác vẫn có 2 chiếc.` : `Mọi nhóm nhiễm sắc thể đều có ${per} chiếc, tức là tăng đều ở tất cả các cặp.`}</Step>
          {!aneu && <Step>{`Loài này có $n = ${n2} \\chia 2 = ${n}$ nhóm nhiễm sắc thể tương đồng.`}</Step>}
          <Step>Số nhiễm sắc thể trong tế bào của thể đột biến là:</Step>
          <Calc tex={`${calc} = ${B(show, String(total))}`} />
          <Step>{`Đột biến xảy ra ở ${aneu ? 'một cặp' : 'tất cả các cặp'} nên thuộc dạng ${show ? type : '?'}.`}</Step>
          <Answer show={show} items={[`${total} nhiễm sắc thể`, `đột biến ${type}`]} />
        </>
      }
      activeRule={aneu ? 'lech' : 'da'}
      playLabels={playLabels('Xếp bộ NST', 'Xếp tiếp', 'Xếp lại')}
    />
  );
}
