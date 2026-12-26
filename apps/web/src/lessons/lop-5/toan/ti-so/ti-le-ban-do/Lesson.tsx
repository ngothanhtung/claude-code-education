'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { Num, RangeField, Segmented, formChoice, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { N5, f5 } from '@/lib/num5';
import { B, T, U } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawMap } from './sketch';

type Form = 'that' | 'bando';

export interface Params {
  form: Form;
  d: number;
  scale: number;
}

const FORMS = [
  { value: 'that', label: 'Tìm độ dài thật' },
  { value: 'bando', label: 'Tìm độ dài trên bản đồ' },
] as const;
const SCALES = [500, 1000, 10000, 100000, 500000].map((s) => ({ value: s, label: `1 : ${f5(s)}` }));
const LABELS = playLabels('Đo trên bản đồ', 'Đo tiếp', 'Đo lại');

/** Số đo ngoài thực tế: từ 1 km trở lên viết bằng km, còn lại viết bằng m */
const inUnit = (cm: number) => (cm >= 100000 ? { v: cm / 100000, u: 'km' } : { v: cm / 100, u: 'm' });
const real = (cm: number) => `${f5(inUnit(cm).v)} ${inUnit(cm).u}`;

export default function TiLeBanDoLesson() {
  const ex = useExercises(EXERCISES);
  const { form, d, scale } = ex.params;
  const findReal = form === 'that';
  const cm = d * scale;
  const { v, u } = inUnit(cm);
  const realTex = `${N5(v)}\\,${T(u)}`;
  const sim = useSimulation({ total: d, defaultDuration: 6, resetOn: ex.params });
  const show = sim.revealed;

  return (
    <LessonLayout
      slug="ti-le-ban-do"
      sim={sim}
      exercises={ex}
      problem={
        findReal ? (
          <p>
            Trên bản đồ tỉ lệ <Num tone="t">1 : {f5(scale)}</Num>, quãng đường từ A đến B đo được <Num tone="a">{f5(d)} cm</Num>. Hỏi
            trên thực tế, quãng đường đó dài bao nhiêu {u === 'km' ? 'ki-lô-mét' : 'mét'}?
          </p>
        ) : (
          <p>
            Quãng đường từ A đến B dài <Num tone="b">{real(cm)}</Num>. Hỏi trên bản đồ tỉ lệ <Num tone="t">1 : {f5(scale)}</Num>, quãng
            đường đó dài bao nhiêu xăng-ti-mét?
          </p>
        )
      }
      draw={(p: p5) => drawMap(p, { d, scale, real, findReal, t: sim.t, done: sim.done })}
      canvasLabel={`Bản đồ tỉ lệ 1 : ${f5(scale)} có đoạn AB, bên dưới là độ dài thật chia theo từng xăng-ti-mét trên bản đồ.`}
      readout={[
        { label: 'Tỉ lệ bản đồ', value: `1 : ${f5(scale)}`, tone: 'time' },
        { label: 'Trên bản đồ', value: findReal || show ? `${f5(d)} cm` : '? cm', tone: 'a' },
        { label: 'Ngoài thực tế', value: !findReal || show ? real(cm) : `? ${u}`, tone: 'b' },
      ]}
      forms={formChoice({ options: FORMS, value: form, onChange: (f) => ex.setForm({ form: f }) })}
      mode={<Segmented name="scale" legend="Tỉ lệ bản đồ" options={SCALES} value={scale} onChange={(s) => ex.edit({ scale: s })} />}
      fields={
        <RangeField id="sD" label={findReal ? 'Độ dài trên bản đồ' : 'Độ dài thật'} tone={findReal ? 'a' : 'b'} min={1} max={11} step={0.5}
          value={d} display={findReal ? `${f5(d)} cm` : real(cm)} onChange={(x) => ex.edit({ d: x })} />
      }
      solution={
        findReal ? (
          <>
            <Step>Trên thực tế, quãng đường từ A đến B dài là:</Step>
            <Calc tex={`${N5(d)} \\times ${N5(scale)} = ${B(show, N5(cm))}${U('cm')}`} />
            {show && <Calc tex={`${N5(cm)}\\,\\text{cm} = ${realTex}`} />}
            <Answer show={show} items={[`$${realTex}$`]} />
          </>
        ) : (
          <>
            <Step>{`Đổi: $${realTex} = ${N5(cm)}\\,\\text{cm}$`}</Step>
            <Step>Trên bản đồ, quãng đường từ A đến B dài là:</Step>
            <Calc tex={`${N5(cm)} \\chiaTH ${N5(scale)} = ${B(show, N5(d))}${U('cm')}`} />
            <Answer show={show} items={[`$${N5(d)}\\,\\text{cm}$`]} />
          </>
        )
      }
      rules={[
        { term: `Tỉ lệ 1 : ${f5(scale)}`, text: `1 cm trên bản đồ ứng với ${f5(scale)} cm trên thực tế` },
        { key: 'that', term: 'Độ dài thật', text: 'độ dài trên bản đồ × số lần thu nhỏ' },
        { key: 'bando', term: 'Độ dài trên bản đồ', text: 'độ dài thật : số lần thu nhỏ' },
        { term: 'Đổi đơn vị', text: '1 m = 100 cm, 1 km = 100 000 cm' },
      ]}
      activeRule={form}
      playLabels={LABELS}
    />
  );
}
