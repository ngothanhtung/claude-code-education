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
import { drawGroups } from './sketch';

export interface Params {
  form: 'tan-so' | 'tuong-doi';
  ctx: number;
  m: number[];
}

const CONTEXTS = [
  { text: 'chiều cao (cm) của các học sinh trong một lớp', unit: 'học sinh', x: 'Chiều cao (cm)', from: 150, h: 5 },
  { text: 'thời gian (phút) đi từ nhà đến trường của các học sinh', unit: 'học sinh', x: 'Thời gian (phút)', from: 0, h: 10 },
  { text: 'khối lượng (g) của các quả cam thu hoạch từ một cây', unit: 'quả', x: 'Khối lượng (g)', from: 150, h: 20 },
] as const;

const FORMS = [
  { value: 'tan-so', label: 'Tần số ghép nhóm' },
  { value: 'tuong-doi', label: 'Tần số tương đối ghép nhóm' },
] as const;
const LABELS = playLabels('Xếp vào nhóm', 'Xếp tiếp', 'Xếp lại');

export default function GhepNhomLesson() {
  const ex = useExercises(EXERCISES);
  const { form, ctx, m } = ex.params;
  const relative = form === 'tuong-doi';
  const sim = useSimulation({ total: 2, defaultDuration: 8, resetOn: ex.params });
  const show = sim.revealed;

  const c = CONTEXTS[ctx];
  const n = total(m);
  const f = m.map((x) => (x / n) * 100);
  const group = (i: number) => `[${c.from + i * c.h};\\, ${c.from + (i + 1) * c.h})`;
  const plain = (i: number) => `[${c.from + i * c.h}; ${c.from + (i + 1) * c.h})`;
  const max = Math.max(...m);
  const top = m.flatMap((x, i) => (x === max ? [i] : []));
  const pct = (x: number) => `${isExact(x, 1) ? '' : '≈ '}${fmt(x, 1)}%`;

  return (
    <LessonLayout
      slug="tan-so-ghep-nhom"
      sim={sim}
      exercises={ex}
      problem={
        <p>
          Người ta đo {c.text}, được <Num tone="t">{n} số liệu</Num>, rồi chia thành 5 nhóm, mỗi nhóm có độ dài <Num tone="b">{c.h}</Num>, bắt đầu từ {c.from}. Lập{' '}
          {relative ? 'bảng tần số tương đối ghép nhóm' : 'bảng tần số ghép nhóm'} và cho biết nhóm nào có nhiều số liệu nhất.
        </p>
      }
      draw={(p: p5) => drawGroups(p, {
        relative, from: c.from, h: c.h, m, data: shuffled(m), xName: c.x, labels: relative ? f.map(pct) : m.map(String), t: sim.t, done: sim.done,
      })}
      canvasLabel="Các số liệu rơi vào từng nhóm rồi thành biểu đồ cột, các cột kề nhau."
      readout={[
        { label: 'Số các số liệu n', value: String(n), tone: 'time' },
        { label: 'Nhóm nhiều số liệu nhất', value: show ? top.map(plain).join('; ') : '?', tone: 'a' },
        { label: relative ? 'Tần số tương đối lớn nhất' : 'Tần số lớn nhất', value: show ? (relative ? pct((max / n) * 100) : String(max)) : '?', tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (v) => ex.setForm({ form: v }) })}
      fields={m.map((x, i) => (
        <RangeField
          key={i} id={`m${i}`} label={`Nhóm ${plain(i)}`} tone="b" min={1} max={20} step={1} value={x} display={`${x} ${c.unit}`}
          onChange={(v) => ex.edit({ m: setAt(m, i, v) })}
        />
      ))}
      solution={
        <>
          <Step>{`Nhóm $${group(0)}$ gồm các số liệu từ ${c.from} đến dưới ${c.from + c.h}; các nhóm sau tương tự.`}</Step>
          <Step>Đếm số liệu trong từng nhóm, ta được:</Step>
          {!relative && m.map((x, i) => <Calc key={i} tex={`${group(i)}:\\quad m_${i + 1} = ${B(show, String(x))}`} />)}
          {relative && m.map((x, i) => (
            <Calc key={i} tex={`${group(i)}:\\quad f_${i + 1} = \\frac{${B(show, String(x))}}{${n}} \\times 100\\% ${eq(isExact(f[i], 1))} ${B(show, `${N(f[i], 1)}\\%`)}`} />
          ))}
          <Answer
            lead="Nhóm có nhiều số liệu nhất là"
            show={show}
            items={top.map((i) => `$${group(i)}$, ${relative ? `chiếm ${pct(f[i])}` : `gồm ${m[i]} số liệu`}`)}
          />
        </>
      }
      rules={[
        { term: 'Nhóm [a; b)', text: 'gồm các giá trị $x$ thỏa mãn $a \\le x < b$; số $b$ thuộc nhóm tiếp theo' },
        { key: 'tan-so', term: 'Tần số của nhóm', text: 'số các số liệu thuộc nhóm đó' },
        { key: 'tuong-doi', term: 'Tần số tương đối của nhóm', text: '$f = \\frac{m}{n} \\times 100\\%$' },
        { term: 'Biểu đồ dạng đoạn thẳng', text: 'dùng giá trị ở giữa mỗi nhóm làm đại diện cho nhóm' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
