import type { ReactElement, ReactNode } from 'react';
import { Frac, T, Thumb } from './thumbs-toan-5';

/** Hình thu nhỏ của các bài Toán 9 viết theo SGK Kết nối tri thức; ghép vào LESSON_THUMBS */

const INK = '#3B2A8C';
const TEXT = '#1D2540';
const RED = '#E0443F';
const RED_SOFT = '#F4A9A6';
const TEAL = '#0C9A88';
const TEAL_SOFT = '#9FD9CF';
const LINE = '#B9C4DA';
const AMBER = '#E8A23A';

const S = ({ d, c = TEXT, w = 2.5, fill = 'none', dash }: { d: string; c?: string; w?: number; fill?: string; dash?: string }) => (
  <path d={d} stroke={c} strokeWidth={w} fill={fill} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
);
const Dot = ({ x, y, c = INK }: { x: number; y: number; c?: string }) => <circle cx={x} cy={y} r="4.5" fill={c} />;
const Ring = ({ x, y, r, c = TEAL, w = 2.5 }: { x: number; y: number; r: number; c?: string; w?: number }) => <circle cx={x} cy={y} r={r} stroke={c} strokeWidth={w} fill="none" />;

/** Hai trục tọa độ có gốc tại (x, y) */
function Axes({ x = 120, y = 60, children }: { x?: number; y?: number; children: ReactNode }) {
  return (
    <>
      <S d={`M30 ${y} H210 M${x} 110 V8`} c={LINE} w={2} />
      {children}
    </>
  );
}
const rad = (g: number) => (g * Math.PI) / 180;
const on = (cx: number, cy: number, r: number, g: number) => `${(cx + r * Math.cos(rad(g))).toFixed(1)} ${(cy - r * Math.sin(rad(g))).toFixed(1)}`;

export const THUMBS_TOAN_9 = {
  'khai-niem-he-phuong-trinh': (
    <Thumb label="Điểm nằm trên đường thẳng biểu diễn nghiệm của phương trình">
      <Axes><S d="M50 104 L190 20" c={RED} w={3} /><Dot x={153} y={42} /><T x={176} y={62} size={13} fill={INK}>(x; y)</T></Axes>
    </Thumb>
  ),
  'giai-he-phuong-trinh': (
    <Thumb label="Hai đường thẳng cắt nhau tại nghiệm của hệ phương trình">
      <Axes><S d="M44 100 L196 24" c={RED} w={3} /><S d="M76 12 L184 108" c={TEAL} w={3} /><Dot x={128} y={58} /></Axes>
    </Thumb>
  ),
  'lap-he-phuong-trinh': (
    <Thumb label="Bảng hai ẩn x và y cùng dấu ngoặc của hệ phương trình">
      <S d="M24 26 H116 V94 H24 Z M24 60 H116 M70 26 V94" c={LINE} w={2} />
      <T x={47} y={49} fill={RED}>x</T><T x={93} y={49} fill={TEAL}>y</T><T x={47} y={83} fill={RED}>5x</T><T x={93} y={83} fill={TEAL}>3y</T>
      <S d="M150 28 Q142 28 142 40 V50 Q142 60 134 60 Q142 60 142 70 V80 Q142 92 150 92" />
      <T x={186} y={49} size={14}>x + y = 9</T><T x={190} y={83} size={14}>5x + 3y = 35</T>
    </Thumb>
  ),
  'phuong-trinh-quy-ve-bac-nhat': (
    <Thumb label="Phương trình tích">
      <T x={120} y={48} size={19}>(x − 3)(2x + 4) = 0</T>
      <S d="M82 58 L66 78 M150 58 L166 78" c={LINE} />
      <T x={62} y={100} fill={RED}>x = 3</T><T x={172} y={100} fill={TEAL}>x = −2</T>
    </Thumb>
  ),
  'bat-dang-thuc': (
    <Thumb label="Nhân với số âm làm đổi thứ tự hai điểm trên trục số">
      <S d="M24 32 H216 M24 90 H216" c={LINE} />
      <S d="M80 32 L170 90" c={RED} /><S d="M160 32 L70 90" c={TEAL} />
      <Dot x={80} y={32} c={RED} /><Dot x={160} y={32} c={TEAL} /><Dot x={170} y={90} c={RED} /><Dot x={70} y={90} c={TEAL} />
      <T x={80} y={20} size={14} fill={RED}>a</T><T x={160} y={20} size={14} fill={TEAL}>b</T>
      <T x={170} y={112} size={14} fill={RED}>−a</T><T x={70} y={112} size={14} fill={TEAL}>−b</T>
    </Thumb>
  ),
  'bat-phuong-trinh-bac-nhat': (
    <Thumb label="Tập nghiệm x lớn hơn 3 trên trục số">
      <S d="M20 66 H220" c={LINE} /><S d="M104 66 H210" c={TEAL} w={6} />
      <circle cx="100" cy="66" r="7" fill="#fff" stroke={TEAL} strokeWidth="3" />
      <T x={100} y={96}>3</T><T x={150} y={40} size={18} fill={TEAL}>x &gt; 3</T>
    </Thumb>
  ),
  'can-bac-hai': (
    <Thumb label="Hình vuông diện tích 9 có cạnh bằng căn bậc hai của 9">
      <rect x="40" y="18" width="84" height="84" fill={RED_SOFT} stroke={RED} strokeWidth="3" />
      <S d="M68 18 V102 M96 18 V102 M40 46 H124 M40 74 H124" c={RED} w={1} />
      <T x={182} y={56} size={22} fill={INK}>√9 = 3</T><T x={182} y={84} size={14}>vì 3² = 9</T>
    </Thumb>
  ),
  'khai-can-nhan-chia': (
    <Thumb label="Căn của tích bằng tích các căn">
      <T x={120} y={52} size={21}>√8 × √2</T><T x={120} y={86} size={21} fill={INK}>= √16 = 4</T>
    </Thumb>
  ),
  'bien-doi-can-thuc': (
    <Thumb label="Căn bậc hai của 18 gồm ba đoạn căn bậc hai của 2">
      {[0, 1, 2].map((i) => <rect key={i} x={30 + i * 60} y="52" width="60" height="30" fill={RED_SOFT} stroke={RED} strokeWidth="2" />)}
      {[0, 1, 2].map((i) => <T key={i} x={60 + i * 60} y={73}>√2</T>)}
      <S d="M30 44 V36 H210 V44" c={INK} w={2} /><T x={120} y={28} fill={INK}>√18</T><T x={120} y={106}>3√2</T>
    </Thumb>
  ),
  'can-bac-ba': (
    <Thumb label="Hình lập phương thể tích 27 có cạnh bằng 3">
      <S d="M36 46 L74 28 L112 46 V88 L74 108 L36 88 Z" c={INK} fill={RED_SOFT} /><S d="M36 46 L74 66 L112 46 M74 66 V108" c={INK} w={2} />
      <T x={176} y={58} size={21} fill={INK}>∛27 = 3</T><T x={176} y={86} size={14}>vì 3³ = 27</T>
    </Thumb>
  ),
  'ti-so-luong-giac': (
    <Thumb label="Tam giác vuông với cạnh đối và cạnh kề của góc nhọn">
      <S d="M40 98 H150 V24 Z" c={INK} fill="#E4DEF7" /><S d="M150 98 V24" c={RED} w={4} /><S d="M40 98 H150" c={TEAL} w={4} />
      <S d="M68 98 A28 28 0 0 0 63 82" c={AMBER} /><T x={166} y={64} size={13} fill={RED} anchor="start">cạnh đối</T><T x={95} y={115} size={13} fill={TEAL}>cạnh kề</T>
    </Thumb>
  ),
  'he-thuc-canh-goc': (
    <Thumb label="Ngắm đỉnh tháp để tính chiều cao">
      <S d="M20 104 H220" c="#7DA86B" w={3} /><rect x="166" y="22" width="22" height="82" fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />
      <S d="M46 88 L166 22" c={INK} /><S d="M46 88 H166" c={LINE} dash="5 5" /><S d="M46 104 V92" w={3} /><circle cx="46" cy="86" r="5" fill={TEXT} />
      <S d="M78 88 A32 32 0 0 0 74 73" c={AMBER} />
    </Thumb>
  ),
  'mo-dau-duong-tron': (
    <Thumb label="Điểm nằm trong, nằm trên và nằm ngoài đường tròn">
      <Ring x={110} y={60} r={46} /><S d="M110 60 L156 60" c={INK} /><Dot x={110} y={60} c={TEXT} /><Dot x={156} y={60} c={INK} /><Dot x={88} y={40} c={RED} /><Dot x={186} y={34} c={AMBER} />
      <T x={132} y={54} size={13} fill={INK}>R</T>
    </Thumb>
  ),
  'cung-va-day': (
    <Thumb label="Dây và cung của đường tròn">
      <Ring x={120} y={60} r={48} c={LINE} /><S d={`M${on(120, 60, 48, 150)} A48 48 0 0 1 ${on(120, 60, 48, 30)}`} c={RED} w={5} />
      <S d={`M${on(120, 60, 48, 150)} L${on(120, 60, 48, 30)}`} c={INK} /><S d={`M120 60 L${on(120, 60, 48, 150)} M120 60 L${on(120, 60, 48, 30)}`} c={TEAL} />
    </Thumb>
  ),
  'do-dai-cung-hinh-quat': (
    <Thumb label="Hình quạt tròn và hình vành khuyên">
      <Ring x={72} y={60} r={42} c={LINE} /><S d={`M72 60 L114 60 A42 42 0 0 0 ${on(72, 60, 42, 110)} Z`} c={RED} fill={RED_SOFT} />
      <circle cx="172" cy="60" r="32" stroke={TEAL_SOFT} strokeWidth="20" fill="none" /><Ring x={172} y={60} r={42} /><Ring x={172} y={60} r={22} />
    </Thumb>
  ),
  'duong-thang-duong-tron': (
    <Thumb label="Đường thẳng tiếp xúc với đường tròn">
      <Ring x={120} y={50} r={40} /><S d="M30 90 H210" c={INK} w={3} /><S d="M120 50 V90" c={RED} /><Dot x={120} y={50} c={TEXT} /><Dot x={120} y={90} c={RED} />
    </Thumb>
  ),
  'hai-duong-tron': (
    <Thumb label="Hai đường tròn cắt nhau">
      <Ring x={96} y={60} r={44} c={RED} /><Ring x={152} y={60} r={32} /><S d="M96 60 H152" c={INK} /><Dot x={96} y={60} c={RED} /><Dot x={152} y={60} c={TEAL} />
    </Thumb>
  ),
  'ham-so-bac-hai': (
    <Thumb label="Parabol có đỉnh là gốc tọa độ">
      <Axes y={96}><S d="M72 14 Q120 178 168 14" c={RED} w={3.5} /><Dot x={120} y={96} /></Axes>
    </Thumb>
  ),
  'phuong-trinh-bac-hai': (
    <Thumb label="Parabol cắt trục hoành tại hai nghiệm">
      <Axes x={70} y={66}><S d="M84 12 Q132 178 180 12" c={RED} w={3.5} /><Dot x={105} y={66} /><Dot x={159} y={66} c={TEAL} /></Axes>
    </Thumb>
  ),
  'dinh-li-viete': (
    <Thumb label="Tổng và tích hai nghiệm theo định lí Viète">
      <T x={76} y={66} size={17} fill={INK}>x₁ + x₂ = −</T><Frac x={144} y={60} a="b" b="a" fill={INK} />
      <T x={84} y={106} size={17} fill={RED}>x₁ · x₂ =</T><T x={148} y={106} size={17} fill={RED}>c/a</T>
      <T x={120} y={26} size={15}>ax² + bx + c = 0</T>
    </Thumb>
  ),
  'lap-phuong-trinh': (
    <Thumb label="Mảnh vườn có lối đi rộng x bao quanh">
      <rect x="50" y="14" width="140" height="92" fill="#FBE9C8" stroke={AMBER} strokeWidth="2.5" /><rect x="68" y="32" width="104" height="56" fill="#D5EACB" stroke="#5E9B4B" strokeWidth="2" />
      <S d="M120 88 V106" c={RED} w={3.5} /><T x={132} y={102} size={14} fill={RED}>x</T>
    </Thumb>
  ),
  'tan-so-tuong-doi': (
    <Thumb label="Biểu đồ tần số dạng cột">
      {[30, 62, 46, 24].map((h, i) => <rect key={i} x={50 + i * 38} y={98 - h} width="24" height={h} fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />)}
      <S d="M36 98 H206" /><T x={100} y={28} size={14} fill={TEAL}>40%</T>
    </Thumb>
  ),
  'tan-so-ghep-nhom': (
    <Thumb label="Biểu đồ tần số ghép nhóm, các cột kề nhau">
      {[26, 48, 70, 40, 20].map((h, i) => <rect key={i} x={45 + i * 30} y={100 - h} width="30" height={h} fill={TEAL_SOFT} stroke={TEAL} strokeWidth="2" />)}
      <S d="M34 100 H208" /><S d="M60 74 L90 52 L120 30 L150 60 L180 80" c={RED} w={3} />
    </Thumb>
  ),
  'khong-gian-mau': (
    <Thumb label="Bảng các kết quả có thể của phép thử">
      {['S', 'N'].map((r, i) => <T key={r} x={40} y={58 + i * 34} fill={RED}>{r}</T>)}
      {[1, 2, 3, 4].map((c, j) => <T key={c} x={78 + j * 40} y={26} fill={TEAL}>{c}</T>)}
      {[0, 1].map((i) => [0, 1, 2, 3].map((j) => <rect key={`${i}${j}`} x={58 + j * 40} y={36 + i * 34} width="40" height="34" fill={i === 0 && j < 3 ? '#E4DEF7' : '#fff'} stroke={LINE} strokeWidth="1.5" />))}
    </Thumb>
  ),
  'xac-suat-bien-co': (
    <Thumb label="Hai con xúc xắc và xác suất của biến cố">
      <rect x="30" y="34" width="50" height="50" rx="9" fill="#fff" stroke={RED} strokeWidth="2.5" /><rect x="92" y="34" width="50" height="50" rx="9" fill="#fff" stroke={TEAL} strokeWidth="2.5" />
      {[[44, 48], [66, 48], [44, 70], [66, 70]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.5" fill={RED} />)}
      {[[104, 46], [117, 59], [130, 72]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.5" fill={TEAL} />)}
      <T x={172} y={66} size={18}>P =</T><Frac x={206} y={60} a="6" b="36" fill={INK} />
    </Thumb>
  ),
  'goc-noi-tiep': (
    <Thumb label="Góc nội tiếp và góc ở tâm cùng chắn một cung">
      <Ring x={120} y={60} r={50} c={LINE} /><S d={`M${on(120, 60, 50, 220)} A50 50 0 0 0 ${on(120, 60, 50, 320)}`} c={RED} w={5} />
      <S d={`M${on(120, 60, 50, 220)} L120 60 L${on(120, 60, 50, 320)}`} c={TEAL} /><S d={`M${on(120, 60, 50, 220)} L${on(120, 60, 50, 105)} L${on(120, 60, 50, 320)}`} c={INK} />
    </Thumb>
  ),
  'duong-tron-tam-giac': (
    <Thumb label="Đường tròn ngoại tiếp và nội tiếp tam giác">
      <Ring x={120} y={60} r={52} c={RED} /><S d={`M${on(120, 60, 52, 90)} L${on(120, 60, 52, 210)} L${on(120, 60, 52, 330)} Z`} c={INK} /><Ring x={120} y={60} r={26} /><Dot x={120} y={60} c={TEXT} />
    </Thumb>
  ),
  'tu-giac-noi-tiep': (
    <Thumb label="Tứ giác có bốn đỉnh nằm trên đường tròn">
      <Ring x={120} y={60} r={50} /><S d={`M${on(120, 60, 50, 65)} L${on(120, 60, 50, 150)} L${on(120, 60, 50, 235)} L${on(120, 60, 50, 340)} Z`} c={INK} fill="#E4DEF7" />
    </Thumb>
  ),
  'da-giac-deu': (
    <Thumb label="Lục giác đều nội tiếp đường tròn">
      <Ring x={120} y={60} r={50} c={LINE} /><S d={`M${[90, 150, 210, 270, 330, 30].map((g) => on(120, 60, 50, g)).join(' L')} Z`} c={INK} w={3} fill="#E4DEF7" />
      <S d={`M${on(120, 60, 50, 90)} L120 60 L${on(120, 60, 50, 30)}`} c={RED} /><T x={134} y={44} size={12} fill={RED}>60°</T>
    </Thumb>
  ),
  'hinh-cau': (
    <Thumb label="Hình cầu bán kính R">
      <circle cx="120" cy="60" r="48" fill="#D9D1F7" stroke={INK} strokeWidth="2.5" /><S d="M72 60 A48 14 0 0 0 168 60" c={INK} w={2} /><S d="M72 60 A48 14 0 0 1 168 60" c={INK} w={1.5} dash="5 5" />
      <S d="M120 60 H168" c={RED} w={3} /><Dot x={120} y={60} c={TEXT} /><T x={144} y={53} size={14} fill={RED}>R</T>
    </Thumb>
  ),
} satisfies Record<string, ReactElement>;
