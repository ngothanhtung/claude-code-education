'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { LIGHT_LABELS, Num, ParamField, formChoice } from '@/components/Controls';
import { Answer, Calc, Step, Summary } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { computeImage } from '@/lib/draw/lens';
import { fmt, isExact, round2 } from '@/lib/format';
import { B, N, U, eq, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawMagnifier, drawRealImage } from './sketch';

export interface Params {
  form: 'kinh-lup' | 'thau-kinh';
  /** kính lúp: tiêu cự, khoảng cách vật (cm) */
  f: number;
  d: number;
  /** bài tập thấu kính: khoảng cách vật (cm), ảnh cao gấp k lần vật, chiều cao vật (cm) */
  dv: number;
  k: number;
  h: number;
}

const FORMS = [
  { value: 'kinh-lup', label: 'Kính lúp' },
  { value: 'thau-kinh', label: 'Tìm tiêu cự từ ảnh thật' },
] as const;

/** Kính lúp: vật luôn nằm trong khoảng tiêu cự */
const fix = (q: Params): Params => (q.d >= q.f ? { ...q, d: Math.max(0.5, q.f - 0.5) } : q);

export default function KinhLupLesson() {
  const ex = useExercises(EXERCISES, fix);
  const q = ex.params;
  const sim = useSimulation({ total: 3, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;
  const forms = formChoice({ options: FORMS, value: q.form, onChange: (f) => ex.setForm({ form: f }) });

  if (q.form === 'thau-kinh') {
    const { dv, k, h } = q;
    const hp = k * h;
    const dp = k * dv;
    const f = dp / (k + 1);
    const exact = isExact(f);
    const size = k > 1 ? `cao gấp ${fmt(k)} lần vật` : k === 1 ? 'cao bằng vật' : `chỉ cao bằng ${fmt(k)} lần vật`;
    return (
      <LessonLayout
        exercises={ex} slug="kinh-lup" sim={sim}
        problem={
          <p>
            Vật sáng AB cao <Num tone="a">{h} cm</Num> đặt vuông góc với trục chính của một thấu kính hội tụ, A nằm trên trục
            chính và cách thấu kính <Num tone="a">{dv} cm</Num>. Ảnh A&apos;B&apos; là ảnh thật, <Num tone="b">{size}</Num>.
            Tính chiều cao của ảnh, khoảng cách từ ảnh đến thấu kính và tiêu cự của thấu kính.
          </p>
        }
        draw={(p: p5) => drawRealImage(p, { f, d: dv, h, k, t: sim.t, done: sim.done })}
        canvasLabel="Vật AB trước thấu kính hội tụ và ảnh thật A'B' ngược chiều sau thấu kính, dựng bằng hai tia đặc biệt."
        readout={[
          { label: 'Vật – thấu kính', value: `${dv} cm`, tone: 'a' },
          { label: 'Chiều cao ảnh', value: show ? `${fmt(hp)} cm` : '?', tone: 'b' },
          { label: 'Ảnh – thấu kính', value: show ? `${fmt(dp)} cm` : '?', tone: 'b' },
          { label: 'Tiêu cự f', value: show ? `${exact ? '' : '≈ '}${fmt(f)} cm` : '?', tone: 'time' },
        ]}
        forms={forms}
        fields={
          <>
            <ParamField ex={ex} k="dv" label="Khoảng cách vật – thấu kính" tone="a" min={6} max={40} unit="cm" />
            <ParamField ex={ex} k="h" label="Chiều cao vật" tone="a" min={1} max={5} unit="cm" />
            <ParamField ex={ex} k="k" label="Ảnh cao gấp mấy lần vật" tone="b" min={0.5} max={3} step={0.5} />
          </>
        }
        solution={
          <>
            <Summary given={[`AB = ${h}${u('cm')};\\ OA = ${dv}${u('cm')}`, `A'B' = ${N(k)} \\times AB`]} find={["A'B'", "OA'", "OF'"]} />
            <Calc tex={`A'B' = ${N(k)} \\times ${h} = ${B(show, N(hp))}${U('cm')}`} />
            <Step>{"Tam giác $OA'B'$ đồng dạng với tam giác $OAB$:"}</Step>
            <Calc tex={`\\frac{OA'}{OA} = \\frac{A'B'}{AB} = ${N(k)}`} />
            <Calc tex={`OA' = ${N(k)} \\times ${dv} = ${B(show, N(dp))}${U('cm')}`} />
            <Step>{"Tam giác $F'A'B'$ đồng dạng với tam giác $F'OI$, mà $OI = AB$:"}</Step>
            <Calc tex={`\\frac{F'A'}{OF'} = \\frac{A'B'}{OI} = ${N(k)}`} />
            <Step>{`Ta có $OA' = OF' + F'A' = OF' + ${N(k) === '1' ? '' : `${N(k)} \\times `}OF' = ${N(k + 1)} \\times OF'$ nên:`}</Step>
            <Calc tex={`OF' = OA' \\chia ${N(k + 1)} = ${B(show, N(dp))} \\chia ${N(k + 1)} ${eq(exact)} ${B(show, N(f))}${U('cm')}`} />
            <Answer show={show} items={[`$A'B' = ${N(hp)}${u('cm')}$`, `$OA' = ${N(dp)}${u('cm')}$`, `$f ${eq(exact)} ${N(f)}${u('cm')}$`]} />
          </>
        }
        rules={[
          { term: 'Ảnh thật', text: 'ngược chiều với vật, hứng được trên màn' },
          { term: 'Tia song song với trục chính', text: "tia ló đi qua tiêu điểm $F'$" },
          { term: 'Tia qua quang tâm O', text: 'truyền thẳng' },
        ]}
        playLabels={LIGHT_LABELS}
      />
    );
  }

  const G = 25 / q.f;
  const img = computeImage('hoitu', q.f, q.d, 1);
  const exactDp = isExact(img.dp ?? 0);
  // học sinh dùng giá trị OA' đã làm tròn để tính tiếp A'B'
  const dp = round2(img.dp ?? 0);
  const hp = dp / q.d;
  const exactHp = exactDp && isExact(hp);
  return (
    <LessonLayout
      exercises={ex} slug="kinh-lup" sim={sim}
      problem={
        <p>
          Một kính lúp có tiêu cự <Num tone="t">f = {fmt(q.f)} cm</Num>. Vật nhỏ AB cao <Num tone="a">1 cm</Num> đặt vuông góc
          với trục chính, cách kính <Num tone="a">d = {fmt(q.d)} cm</Num>. Tính số bội giác của kính, nêu tính chất ảnh, tính
          khoảng cách từ ảnh đến kính và chiều cao của ảnh.
        </p>
      }
      draw={(p: p5) => drawMagnifier(p, { f: q.f, d: q.d, t: sim.t, G })}
      canvasLabel="Vật nhỏ đặt trong khoảng tiêu cự của kính lúp cho ảnh ảo, cùng chiều, lớn hơn vật; mắt đặt sau kính."
      readout={[
        { label: 'Tiêu cự f', value: `${fmt(q.f)} cm`, tone: 'time' },
        { label: 'Khoảng cách vật d', value: `${fmt(q.d)} cm`, tone: 'a' },
        { label: 'Số bội giác G', value: show ? `${isExact(G) ? '' : '≈ '}${fmt(G)}x` : '?', tone: 'b' },
        { label: 'Chiều cao ảnh', value: show ? `${exactHp ? '' : '≈ '}${fmt(hp)} cm` : '?' },
      ]}
      forms={forms}
      fields={
        <>
          <ParamField ex={ex} k="f" label="Tiêu cự kính lúp" tone="t" min={2.5} max={12.5} step={2.5} unit="cm" />
          <ParamField ex={ex} k="d" label="Khoảng cách vật" tone="a" min={0.5} max={12} step={0.5} unit="cm" />
        </>
      }
      solution={
        <>
          <Summary given={[`OF' = f = ${N(q.f)}${u('cm')};\\ OA = d = ${N(q.d)}${u('cm')}`, `AB = 1${u('cm')}`]} find={['G', "OA'", "A'B'"]} />
          <Step>Số bội giác của kính lúp:</Step>
          <Calc tex={`G = 25 \\chia f = 25 \\chia ${N(q.f)} ${eq(isExact(G))} ${B(show, N(G))}`} />
          <Step>
            {'Vật nằm trong khoảng tiêu cự ('}
            {'d < f) nên '}
            {show ? 'ảnh là ảnh ảo, cùng chiều, lớn hơn vật.' : <span className="blank">?</span>}
          </Step>
          <Step>Tương tự bài thấu kính hội tụ, với ảnh ảo:</Step>
          <Calc tex={`OA' = OA \\times OF' \\chia (OF' - OA) = ${N(q.d)} \\times ${N(q.f)} \\chia (${N(q.f)} - ${N(q.d)}) ${eq(exactDp)} ${B(show, N(dp))}${U('cm')}`} />
          <Calc tex={`A'B' = AB \\times OA' \\chia OA = 1 \\times ${B(show, N(dp))} \\chia ${N(q.d)} ${eq(exactHp)} ${B(show, N(hp))}${U('cm')}`} />
          <Answer show={show} items={[`$G ${eq(isExact(G))} ${N(G)}$`, `$OA' ${eq(exactDp)} ${N(dp)}${u('cm')}$`, `$A'B' ${eq(exactHp)} ${N(hp)}${u('cm')}$`]} />
        </>
      }
      rules={[
        { term: 'Kính lúp', text: 'thấu kính hội tụ có tiêu cự ngắn, dùng quan sát vật nhỏ' },
        { term: 'Cách dùng', text: 'đặt vật trong khoảng tiêu cự để có ảnh ảo, cùng chiều, lớn hơn vật' },
        { term: 'Số bội giác', text: '$G = 25 \\chia f$ ($f$ tính bằng cm), ghi trên kính là 2x, 5x…' },
      ]}
      playLabels={LIGHT_LABELS}
    />
  );
}
