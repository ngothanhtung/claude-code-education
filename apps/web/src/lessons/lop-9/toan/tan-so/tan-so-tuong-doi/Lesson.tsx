'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt, isExact } from '@/lib/format';
import { setAt, shuffled, total } from '@/lib/stats9';
import { B, N, eq } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawTally } from './sketch';

export interface Params {
  form: 'tan-so' | 'tuong-doi';
  ctx: number;
  m: number[];
}

const CONTEXTS = [
  { text: 'số bàn thắng của một đội bóng trong mỗi trận đấu', unit: 'trận', x: 'Số bàn thắng', values: [0, 1, 2, 3, 4] },
  { text: 'số quyển sách mỗi học sinh của một nhóm đã đọc trong tháng', unit: 'học sinh', x: 'Số quyển sách', values: [1, 2, 3, 4, 5] },
  { text: 'điểm kiểm tra môn Toán của mỗi học sinh trong một nhóm', unit: 'học sinh', x: 'Điểm', values: [6, 7, 8, 9, 10] },
] as const;

const FORMS = [
  { value: 'tan-so', label: 'Bảng tần số' },
  { value: 'tuong-doi', label: 'Bảng tần số tương đối' },
] as const;
const LABELS = playLabels('Đếm số liệu', 'Đếm tiếp', 'Đếm lại');

export default function TanSoLesson() {
  const ex = useExercises(EXERCISES);
  const { form, ctx, m } = ex.params;
  const relative = form === 'tuong-doi';
  const sim = useSimulation({ total: 1, defaultDuration: 9, resetOn: ex.params });
  const show = sim.revealed;

  const c = CONTEXTS[ctx];
  const n = total(m);
  const f = m.map((x) => (x / n) * 100);
  const max = Math.max(...m);
  const most = c.values.filter((_, i) => m[i] === max);
  const pct = (x: number) => `${isExact(x, 1) ? '' : '≈ '}${fmt(x, 1)}%`;

  return (
    <LessonLayout
      slug="tan-so-tuong-doi"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          Người ta ghi lại {c.text} và thu được <Num tone="t">{n} số liệu</Num> như trong hình. Lập {relative ? 'bảng tần số tương đối' : 'bảng tần số'} của mẫu số
          liệu và cho biết giá trị nào xuất hiện nhiều nhất.
        </p>
      }
      draw={(p: p5) => drawTally(p, {
        relative, values: c.values, data: shuffled(m), xName: c.x, labels: relative ? f.map(pct) : m.map(String), t: sim.t, done: sim.done,
      })}
      canvasLabel={`Dãy ${n} số liệu và biểu đồ cột đếm số lần xuất hiện của từng giá trị.`}
      readout={[
        { label: 'Số các số liệu n', value: String(n), tone: 'time' },
        { label: 'Xuất hiện nhiều nhất', value: show ? most.join('; ') : '?', tone: 'a' },
        { label: relative ? 'Tần số tương đối lớn nhất' : 'Tần số lớn nhất', value: show ? (relative ? pct((max / n) * 100) : String(max)) : '?', tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (v) => ex.setForm({ form: v }) })}
      fields={c.values.map((v, i) => (
        <RangeField
          key={v} id={`m${i}`} label={`${c.x}: ${v}`} tone="b" min={1} max={12} step={1} value={m[i]} display={`${m[i]} ${c.unit}`}
          onChange={(x) => ex.edit({ m: setAt(m, i, x) })}
        />
      ))}
      solution={
        <>
          <Step>Đếm số lần xuất hiện của từng giá trị, ta được bảng tần số:</Step>
          <Calc tex={`\\text{Giá trị } x:\\quad ${c.values.join(';\\quad ')}`} />
          <Calc tex={`\\text{Tần số } m:\\quad ${m.map((x) => B(show, String(x))).join(';\\quad ')}`} />
          <Calc tex={`n = ${m.map((x) => B(show, String(x))).join(' + ')} = ${B(show, String(n))}`} />
          {relative && (
            <>
              <Step>Tần số tương đối của từng giá trị{f.every((x) => isExact(x, 1)) ? '' : ' (làm tròn đến hàng phần mười)'}:</Step>
              {c.values.map((v, i) => (
                <Calc key={v} tex={`x = ${v}:\\quad f = \\frac{${B(show, String(m[i]))}}{${n}} \\times 100\\% ${eq(isExact(f[i], 1))} ${B(show, `${N(f[i], 1)}\\%`)}`} />
              ))}
            </>
          )}
          <Answer
            lead={most.length > 1 ? 'Các giá trị xuất hiện nhiều nhất là' : 'Giá trị xuất hiện nhiều nhất là'}
            show={show}
            items={[`${most.join(' và ')}, ${relative ? `tần số tương đối ${pct((max / n) * 100)}` : `tần số ${max}`}`]}
          />
        </>
      }
      rules={[
        { key: 'tan-so', term: 'Tần số', text: 'số lần xuất hiện của một giá trị trong mẫu số liệu' },
        { key: 'tuong-doi', term: 'Tần số tương đối', text: '$f = \\frac{m}{n} \\times 100\\%$ với $m$ là tần số, $n$ là số các số liệu' },
        { term: 'Tổng', text: 'tổng các tần số bằng $n$, tổng các tần số tương đối bằng $100\\%$' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
