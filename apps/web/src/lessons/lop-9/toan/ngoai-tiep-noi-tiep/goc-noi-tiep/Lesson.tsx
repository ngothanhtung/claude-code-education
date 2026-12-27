'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, ParamField, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { fmt } from '@/lib/format';
import { B, N } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawInscribed } from './sketch';

export interface Params {
  form: 'goc' | 'cung';
  /** góc ở tâm, góc nội tiếp (độ) */
  n: number;
  g: number;
}

const FORMS = [
  { value: 'goc', label: 'Tính góc nội tiếp' },
  { value: 'cung', label: 'Tính cung bị chắn' },
] as const;
const LABELS = playLabels('Di chuyển điểm M', 'Tiếp tục', 'Chạy lại');

export default function GocNoiTiepLesson() {
  const ex = useExercises(EXERCISES);
  const { form, n, g } = ex.params;
  const toAngle = form === 'goc';
  const sim = useSimulation({ total: 2, defaultDuration: 7, resetOn: ex.params });
  const show = sim.revealed;

  const arc = toAngle ? n : 2 * g;
  const inner = arc / 2;
  const half = arc === 180;

  return (
    <LessonLayout
      slug="goc-noi-tiep"
      sim={sim}
      exercises={ex}
      problem={
        toAngle ? (
          half ? (
            <p>
              Cho đường tròn (O) có đường kính AB và điểm M nằm trên đường tròn (M khác A, B). Góc ở tâm AOB bằng <Num tone="b">180°</Num>. Tính góc nội tiếp AMB.
            </p>
          ) : (
            <p>
              Trên đường tròn (O) lấy hai điểm A, B sao cho góc ở tâm AOB bằng <Num tone="b">{n}°</Num>. Điểm M nằm trên cung lớn AB. Tính góc nội tiếp AMB.
            </p>
          )
        ) : (
          <p>
            Cho góc nội tiếp AMB của đường tròn (O) bằng <Num tone="t">{g}°</Num>, chắn cung {half ? 'nửa đường tròn' : 'nhỏ'} AB. Tính số đo cung AB bị chắn và góc ở
            tâm AOB.
          </p>
        )
      }
      draw={(p: p5) => drawInscribed(p, {
        n: arc, center: toAngle || show ? `${arc}°` : '?', inscribed: !toAngle || show ? `${fmt(inner, 1)}°` : '?',
        result: toAngle ? `Góc AMB = ${arc}°/2 = ${fmt(inner, 1)}°` : `Cung AB = 2 × ${g}° = ${arc}°`, t: sim.t, done: sim.done,
      })}
      canvasLabel="Đường tròn tâm O, góc ở tâm AOB và góc nội tiếp AMB cùng chắn cung nhỏ AB."
      readout={[
        { label: 'Cung AB bị chắn', value: toAngle || show ? `${arc}°` : '?', tone: 'a' },
        { label: 'Góc ở tâm AOB', value: toAngle || show ? `${arc}°` : '?', tone: 'b' },
        { label: 'Góc nội tiếp AMB', value: !toAngle || show ? `${fmt(inner, 1)}°` : '?', tone: 'time' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      fields={toAngle
        ? <ParamField ex={ex} k="n" label="Góc ở tâm AOB" tone="b" min={30} max={180} unit="°" />
        : <ParamField ex={ex} k="g" label="Góc nội tiếp AMB" min={15} max={90} unit="°" />}
      solution={
        toAngle ? (
          <>
            <Step>{half ? 'Cung AB là nửa đường tròn, có số đo 180°.' : 'Góc ở tâm AOB chắn cung nhỏ AB nên cung này có cùng số đo với góc AOB:'}</Step>
            {!half && <Calc tex={`\\text{sđ}\\overset{\\frown}{AB} = \\widehat{AOB} = ${n}^\\circ`} />}
            <Step>Góc nội tiếp AMB chắn cung AB nên bằng nửa số đo của cung đó:</Step>
            <Calc tex={`\\widehat{AMB} = \\frac{1}{2} \\times ${n}^\\circ = ${B(show, `${N(inner, 1)}^\\circ`)}`} />
            <Answer show={show} items={[`$\\widehat{AMB} = ${N(inner, 1)}^\\circ$${half ? ' (góc nội tiếp chắn nửa đường tròn là góc vuông)' : ''}`]} />
          </>
        ) : (
          <>
            <Step>Số đo của góc nội tiếp bằng nửa số đo của cung bị chắn, nên cung bị chắn gấp đôi góc nội tiếp:</Step>
            <Calc tex={`\\text{sđ}\\overset{\\frown}{AB} = 2 \\times \\widehat{AMB} = 2 \\times ${g}^\\circ = ${B(show, `${arc}^\\circ`)}`} />
            <Step>Góc ở tâm AOB có cùng số đo với cung AB:</Step>
            <Calc tex={`\\widehat{AOB} = ${B(show, `${arc}^\\circ`)}`} />
            <Answer show={show} items={[`cung AB: ${arc}°`, `góc AOB: ${arc}°`]} />
          </>
        )
      }
      rules={[
        { key: 'goc', term: 'Góc nội tiếp', text: 'có đỉnh nằm trên đường tròn, hai cạnh chứa hai dây; số đo bằng nửa số đo của cung bị chắn' },
        { term: 'Cùng chắn một cung', text: 'các góc nội tiếp cùng chắn một cung thì bằng nhau' },
        { key: 'nua', term: 'Chắn nửa đường tròn', text: 'góc nội tiếp là góc vuông' },
      ]}
      activeRule={half ? 'nua' : 'goc'}
      playLabels={LABELS}
    />
  );
}
