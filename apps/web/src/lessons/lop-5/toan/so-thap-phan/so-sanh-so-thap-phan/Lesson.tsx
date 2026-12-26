'use client';

import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { DecimalField, Num, playLabels } from '@/components/Controls';
import { Answer, Calc, Step } from '@/components/Notebook';
import { useExercises } from '@/hooks/useExercises';
import { useSimulation } from '@/hooks/useSimulation';
import { S5, places, viDec } from '@/lib/num5';
import { B } from '@/lib/tex';
import { EXERCISES } from './exercises';
import { drawCompare, type CompareInfo } from './sketch';

export interface Params {
  a: string;
  b: string;
}

const NAMES = ['', 'hàng phần mười', 'hàng phần trăm', 'hàng phần nghìn', 'hàng phần chục nghìn'];
const LABELS = playLabels('So sánh từng hàng', 'So sánh tiếp', 'Xem lại');

function compare(a: string, b: string): CompareInfo {
  const [ai, af = ''] = a.split('.');
  const [bi, bf = ''] = b.split('.');
  const fracs = Math.max(af.length, bf.length);
  const ints = Math.max(ai.length, bi.length);
  const base = { ints, fracs };
  if (Number(ai) !== Number(bi)) return { ...base, at: 0, sign: Number(ai) > Number(bi) ? '>' : '<' };
  for (let i = 0; i < fracs; i++) {
    const x = af[i] ?? '0';
    const y = bf[i] ?? '0';
    if (x !== y) return { ...base, at: i + 1, sign: x > y ? '>' : '<' };
  }
  return { ...base, at: null, sign: '=' };
}

export default function SoSanhLesson() {
  const ex = useExercises(EXERCISES);
  const { a, b } = ex.params;
  const info = compare(a, b);
  const { at, sign, fracs } = info;
  const big = Number(a.split('.')[0]) > 9999 || Number(b.split('.')[0]) > 9999 || fracs > 4;
  const total = (at ?? fracs) + 2; // mỗi hàng một nhịp, thêm một nhịp xem tia số
  const sim = useSimulation({ total, enabled: !big, defaultDuration: 3 + total, resetOn: ex.params });
  const show = sim.revealed;
  const pad = (v: string) => `${v.includes('.') ? v : `${v}.`}${'0'.repeat(fracs - places(v))}`;
  const digit = (v: string, i: number) => v.split('.')[1]?.[i - 1] ?? '0';
  const texSign = sign === '=' ? '=' : sign;

  return (
    <LessonLayout
      slug="so-sanh-so-thap-phan"
      sim={sim}
      exercises={ex}
      notice={big ? 'Hãy chọn số có tối đa 4 chữ số ở phần nguyên và 4 chữ số ở phần thập phân.' : null}
      problem={
        <p>
          Hai bạn đo độ dài của hai sợi dây. Sợi thứ nhất dài <Num tone="a">{viDec(a)} m</Num>, sợi thứ hai dài{' '}
          <Num tone="b">{viDec(b)} m</Num>. Sợi dây nào dài hơn?
        </p>
      }
      draw={(p: p5) => drawCompare(p, { a, b, ...info, t: sim.t, total, done: sim.done })}
      canvasLabel={`So sánh ${viDec(a)} và ${viDec(b)} theo từng hàng rồi đánh dấu trên tia số.`}
      readout={[
        { label: 'Số thứ nhất', value: viDec(a), tone: 'a' },
        { label: 'Số thứ hai', value: viDec(b), tone: 'b' },
        { label: 'Kết quả', value: show ? `${viDec(a)} ${sign} ${viDec(b)}` : '?' },
      ]}
      fields={
        <>
          <DecimalField id="fA" label="Số thứ nhất" tone="a" value={a} onChange={(v) => ex.edit({ a: v })} hint="Dùng dấu phẩy cho số thập phân, ví dụ 3,27" maxDigits={6} />
          <DecimalField id="fB" label="Số thứ hai" tone="b" value={b} onChange={(v) => ex.edit({ b: v })} hint="Nhập số khác để đổi đề" maxDigits={6} />
        </>
      }
      solution={
        <>
          {at === 0 && (
            <Step>{`So sánh phần nguyên: $${a.split('.')[0]} ${B(show, texSign)} ${b.split('.')[0]}$ nên:`}</Step>
          )}
          {at !== null && at > 0 && (
            <>
              <Step>{`Hai số có phần nguyên bằng nhau (cùng là ${a.split('.')[0]})${at > 1 ? ', các hàng trước cũng bằng nhau' : ''}.`}</Step>
              <Step>{`Ở ${NAMES[at]}: $${digit(a, at)} ${B(show, texSign)} ${digit(b, at)}$ nên:`}</Step>
            </>
          )}
          {at === null && (
            <Step>{a === b ? 'Hai số giống hệt nhau nên:' : `Viết thêm chữ số 0 vào bên phải phần thập phân: $${S5(pad(places(a) < fracs ? a : b).replace(/\.$/, ''))}$ nên:`}</Step>
          )}
          <Calc tex={`${S5(a)} ${B(show, texSign)} ${S5(b)}`} />
          <Answer show={show} items={[sign === '=' ? 'Hai sợi dây dài bằng nhau' : `Sợi dây thứ ${sign === '>' ? 'nhất' : 'hai'} dài hơn`]} />
        </>
      }
      rules={[
        { term: 'Phần nguyên khác nhau', text: 'số có phần nguyên lớn hơn thì lớn hơn' },
        { term: 'Phần nguyên bằng nhau', text: 'so sánh lần lượt hàng phần mười, phần trăm, phần nghìn,… đến khi gặp hai chữ số khác nhau' },
        { term: 'Số thập phân bằng nhau', text: 'viết thêm hoặc bỏ chữ số 0 ở tận cùng bên phải phần thập phân thì số không đổi' },
      ]}
      playLabels={LABELS}
    />
  );
}
