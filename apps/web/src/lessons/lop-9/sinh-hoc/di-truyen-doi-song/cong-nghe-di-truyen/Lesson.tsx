'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { rand } from '@/lib/draw/fx';
import { fmt, fmtG, isExact } from '@/lib/format';
import { B, N as F, eq } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawGel, drawTransfer } from './sketch';

export interface Params {
  form: 'chuyen-gene' | 'dau-van';
  /** số vi khuẩn ban đầu, số giờ nuôi */
  n0: number;
  h: number;
  /** bộ mẫu DNA và số băng của mẫu hiện trường */
  mau: number;
  bang: number;
}

const FORMS = [
  { value: 'chuyen-gene', label: 'Vi khuẩn sản xuất insulin' },
  { value: 'dau-van', label: 'So sánh DNA trong pháp y' },
] as const;
const RULES = [
  { key: 'cn', term: 'Công nghệ di truyền', text: 'quy trình tạo ra tế bào, sinh vật có gene bị biến đổi hoặc có thêm gene mới' },
  { term: 'Các bước chuyển gene', text: 'tạo DNA tái tổ hợp, đưa vào tế bào nhận, chọn lọc và nhân lên' },
  { term: 'Ứng dụng', text: 'giống cây trồng biến đổi gene, sản xuất insulin và vaccine, xử lí ô nhiễm, xét nghiệm DNA' },
  { key: 'pt', term: 'Xét nghiệm DNA', text: 'trình tự DNA của mỗi người là riêng biệt (trừ sinh đôi cùng trứng) nên dùng để nhận dạng cá thể, xác định huyết thống' },
  { term: 'Đạo đức sinh học', text: 'cần tuân theo quy định, tránh gây hại cho con người và môi trường' },
];

/** `n` số khác nhau trong 0..19, ổn định theo hạt giống */
const pick = (n: number, seed: number, from = Array.from({ length: 20 }, (_, i) => i)) =>
  [...from].sort((a, b) => rand(a + 1, seed) - rand(b + 1, seed)).slice(0, n);

/** Bộ mẫu: hiện trường và ba nghi phạm, chỉ một người trùng tất cả các băng */
function lanesOf(mau: number, n: number) {
  const scene = pick(n, mau);
  const others = Array.from({ length: 20 }, (_, i) => i).filter((b) => !scene.includes(b));
  const match = 1 + Math.floor(rand(mau, 77) * 3);
  const names = ['Hiện trường', 'Người 1', 'Người 2', 'Người 3'];
  return {
    match,
    lanes: names.map((name, i) => {
      if (i === 0 || i === match) return { name, bands: scene, shared: n };
      const shared = 1 + Math.floor(rand(mau * 3 + i, 41) * (n / 2));
      return { name, bands: [...pick(shared, mau * 10 + i, scene), ...pick(n - shared, mau * 20 + i, others)], shared };
    }),
  };
}

export default function CongNgheDiTruyenLesson() {
  const ex = useExercises(EXERCISES);
  const q = ex.params;
  const gel = q.form === 'dau-van';
  const sim = useSimulation({ total: gel ? 2 : 4, defaultDuration: gel ? 7 : 12, resetOn: ex.params });
  const show = sim.revealed;
  const common = {
    slug: 'cong-nghe-di-truyen' as const, sim, exercises: ex, rules: RULES,
    forms: formChoice({ options: FORMS, value: q.form, onChange: (form) => ex.setForm({ form }) }),
  };

  if (gel) {
    const { lanes, match } = lanesOf(q.mau, q.bang);
    return (
      <LessonLayout
        {...common}
        problem={
          <p>
            Ở một hiện trường, cơ quan điều tra thu được mẫu DNA. Mẫu này và mẫu của ba người được phân tích, mỗi mẫu cho <Num tone="t">{q.bang} băng</Num> (mỗi băng là một nhóm đoạn DNA có cùng độ
            dài). So sánh các băng để biết mẫu ở hiện trường là của người nào.
          </p>
        }
        draw={(p: p5) => drawGel(p, { lanes, match, t: sim.t, started: sim.started, done: sim.done, result: `Mẫu ở hiện trường là của người ${match}` })}
        canvasLabel="Bản gel điện di có bốn cột băng DNA: hiện trường và ba người."
        readout={lanes.slice(1).map((l, i) => ({ label: `${l.name} trùng`, value: show ? `${l.shared}/${q.bang} băng` : '?', tone: (['a', 'b', 'time'] as const)[i] }))}
        fields={
          <>
            <ParamField ex={ex} k="mau" label="Bộ mẫu số" tone="t" min={1} max={12} />
            <ParamField ex={ex} k="bang" label="Số băng của mỗi mẫu" tone="b" min={5} max={10} unit="băng" />
          </>
        }
        solution={
          <>
            <Step>Đếm số băng của mỗi người trùng vị trí với băng của mẫu hiện trường:</Step>
            {lanes.slice(1).map((l) => {
              const pct = (100 * l.shared) / q.bang;
              return <Step key={l.name}>{`${l.name}: $${B(show, String(l.shared))} \\chia ${q.bang} \\times 100\\% ${eq(isExact(pct, 0))} ${B(show, F(pct, 0))}\\%$`}</Step>;
            })}
            <Step>Hai mẫu của cùng một người phải trùng nhau ở tất cả các băng.</Step>
            <Step>{`Chỉ có người ${show ? match : '?'} trùng cả ${q.bang} băng với mẫu hiện trường.`}</Step>
            <Answer lead="Vậy mẫu DNA ở hiện trường là của" show={show} items={[`người ${match}`]} />
          </>
        }
        activeRule="pt"
        playLabels={playLabels('Chạy điện di', 'Chạy tiếp', 'Chạy lại')}
      />
    );
  }

  const k = q.h * 3;
  const total = q.n0 * 2 ** k;
  return (
    <LessonLayout
      {...common}
      problem={
        <p>
          Gene quy định insulin của người được chuyển vào vi khuẩn <em>E. coli</em>. Nuôi <Num tone="b">{q.n0} vi khuẩn</Num> đã nhận gene trong điều kiện thích hợp, cứ 20 phút mỗi vi khuẩn phân đôi một
          lần. Sau <Num tone="t">{q.h} giờ</Num> có bao nhiêu vi khuẩn mang gene insulin? Giả sử mọi vi khuẩn đều sống và đều giữ gene được chuyển.
        </p>
      }
      draw={(p: p5) => drawTransfer(p, { t: sim.t, started: sim.started, done: sim.done, result: `${q.n0} × 2^${k} = ${fmtG(total)} vi khuẩn`.replace(/\^(\d+)/, (_, d: string) => [...d].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')) })}
      canvasLabel="Gene insulin được cắt, nối vào plasmid, đưa vào vi khuẩn rồi vi khuẩn nhân lên."
      readout={[
        { label: 'Số vi khuẩn ban đầu', value: String(q.n0), tone: 'b' },
        { label: 'Số lần phân đôi', value: show ? `${k} lần` : '?', tone: 'time' },
        { label: 'Số vi khuẩn', value: show ? fmtG(total) : '?', sub: `sau ${fmt(q.h)} giờ`, tone: 'a' },
      ]}
      fields={
        <>
          <ParamField ex={ex} k="n0" label="Số vi khuẩn ban đầu" tone="b" min={1} max={20} unit="vi khuẩn" />
          <ParamField ex={ex} k="h" label="Thời gian nuôi" tone="t" min={1} max={8} unit="giờ" />
        </>
      }
      solution={
        <>
          <Step>{`Đổi: ${q.h} giờ = ${q.h * 60} phút.`}</Step>
          <Step>Số lần mỗi vi khuẩn phân đôi là:</Step>
          <Calc tex={`${q.h * 60} \\chia 20 = ${B(show, String(k))}\\;(\\text{lần})`} />
          <Step>Sau mỗi lần phân đôi, số vi khuẩn tăng gấp đôi và vi khuẩn con đều mang gene insulin.</Step>
          <Calc tex={`${q.n0} \\times 2^{${B(show, String(k))}} = ${B(show, F(total))}\\;(\\text{vi khuẩn})`} />
          <Answer show={show} items={[`${fmtG(total)} vi khuẩn mang gene insulin`]} />
        </>
      }
      activeRule="cn"
      playLabels={playLabels('Chuyển gene')}
    />
  );
}
