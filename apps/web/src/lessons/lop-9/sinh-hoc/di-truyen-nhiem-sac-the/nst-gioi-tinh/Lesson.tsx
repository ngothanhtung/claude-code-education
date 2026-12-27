'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { rand } from '@/lib/draw/fx';
import { fmt, isExact } from '@/lib/format';
import { B, N as F, eq } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawSex } from './sketch';

export interface Params {
  form: 'nguoi' | 'ga';
  /** số con trong lần mô phỏng */
  N: number;
  /** lần thử (đổi thì kết quả ngẫu nhiên khác) */
  lan: number;
}

const FORMS = [
  { value: 'nguoi', label: 'Người (XX, XY)' },
  { value: 'ga', label: 'Gà (ZZ, ZW)' },
] as const;
const RULES = [
  { term: 'NST giới tính', text: 'nhiễm sắc thể mang gene quy định giới tính và cả gene quy định tính trạng thường' },
  { key: 'nguoi', term: 'Người, động vật có vú, ruồi giấm', text: 'con cái XX, con đực XY' },
  { key: 'ga', term: 'Chim, bướm', text: 'con cái ZW, con đực ZZ' },
  { term: 'Tỉ lệ đực, cái', text: 'xấp xỉ $1:1$ vì hai loại giao tử tạo ra với số lượng ngang nhau và thụ tinh ngẫu nhiên' },
  { term: 'Môi trường', text: 'ở một số loài, nhiệt độ hoặc hormone cũng ảnh hưởng tới sự phân hóa giới tính' },
];

export default function NstGioiTinhLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const sim = useSimulation({ total: 2, defaultDuration: 9, resetOn: ex.params });
  const show = sim.revealed;
  const human = q.form === 'nguoi';
  const kids = Array.from({ length: q.N }, (_, i) => rand(i + 1, q.lan + (human ? 0 : 20)) < 0.5);
  const males = kids.filter(Boolean).length;
  const pct = (males / q.N) * 100;
  const [boy, girl] = human ? ['con trai', 'con gái'] : ['gà trống', 'gà mái'];
  const [mo, fa] = human ? ['XX', 'XY'] : ['ZW', 'ZZ'];
  const two = human ? 'người bố' : 'gà mẹ';
  const [g1, g2] = human ? ['X', 'Y'] : ['Z', 'W'];
  const one = human ? 'mẹ' : 'gà bố';
  return (
    <LessonLayout
      slug="nst-gioi-tinh" sim={sim} exercises={ex}
      problem={
        human ? (
          <p>
            Ở người, nữ có cặp nhiễm sắc thể giới tính XX, nam có cặp XY. Viết sơ đồ lai và giải thích vì sao tỉ lệ con trai và con gái xấp xỉ 1 : 1. Theo lí thuyết,
            trong <Num tone="t">{q.N} trẻ</Num> sinh ra có bao nhiêu con trai? So sánh với kết quả mô phỏng ngẫu nhiên.
          </p>
        ) : (
          <p>
            Ở gà, con mái có cặp nhiễm sắc thể giới tính ZW, con trống có cặp ZZ. Viết sơ đồ lai và cho biết giao tử của bố hay của mẹ quyết định giới tính của gà con. Theo lí thuyết, trong{' '}
            <Num tone="t">{q.N} gà con</Num> nở ra có bao nhiêu gà trống? So sánh với kết quả mô phỏng ngẫu nhiên.
          </p>
        )
      }
      draw={(p: p5) => drawSex(p, { human, kids, t: sim.t, started: sim.started, done: sim.done })}
      canvasLabel="Bảng kết hợp giao tử mang nhiễm sắc thể giới tính và các con sinh ra ngẫu nhiên."
      readout={[
        { label: 'Theo lí thuyết', value: show ? `${q.N / 2} ${boy}` : '?', tone: 'time' },
        { label: 'Lần mô phỏng này', value: show ? `${males} ${boy}` : '?', sub: show ? `${isExact(pct) ? '' : '≈ '}${fmt(pct)}%` : undefined, tone: 'b' },
        { label: 'Số còn lại', value: show ? `${q.N - males} ${girl}` : '?', tone: 'a' },
      ]}
      forms={formChoice({ legend: 'Loài', options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) })}
      fields={
        <>
          <ParamField ex={ex} k="N" label={human ? 'Số trẻ sinh ra' : 'Số gà con'} tone="t" min={10} max={200} step={10} />
          <ParamField ex={ex} k="lan" label="Lần mô phỏng thứ" tone="b" min={1} max={20} />
        </>
      }
      solution={
        <>
          <Step>Sơ đồ lai:</Step>
          <Calc tex={`\\text{P: ♀ ${mo}} \\times \\text{♂ ${fa}}`} />
          <Calc tex={`\\text{G: } ${B(show, human ? '\\text{X};\\quad \\text{X},\\ \\text{Y}' : '\\text{Z},\\ \\text{W};\\quad \\text{Z}')}`} />
          <Calc tex={`\\text{F}_1\\text{: } ${B(show, human ? '1\\,\\text{XX (con gái)} : 1\\,\\text{XY (con trai)}' : '1\\,\\text{ZZ (gà trống)} : 1\\,\\text{ZW (gà mái)}')}`} />
          <Step>{`${two[0].toUpperCase()}${two.slice(1)} cho hai loại giao tử ${g1} và ${g2} với tỉ lệ ngang nhau, còn ${one} chỉ cho một loại.`}</Step>
          <Step>{`Vì vậy giao tử của ${show ? two : '?'} quyết định giới tính của con và tỉ lệ ${boy}, ${girl} xấp xỉ $1:1$.`}</Step>
          <Step>{`Số ${boy} theo lí thuyết là:`}</Step>
          <Calc tex={`${q.N} \\times \\frac{1}{2} = ${B(show, String(q.N / 2))}`} />
          <Step>{`Lần mô phỏng này có ${show ? males : '?'} ${boy}, chiếm $${eq(isExact(pct))} ${B(show, F(pct))}\\%$.`.replace('$= ', '$')}</Step>
          <Answer show={show} items={[`theo lí thuyết có ${q.N / 2} ${boy}`, `giao tử của ${two} quyết định`]} />
        </>
      }
      rules={RULES}
      activeRule={q.form}
      playLabels={playLabels('Cho thụ tinh')}
    />
  );
}
