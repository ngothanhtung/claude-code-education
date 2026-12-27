import type { ReactElement, ReactNode } from 'react';

/** Hình thu nhỏ của các bài Toán 5 viết theo SGK Kết nối tri thức; ghép vào LESSON_THUMBS */

const INK = '#3B2A8C';
const TEXT = '#1D2540';
const RED = '#E0443F';
const RED_SOFT = '#F4A9A6';
const TEAL = '#0C9A88';
const TEAL_SOFT = '#9FD9CF';
const LINE = '#B9C4DA';

export function Thumb({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg className="thumb" viewBox="0 0 240 120" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

export function T({ x, y, size = 16, fill = TEXT, anchor = 'middle', children }: { x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) {
  return (
    <text x={x} y={y} fontFamily="Be Vietnam Pro, sans-serif" fontSize={size} fontWeight="700" fill={fill} textAnchor={anchor}>
      {children}
    </text>
  );
}

export function Frac({ x, y, a, b, fill = TEXT, size = 17 }: { x: number; y: number; a: ReactNode; b: ReactNode; fill?: string; size?: number }) {
  return (
    <>
      <T x={x} y={y - 5} size={size} fill={fill}>{a}</T>
      <line x1={x - size * 0.75} x2={x + size * 0.75} y1={y} y2={y} stroke={fill} strokeWidth="2" />
      <T x={x} y={y + size} size={size} fill={fill}>{b}</T>
    </>
  );
}

function Cells({ x, y, w, h, cols, rows, on, fill = RED_SOFT, stroke = RED }: { x: number; y: number; w: number; h: number; cols: number; rows: number; on: number; fill?: string; stroke?: string }) {
  const cw = w / cols;
  const ch = h / rows;
  return (
    <>
      {Array.from({ length: cols * rows }, (_, i) => (
        <rect key={i} x={x + Math.floor(i / rows) * cw} y={y + (i % rows) * ch} width={cw} height={ch} fill={i < on ? fill : '#fff'} stroke={stroke} strokeWidth={cols * rows > 40 ? 0.5 : 1.2} />
      ))}
    </>
  );
}

const arc = (cx: number, cy: number, r: number, from: number, to: number) => {
  const p = (k: number) => {
    const a = (k * 2 - 0.5) * Math.PI;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  };
  return `M${cx} ${cy} L${p(from)} A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${p(to)} Z`;
};

const TICKS = Array.from({ length: 11 }, (_, i) => i);

export const THUMBS_TOAN_5 = {
  'phan-so-thap-phan': (
    <Thumb label="Hình chia 5 phần tô 3 phần, bằng hình chia 10 phần tô 6 phần">
      <Cells x={24} y={30} w={80} h={60} cols={5} rows={1} on={3} />
      <T x={120} y={66}>=</T>
      <Cells x={136} y={30} w={80} h={60} cols={5} rows={2} on={6} />
      <T x={64} y={110} size={13}>3/5</T>
      <T x={176} y={110} size={13}>6/10</T>
    </Thumb>
  ),
  'cong-tru-phan-so': (
    <Thumb label="Một phần hai cộng một phần ba">
      <Cells x={22} y={34} w={66} h={52} cols={2} rows={3} on={3} />
      <T x={104} y={66} size={20}>+</T>
      <Cells x={120} y={34} w={66} h={52} cols={3} rows={2} on={2} fill={TEAL_SOFT} stroke={TEAL} />
      <T x={210} y={66} size={20}>= ?</T>
    </Thumb>
  ),
  'hon-so': (
    <Thumb label="Hai hình tròn tô kín và ba phần tư hình tròn">
      {[42, 100].map((x) => <circle key={x} cx={x} cy="54" r="25" fill={RED_SOFT} stroke={RED} strokeWidth="2" />)}
      <circle cx="158" cy="54" r="25" fill="#fff" stroke={TEAL} strokeWidth="2" />
      <path d={arc(158, 54, 25, 0, 0.75)} fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.5" />
      <T x={200} y={63} size={24} fill={RED}>2</T>
      <Frac x={219} y={55} a={3} b={4} fill={TEAL} size={14} />
    </Thumb>
  ),
  'khai-niem-so-thap-phan': (
    <Thumb label="Lưới 100 ô tô 35 ô, viết là 0,35">
      <Cells x={26} y={18} w={84} h={84} cols={10} rows={10} on={35} />
      <T x={166} y={70} size={34} fill={INK}>0,35</T>
    </Thumb>
  ),
  'so-sanh-so-thap-phan': (
    <Thumb label="So sánh 3,27 và 3,4 thẳng cột">
      <rect x="112" y="16" width="26" height="88" rx="6" fill="#FFE99A" />
      <g>
        <T x={78} y={52} size={30} fill={RED}>3</T><T x={100} y={52} size={30}>,</T><T x={125} y={52} size={30} fill={RED}>2</T><T x={156} y={52} size={30} fill={RED}>7</T>
        <T x={78} y={94} size={30} fill={TEAL}>3</T><T x={100} y={94} size={30}>,</T><T x={125} y={94} size={30} fill={TEAL}>4</T>
      </g>
      <T x={204} y={72} size={30} fill={INK}>?</T>
    </Thumb>
  ),
  'lam-tron-so-thap-phan': (
    <Thumb label="Số 8,3 trên tia số từ 8 đến 9">
      <line x1="24" y1="70" x2="220" y2="70" stroke={TEXT} strokeWidth="2" />
      {TICKS.map((i) => <line key={i} x1={34 + i * 17} x2={34 + i * 17} y1={i % 10 ? 65 : 60} y2={i % 10 ? 75 : 80} stroke={TEXT} strokeWidth={i % 10 ? 1.2 : 2} />)}
      <T x={34} y={100}>8</T>
      <T x={204} y={100}>9</T>
      <circle cx="85" cy="70" r="6" fill={RED} />
      <T x={85} y={34} fill={RED}>8,3</T>
      <path d="M78 50 H44 m7 -5 l-7 5 l7 5" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </Thumb>
  ),
  'cong-tru-so-thap-phan': (
    <Thumb label="Đặt tính cộng 3,75 và 2,48">
      <T x={150} y={40} size={26} fill={RED} anchor="end">3,75</T>
      <T x={150} y={72} size={26} fill={TEAL} anchor="end">2,48</T>
      <T x={78} y={58} size={24}>+</T>
      <line x1="72" x2="156" y1="82" y2="82" stroke={TEXT} strokeWidth="2.5" />
      <T x={150} y={110} size={26} fill={INK} anchor="end">6,23</T>
    </Thumb>
  ),
  'nhan-so-thap-phan': (
    <Thumb label="Hình chữ nhật 3,2 m nhân 1,4 m chia ô vuông">
      <Cells x={42} y={24} w={160} h={70} cols={16} rows={7} on={112} />
      <T x={122} y={112} size={13} fill={RED}>3,2 m</T>
      <T x={20} y={64} size={13} fill={TEAL}>1,4</T>
    </Thumb>
  ),
  'chia-so-thap-phan': (
    <Thumb label="Đặt tính 8,4 chia 4">
      <T x={104} y={50} size={28} fill={RED} anchor="end">8,4</T>
      <path d="M118 22 V98 M118 62 H186" stroke={TEXT} strokeWidth="2.5" fill="none" />
      <T x={132} y={50} size={28} fill={TEAL} anchor="start">4</T>
      <T x={132} y={92} size={28} fill={INK} anchor="start">2,1</T>
    </Thumb>
  ),
  'nhan-chia-10-100-1000': (
    <Thumb label="Dấu phẩy của số 3,47 chuyển sang phải một chữ số">
      {['3', '4', '7'].map((d, i) => (
        <g key={d}>
          <rect x={60 + i * 42} y="26" width="38" height="44" rx="6" fill="#fff" stroke={LINE} strokeWidth="1.5" />
          <T x={79 + i * 42} y={59} size={28}>{d}</T>
        </g>
      ))}
      <path d="M100 76 q20 26 40 2" fill="none" stroke={RED} strokeWidth="2.6" />
      <path d="M141 72 l-1 12 l-9 -6 z" fill={RED} />
      <T x={120} y={112} size={13} fill={RED}>× 10</T>
    </Thumb>
  ),
  'ti-so-phan-tram': (
    <Thumb label="Lưới 100 ô tô 45 ô là 45 phần trăm">
      <Cells x={26} y={18} w={84} h={84} cols={10} rows={10} on={45} fill={TEAL_SOFT} stroke={TEAL} />
      <T x={168} y={72} size={34} fill={TEAL}>45%</T>
    </Thumb>
  ),
  'ti-le-ban-do': (
    <Thumb label="Đoạn AB trên bản đồ tỉ lệ 1 : 1 000">
      <rect x="22" y="16" width="196" height="88" rx="8" fill="#FBF5E2" stroke="#CBB98A" strokeWidth="2" />
      <line x1="50" x2="190" y1="50" y2="50" stroke={RED} strokeWidth="3" />
      <circle cx="50" cy="50" r="5" fill={INK} /><circle cx="190" cy="50" r="5" fill={INK} />
      <T x={50} y={38} size={13}>A</T><T x={190} y={38} size={13}>B</T>
      <rect x="46" y="60" width="148" height="12" fill="#FFE99A" />
      {TICKS.slice(0, 8).map((i) => <line key={i} x1={50 + i * 20} x2={50 + i * 20} y1="60" y2="67" stroke={TEXT} />)}
      <T x={120} y={95} size={13} fill="#8A4B00">Tỉ lệ 1 : 1 000</T>
    </Thumb>
  ),
  'tim-hai-so-tong-hieu-ti': (
    <Thumb label="Sơ đồ đoạn thẳng hai phần và ba phần">
      {[0, 1].map((i) => <rect key={i} x={36 + i * 42} y="28" width="42" height="18" fill={RED_SOFT} stroke={RED} strokeWidth="1.6" />)}
      {[0, 1, 2].map((i) => <rect key={i} x={36 + i * 42} y="72" width="42" height="18" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="1.6" />)}
      <path d="M172 28 q8 0 8 8 v16 q0 7 7 7 q-7 0 -7 7 v16 q0 8 -8 8" fill="none" stroke={INK} strokeWidth="2" />
      <T x={206} y={64} fill={INK}>45</T>
    </Thumb>
  ),
  'gia-tri-phan-tram': (
    <Thumb label="Băng giấy 100 phần trăm tô 30 phần trăm">
      <Cells x={20} y={46} w={200} h={28} cols={10} rows={1} on={3} />
      <T x={120} y={32} size={14} fill={INK}>100% là 300</T>
      <T x={50} y={96} size={14} fill={RED}>30% là ?</T>
    </Thumb>
  ),
  'don-vi-do-the-tich': (
    <Thumb label="Hình bậc thang xếp từ các hình lập phương">
      {[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]].map(([i, k]) => {
        const x = 72 + i * 26;
        const y = 82 - k * 26;
        return (
          <g key={`${i}${k}`} stroke="#08776A" strokeWidth="1.2" strokeLinejoin="round">
            <rect x={x} y={y} width="26" height="26" fill={TEAL_SOFT} />
            <path d={`M${x} ${y} l11 -7 h26 l-11 7 z`} fill="#CDEFEA" />
            <path d={`M${x + 26} ${y} l11 -7 v26 l-11 7 z`} fill="#7CC4B8" />
          </g>
        );
      })}
      <T x={190} y={74} fill={INK} size={15}>1 cm³</T>
    </Thumb>
  ),
  'dien-tich-xung-quanh-toan-phan': (
    <Thumb label="Hình khai triển của hình hộp chữ nhật">
      {[[30, 34], [64, 52], [116, 34], [150, 52]].map(([x, w]) => <rect key={x} x={x} y="42" width={w} height="38" fill="#CFC6F2" stroke={INK} strokeWidth="1.8" />)}
      <rect x="64" y="8" width="52" height="34" fill={RED_SOFT} stroke={RED} strokeWidth="1.8" />
      <rect x="64" y="80" width="52" height="34" fill={RED_SOFT} stroke={RED} strokeWidth="1.8" />
    </Thumb>
  ),
  'so-do-thoi-gian': (
    <Thumb label="Cộng 2 giờ 35 phút và 1 giờ 45 phút">
      <T x={186} y={38} size={17} fill={RED} anchor="end">2 giờ 35 phút</T>
      <T x={186} y={66} size={17} fill={TEAL} anchor="end">1 giờ 45 phút</T>
      <T x={48} y={54} size={20}>+</T>
      <line x1="42" x2="194" y1="76" y2="76" stroke={TEXT} strokeWidth="2.2" />
      <T x={186} y={102} size={17} fill={INK} anchor="end">? giờ ? phút</T>
    </Thumb>
  ),
  'bieu-do-hinh-quat-tron': (
    <Thumb label="Biểu đồ hình quạt tròn bốn phần">
      <path d={arc(86, 60, 46, 0, 0.4)} fill={RED_SOFT} stroke="#fff" strokeWidth="2" />
      <path d={arc(86, 60, 46, 0.4, 0.65)} fill={TEAL_SOFT} stroke="#fff" strokeWidth="2" />
      <path d={arc(86, 60, 46, 0.65, 0.85)} fill="#CFC6F2" stroke="#fff" strokeWidth="2" />
      <path d={arc(86, 60, 46, 0.85, 1)} fill="#F9D9A8" stroke="#fff" strokeWidth="2" />
      {[RED_SOFT, TEAL_SOFT, '#CFC6F2', '#F9D9A8'].map((c, i) => <rect key={c} x="156" y={24 + i * 20} width="12" height="12" rx="3" fill={c} />)}
      {['40%', '25%', '20%', '15%'].map((v, i) => <T key={v} x={176} y={35 + i * 20} size={13} anchor="start">{v}</T>)}
    </Thumb>
  ),
  'ti-so-lan-lap-lai': (
    <Thumb label="Đồng xu và các vạch kiểm đếm">
      <circle cx="58" cy="60" r="30" fill="#F9D9A8" stroke="#E8A23A" strokeWidth="3" />
      <T x={58} y={69} size={26} fill="#8A4B00">S</T>
      <g stroke={INK} strokeWidth="3" strokeLinecap="round">
        {[0, 1, 2, 3].map((i) => <line key={i} x1={118 + i * 9} x2={118 + i * 9} y1="44" y2="74" />)}
        <line x1="112" x2="152" y1="72" y2="46" />
        {[0, 1, 2].map((i) => <line key={i} x1={170 + i * 9} x2={170 + i * 9} y1="44" y2="74" />)}
      </g>
    </Thumb>
  ),
} satisfies Record<string, ReactElement>;
