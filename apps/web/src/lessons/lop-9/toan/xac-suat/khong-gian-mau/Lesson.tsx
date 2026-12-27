'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawSample } from './sketch';

export interface Params {
  form: 'xu' | 'hai-hop' | 'lan-luot';
  m: number;
  n: number;
}

const FORMS = [
  { value: 'xu', label: 'Đồng xu và xúc xắc' },
  { value: 'hai-hop', label: 'Rút thẻ từ hai hộp' },
  { value: 'lan-luot', label: 'Rút lần lượt hai thẻ' },
] as const;
const LABELS = playLabels('Liệt kê', 'Liệt kê tiếp', 'Liệt kê lại');
const LETTERS = ['A', 'B', 'C', 'D'];

const fix = (q: Params): Params => ({ ...q, n: Math.min(6, Math.max(q.form === 'lan-luot' ? 3 : 2, q.n)) });

export default function KhongGianMauLesson() {
  const ex = useExercises(EXERCISES, fix);
  const { form, m } = ex.params;
  const n = form === 'xu' ? 6 : ex.params.n;
  const sim = useSimulation({ total: 1, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;

  const numbers = Array.from({ length: n }, (_, i) => String(i + 1));
  const rows = form === 'xu' ? ['S', 'N'] : form === 'hai-hop' ? LETTERS.slice(0, m) : numbers;
  const again = form === 'lan-luot';
  const all = rows.flatMap((r, i) => numbers.flatMap((c, j) => (again && i === j ? [] : [`(${r}; ${c})`])));
  const count = all.length;
  const list = all.length <= 14 ? all.join(', ') : `${all.slice(0, 8).join(', ')}, …, ${all.slice(-2).join(', ')}`;
  const names = form === 'xu' ? ['mặt của đồng xu', 'số chấm trên xúc xắc'] : form === 'hai-hop' ? ['thẻ rút từ hộp I', 'thẻ rút từ hộp II'] : ['thẻ rút lần thứ nhất', 'thẻ rút lần thứ hai'];
  const product = again ? `${n} \\times ${n - 1}` : `${rows.length} \\times ${n}`;

  return (
    <LessonLayout
      slug="khong-gian-mau"
      sim={sim}
      exercises={ex}
      problem={
        form === 'xu' ? (
          <p>
            Gieo đồng thời một đồng xu và một con xúc xắc. Mô tả không gian mẫu của phép thử (S: mặt sấp, N: mặt ngửa) và cho biết không gian mẫu có bao nhiêu phần
            tử.
          </p>
        ) : form === 'hai-hop' ? (
          <p>
            Hộp I có <Num tone="a">{m} thẻ</Num> ghi các chữ {rows.join(', ')}; hộp II có <Num tone="b">{n} thẻ</Num> ghi các số từ 1 đến {n}. Rút ngẫu nhiên từ mỗi
            hộp một thẻ. Mô tả không gian mẫu của phép thử và cho biết không gian mẫu có bao nhiêu phần tử.
          </p>
        ) : (
          <p>
            Một hộp có <Num tone="b">{n} thẻ</Num> cùng loại đánh số từ 1 đến {n}. Rút ngẫu nhiên lần lượt hai thẻ, thẻ rút ra lần đầu không trả lại hộp. Mô tả không
            gian mẫu của phép thử và cho biết không gian mẫu có bao nhiêu phần tử.
          </p>
        )
      }
      draw={(p: p5) => drawSample(p, {
        rows, cols: numbers, excluded: (r, c) => again && r === c, rowName: names[0], colName: `Hàng đầu: ${names[1]}`,
        total: `n(Ω) = ${product.replace(' \\times ', ' × ')} = ${count}`, t: sim.t, done: sim.done,
      })}
      canvasLabel="Bảng liệt kê các kết quả có thể của phép thử, mỗi ô là một kết quả."
      readout={[
        { label: names[0][0].toUpperCase() + names[0].slice(1), value: `${rows.length} khả năng`, tone: 'a' },
        { label: names[1][0].toUpperCase() + names[1].slice(1), value: `${again ? n - 1 : n} khả năng`, tone: 'b' },
        { label: 'Số phần tử của Ω', value: show ? String(count) : '?', tone: 'time' },
      ]}
      forms={formChoice({ legend: 'Phép thử', options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={
        <>
          {form === 'xu' && <p className="field-hint">Phép thử này không có số liệu để đổi. Chọn phép thử khác ở thanh bên.</p>}
          {form === 'hai-hop' && <ParamField ex={ex} k="m" label="Số thẻ chữ ở hộp I" tone="a" min={2} max={4} unit="thẻ" />}
          {form !== 'xu' && <ParamField ex={ex} k="n" label={again ? 'Số thẻ trong hộp' : 'Số thẻ số ở hộp II'} tone="b" min={again ? 3 : 2} max={6} unit="thẻ" />}
        </>
      }
      solution={
        <>
          <Step>{`Viết mỗi kết quả thành một cặp (a; b), trong đó a là ${names[0]}, b là ${names[1]}.`}</Step>
          {again && <Step>Thẻ rút ra lần đầu không trả lại nên hai số trong mỗi cặp khác nhau.</Step>}
          <Step>{`Không gian mẫu là Ω = {${show ? list : '?'}}.`}</Step>
          <Step>{again ? `Bảng có ${n} hàng, mỗi hàng có ${n - 1} kết quả nên:` : `Bảng có ${rows.length} hàng, mỗi hàng có ${n} kết quả nên:`}</Step>
          <Calc tex={`n(\\Omega) = ${product} = ${B(show, String(count))}`} />
          <Answer lead="Không gian mẫu có" show={show} items={[`${count} phần tử`]} />
        </>
      }
      rules={[
        { term: 'Phép thử ngẫu nhiên', text: 'không đoán trước được kết quả, nhưng biết được tất cả các kết quả có thể xảy ra' },
        { key: 'mau', term: 'Không gian mẫu', text: 'tập hợp tất cả các kết quả có thể của phép thử, kí hiệu $\\Omega$' },
        { term: 'Cách mô tả', text: 'liệt kê bằng bảng hoặc sơ đồ hình cây để không sót, không lặp' },
      ]}
      activeRule="mau"
      playLabels={LABELS}
    />
  );
}
