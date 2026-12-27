'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, round2, toRad } from '@/lib/format';
import { B, N, u } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawLadder, drawTower } from './sketch';

export interface Params {
  form: 'thap' | 'thang';
  d: number;
  goc: number;
  e: number;
  L: number;
}

const FORMS = [
  { value: 'thap', label: 'Chiều cao của tháp' },
  { value: 'thang', label: 'Thang dựa tường' },
] as const;
const LOOK = playLabels('Ngắm đỉnh tháp', 'Tiếp tục', 'Ngắm lại');
const LADDER = playLabels('Dựng thang', 'Dựng tiếp', 'Dựng lại');

/** Tháp: góc nhìn 15° đến 65° để hình cân đối; thang: 45° đến 80° */
const fix = (q: Params): Params => ({ ...q, goc: q.form === 'thap' ? Math.min(65, Math.max(15, q.goc)) : Math.min(80, Math.max(45, q.goc)) });

export default function HeThucCanhGocLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, d, goc, e, L } = ex.params;
  const tower = form === 'thap';
  const sim = useSimulation({ total: 2, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  const bc = round2(d * Math.tan(toRad(goc)));
  const h = round2(bc + e);
  const ac = round2(L * Math.sin(toRad(goc)));
  const ab = round2(L * Math.cos(toRad(goc)));

  return (
    <LessonLayout
      slug="he-thuc-canh-goc"
      sim={sim}
      exercises={ex}
      problem={
        tower ? (
          <p>
            Một người đứng cách chân tháp <Num tone="b">{fmt(d)} m</Num>, nhìn thấy đỉnh tháp theo góc <Num tone="t">{goc}°</Num> so với phương nằm ngang.
            Mắt người đó cách mặt đất <Num tone="a">{fmt(e)} m</Num>. Tính chiều cao của tháp (làm tròn đến hàng phần trăm).
          </p>
        ) : (
          <p>
            Một chiếc thang dài <Num tone="a">{fmt(L)} m</Num> dựa vào tường, tạo với mặt đất góc <Num tone="t">{goc}°</Num>. Tính độ cao mà đầu thang chạm
            tới và khoảng cách từ chân thang đến tường (làm tròn đến hàng phần trăm).
          </p>
        )
      }
      draw={(p: p5) => tower
        ? drawTower(p, { d, goc, e, dText: `${fmt(d)} m`, eText: `${fmt(e)} m`, height: `≈ ${fmt(bc)} m`, total: `Chiều cao tháp ≈ ${fmt(bc)} + ${fmt(e)} = ${fmt(h)} (m)`, t: sim.t, done: sim.done })
        : drawLadder(p, { L, goc, lText: `${fmt(L)} m`, height: `≈ ${fmt(ac)} m`, foot: `≈ ${fmt(ab)} m`, t: sim.t, done: sim.done })}
      canvasLabel={tower ? 'Người quan sát nhìn lên đỉnh tháp, tạo thành tam giác vuông.' : 'Chiếc thang dựa vào tường, tạo với mặt đất và bức tường một tam giác vuông.'}
      readout={
        tower
          ? [
              { label: 'Góc nhìn', value: `${goc}°`, tone: 'plain' },
              { label: 'Khoảng cách tới tháp', value: `${fmt(d)} m`, tone: 'b' },
              { label: 'Chiều cao tháp', value: show ? `≈ ${fmt(h)} m` : '? m', tone: 'a' },
            ]
          : [
              { label: 'Chiều dài thang', value: `${fmt(L)} m`, tone: 'time' },
              { label: 'Độ cao chạm tới', value: show ? `≈ ${fmt(ac)} m` : '? m', tone: 'a' },
              { label: 'Chân thang cách tường', value: show ? `≈ ${fmt(ab)} m` : '? m', tone: 'b' },
            ]
      }
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        tower ? (
          <>
            <ParamField ex={ex} k="d" label="Khoảng cách tới tháp" tone="b" min={10} max={100} unit="m" />
            <ParamField ex={ex} k="goc" label="Góc nhìn" min={15} max={65} unit="°" />
            <ParamField ex={ex} k="e" label="Độ cao của mắt" tone="a" min={1} max={1.9} step={0.1} unit="m" />
          </>
        ) : (
          <>
            <ParamField ex={ex} k="L" label="Chiều dài thang" tone="a" min={2} max={10} step={0.5} unit="m" />
            <ParamField ex={ex} k="goc" label="Góc với mặt đất" min={45} max={80} unit="°" />
          </>
        )
      }
      solution={
        tower ? (
          <>
            <Step>{`Gọi C là đỉnh tháp, A là vị trí mắt, B là điểm trên tháp ngang tầm mắt.`}</Step>
            <Step>{`Tam giác ABC vuông tại B có $AB = ${N(d)}${u('m')}$, $\\widehat{A} = ${goc}^\\circ$ nên:`}</Step>
            <Calc tex={`BC = AB \\times \\tan A = ${N(d)} \\times \\tan ${goc}^\\circ \\approx ${B(show, N(bc))}\\;(\\text{m})`} />
            <Step>Chiều cao của tháp:</Step>
            <Calc tex={`${B(show, N(bc))} + ${N(e)} = ${B(show, N(h))}\\;(\\text{m})`} />
            <Answer show={show} items={[`khoảng ${fmt(h)} m`]} />
          </>
        ) : (
          <>
            <Step>{`Tam giác ABC vuông tại A có cạnh huyền $BC = ${N(L)}${u('m')}$ và $\\widehat{B} = ${goc}^\\circ$.`}</Step>
            <Step>Độ cao mà đầu thang chạm tới:</Step>
            <Calc tex={`AC = BC \\times \\sin B = ${N(L)} \\times \\sin ${goc}^\\circ \\approx ${B(show, N(ac))}\\;(\\text{m})`} />
            <Step>Khoảng cách từ chân thang đến tường:</Step>
            <Calc tex={`AB = BC \\times \\cos B = ${N(L)} \\times \\cos ${goc}^\\circ \\approx ${B(show, N(ab))}\\;(\\text{m})`} />
            <Answer show={show} items={[`độ cao khoảng ${fmt(ac)} m`, `cách tường khoảng ${fmt(ab)} m`]} />
          </>
        )
      }
      rules={[
        { key: 'thang', term: 'Biết cạnh huyền', text: 'cạnh góc vuông = cạnh huyền × sin góc đối, hoặc cạnh huyền × côsin góc kề' },
        { key: 'thap', term: 'Biết một cạnh góc vuông', text: 'cạnh góc vuông = cạnh góc vuông kia × tang góc đối, hoặc × côtang góc kề' },
        { term: 'Giải tam giác vuông', text: 'tìm tất cả các cạnh và góc chưa biết của tam giác vuông' },
      ]}
      activeRule={form}
      playLabels={tower ? LOOK : LADDER}
    />
  );
}
