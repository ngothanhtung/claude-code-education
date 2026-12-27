import type { ReactElement } from 'react';
import { T, Thumb } from './thumbs-toan-5';

/** Hình thu nhỏ của các bài Sinh học 9; ghép vào LESSON_THUMBS */

const INK = '#3B2A8C';
const TEXT = '#1D2540';
const RED = '#E0443F';
const TEAL = '#0C9A88';
const AMBER = '#E8A23A';
const LINE = '#B9C4DA';
const BASE: Record<string, string> = { A: '#3E9B4F', T: '#D9534A', U: '#8E6BBF', G: '#C97F12', C: '#3D6FD8' };

const L = ({ d, c = TEXT, w = 2.5 }: { d: string; c?: string; w?: number }) => (
  <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
/** Nhiễm sắc thể: đơn (một chromatid) hoặc kép */
const Chr = ({ x, y, h, c, dup = false, w = 7 }: { x: number; y: number; h: number; c: string; dup?: boolean; w?: number }) => (
  <>
    {(dup ? [-1, 1] : [0]).map((s) => <L key={s} d={`M${x + s * w} ${y - h / 2} Q${x + s * w * 0.3} ${y} ${x + s * w} ${y + h / 2}`} c={c} w={w} />)}
    <circle cx={x} cy={y} r={w * 0.45} fill={TEXT} />
  </>
);
const Seq = ({ s, x, y, down = true }: { s: string; x: number; y: number; down?: boolean }) => (
  <>
    {[...s].map((b, i) => (
      <g key={i}>
        <rect x={x + i * 20 + 1} y={down ? y : y - 22} width="18" height="22" rx="3" fill={BASE[b]} />
        <T x={x + i * 20 + 10} y={(down ? y : y - 22) + 16} size={12} fill="#fff">{b}</T>
      </g>
    ))}
    <L d={`M${x} ${y} h${s.length * 20}`} c={INK} w={4} />
  </>
);
const Flower = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g>
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 9} rx="7" ry="9" fill={c} stroke="#6B5A86" strokeWidth="1" transform={`rotate(${a} ${x} ${y})`} />)}
    <circle cx={x} cy={y} r="4.5" fill="#F2C230" />
  </g>
);
const Pea = ({ x, y, c, r = 11 }: { x: number; y: number; c: string; r?: number }) => <circle cx={x} cy={y} r={r} fill={c} stroke="#7A6A1E" strokeWidth="1.5" />;
const Cell = ({ x, y, rx, ry }: { x: number; y: number; rx: number; ry: number }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#FFF6E3" stroke="#D2AE6D" strokeWidth="2" />;
const Man = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g><circle cx={x} cy={y - 10} r="7" fill={c} /><path d={`M${x - 11} ${y + 14} q0 -16 11 -16 q11 0 11 16z`} fill={c} /></g>
);
const Bug = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g stroke={TEXT} strokeWidth="1.2"><circle cx={x} cy={y - 10} r="4.5" fill={c} /><ellipse cx={x} cy={y} rx="7.5" ry="10" fill={c} /><path d={`M${x} ${y - 9} v18`} /></g>
);
const Wing = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g stroke="#4A3340" strokeWidth="1.2"><ellipse cx={x - 7} cy={y - 3} rx="7" ry="8" fill={c} /><ellipse cx={x + 7} cy={y - 3} rx="7" ry="8" fill={c} /><path d={`M${x} ${y - 9} v18`} strokeWidth="2.5" /></g>
);

export const THUMBS_SINH_9 = {
  'khai-quat-di-truyen-hoc': (
    <Thumb label="Cặp nhiễm sắc thể mang hai allele A và a cùng hoa tím">
      <Chr x={70} y={60} h={84} c={RED} w={12} /><Chr x={110} y={60} h={84} c={TEAL} w={12} />
      <circle cx="70" cy="34" r="10" fill={TEXT} /><T x={70} y={39} size={13} fill="#fff">A</T><circle cx="110" cy="34" r="10" fill={TEXT} /><T x={110} y={38} size={13} fill="#fff">a</T>
      <L d="M136 60 H164 M157 53 L165 60 L157 67" c={INK} /><Flower x={194} y={60} c="#9B5CC8" />
    </Thumb>
  ),
  'quy-luat-mendel': (
    <Thumb label="Bảng Punnett của phép lai Aa với Aa: ba hoa tím, một hoa trắng">
      {[0, 1, 2, 3].map((i) => <rect key={i} x={78 + (i % 2) * 44} y={26 + Math.floor(i / 2) * 44} width="44" height="44" fill="#fff" stroke={LINE} strokeWidth="1.5" />)}
      <T x={100} y={20} size={13} fill={TEAL}>A</T><T x={144} y={20} size={13} fill={TEAL}>a</T><T x={66} y={53} size={13} fill={RED}>A</T><T x={66} y={97} size={13} fill={RED}>a</T>
      <Flower x={100} y={48} c="#9B5CC8" /><Flower x={144} y={48} c="#9B5CC8" /><Flower x={100} y={92} c="#9B5CC8" /><Flower x={144} y={92} c="#fff" />
      <T x={204} y={66} size={18} fill={INK}>3 : 1</T>
    </Thumb>
  ),
  'nucleic-acid-gene': (
    <Thumb label="Hai mạch DNA bổ sung: A với T, G với C"><Seq s="ATGCCGT" x={50} y={34} /><Seq s="TACGGCA" x={50} y={86} down={false} /></Thumb>
  ),
  'tai-ban-phien-ma': (
    <Thumb label="Một phân tử DNA tái bản thành hai phân tử">
      <L d="M44 24 V96 M56 24 V96" c={INK} w={5} /><L d="M76 60 L112 38 M104 36 L113 37 L109 46 M76 60 L112 82 M109 74 L113 83 L104 84" c={LINE} w={3} />
      <L d="M134 14 V54 M134 66 V106" c={INK} w={5} /><L d="M146 14 V54 M146 66 V106" c={TEAL} w={5} /><T x={194} y={42} size={15} fill={INK}>2</T><T x={194} y={94} size={15} fill={INK}>× 2 mỗi lần</T>
    </Thumb>
  ),
  'dich-ma': (
    <Thumb label="Ribosome đọc mRNA và nối các amino acid">
      <ellipse cx="120" cy="66" rx="42" ry="34" fill="#F3D6A3" stroke="#B08B4F" strokeWidth="1.5" /><Seq s="AUGGCUUUC" x={30} y={104} down={false} />
      <L d="M84 28 H156" /><circle cx="84" cy="28" r="12" fill={AMBER} /><circle cx="120" cy="28" r="12" fill="#7FB069" /><circle cx="156" cy="28" r="12" fill="#5B8DEF" />
    </Thumb>
  ),
  'dot-bien-gene': (
    <Thumb label="Một nucleotide trong gene bị thay thế">
      <Seq s="TACCGA" x={60} y={20} /><Seq s="TACCTA" x={60} y={78} /><rect x="139" y="76" width="22" height="28" rx="4" fill="none" stroke={TEXT} strokeWidth="3" /><L d="M150 48 V70 M144 63 L150 71 L156 63" c={RED} w={3} />
    </Thumb>
  ),
  'nhiem-sac-the': (
    <Thumb label="Các cặp nhiễm sắc thể tương đồng">
      {[[34, 76], [84, 62], [134, 50], [184, 38]].map(([x, h]) => <g key={x}><Chr x={x} y={60} h={h} c={RED} /><Chr x={x + 17} y={60} h={h} c={TEAL} /></g>)}
    </Thumb>
  ),
  'nguyen-phan-giam-phan': (
    <Thumb label="Tế bào phân chia thành hai tế bào con">
      <Cell x={62} y={60} rx={42} ry={44} /><Chr x={50} y={60} h={44} c={RED} dup w={6} /><Chr x={76} y={60} h={44} c={TEAL} dup w={6} /><L d="M112 60 H136 M129 53 L137 60 L129 67" c={INK} />
      <Cell x={180} y={32} rx={34} ry={25} /><Cell x={180} y={88} rx={34} ry={25} />{[32, 88].map((y) => <g key={y}><Chr x={170} y={y} h={28} c={RED} w={6} /><Chr x={190} y={y} h={28} c={TEAL} w={6} /></g>)}
    </Thumb>
  ),
  'nst-gioi-tinh': (
    <Thumb label="Nữ XX, nam XY">
      <Man x={44} y={62} c={RED} /><T x={88} y={56} size={20} fill={RED}>XX</T><Chr x={80} y={82} h={30} c={RED} /><Chr x={96} y={82} h={30} c={RED} />
      <Man x={146} y={62} c={TEAL} /><T x={192} y={56} size={20} fill={TEAL}>XY</T><Chr x={184} y={82} h={30} c={RED} /><Chr x={200} y={86} h={16} c={TEAL} />
    </Thumb>
  ),
  'di-truyen-lien-ket': (
    <Thumb label="Hai gene B và V nằm trên cùng một nhiễm sắc thể">
      <Chr x={80} y={60} h={88} c={RED} w={12} /><Chr x={130} y={60} h={88} c={TEAL} w={12} />
      <L d="M72 34 H88 M72 86 H88 M122 34 H138 M122 86 H138" w={3} /><T x={54} y={40} size={16}>B</T><T x={54} y={92} size={16}>V</T><T x={156} y={39} size={16}>b</T><T x={156} y={91} size={16}>v</T>
      <T x={204} y={66} size={18} fill={INK}>1 : 1</T>
    </Thumb>
  ),
  'dot-bien-nst': (
    <Thumb label="Một nhóm nhiễm sắc thể có ba chiếc thay vì hai">
      <Chr x={44} y={60} h={70} c={RED} /><Chr x={61} y={60} h={70} c={TEAL} /><rect x="86" y="22" width="68" height="76" rx="8" fill="#FFE36E" />
      <Chr x={103} y={60} h={54} c={RED} /><Chr x={120} y={60} h={54} c={TEAL} /><Chr x={137} y={60} h={54} c={RED} /><Chr x={178} y={60} h={40} c={RED} /><Chr x={195} y={60} h={40} c={TEAL} />
    </Thumb>
  ),
  'di-truyen-nguoi': (
    <Thumb label="Bố mẹ mang gene bệnh có thể sinh con bị bệnh">
      <Man x={92} y={32} c={AMBER} /><Man x={148} y={32} c={AMBER} /><L d="M106 32 H134 M120 32 V62 M60 74 V62 H180 V74 M100 62 V74 M140 62 V74" c={LINE} w={2} />
      <Man x={60} y={92} c={TEAL} /><Man x={100} y={92} c={AMBER} /><Man x={140} y={92} c={AMBER} /><Man x={180} y={92} c={RED} />
    </Thumb>
  ),
  'cong-nghe-di-truyen': (
    <Thumb label="Gene được nối vào plasmid rồi đưa vào vi khuẩn">
      <circle cx="62" cy="60" r="28" fill="none" stroke={TEAL} strokeWidth="7" /><path d="M46 37 A28 28 0 0 1 78 37" stroke={RED} strokeWidth="7" fill="none" /><L d="M104 60 H128 M121 53 L129 60 L121 67" c={INK} />
      <rect x="142" y="34" width="84" height="52" rx="26" fill="#E3F4EF" stroke="#5E9E90" strokeWidth="2" /><circle cx="198" cy="60" r="10" fill="none" stroke={TEAL} strokeWidth="4" /><path d="M192 52 A10 10 0 0 1 204 52" stroke={RED} strokeWidth="4" fill="none" /><L d="M156 60 q6 -14 12 0 t12 0" c="#8D97AE" w={2} />
    </Thumb>
  ),
  'chon-loc': (
    <Thumb label="Bọ nâu chiếm tỉ lệ ngày càng lớn trên nền đất nâu">
      <rect x="20" y="16" width="86" height="88" rx="8" fill="#C7A47C" /><rect x="136" y="16" width="86" height="88" rx="8" fill="#C7A47C" /><L d="M110 60 H130 M124 54 L131 60 L124 66" c={INK} />
      {[[40, 42], [63, 42], [86, 42], [40, 80], [63, 80], [86, 80]].map(([x, y], i) => <Bug key={i} x={x} y={y} c={i === 1 ? '#7A4A28' : '#6CBF45'} />)}
      {[[156, 42], [179, 42], [202, 42], [156, 80], [179, 80], [202, 80]].map(([x, y], i) => <Bug key={i} x={x} y={y} c={i === 4 ? '#6CBF45' : '#7A4A28'} />)}
    </Thumb>
  ),
  'co-che-tien-hoa': (
    <Thumb label="Thành phần quần thể bướm thay đổi">
      {[[34, 34], [66, 34], [98, 34], [34, 68], [66, 68], [98, 68]].map(([x, y], i) => <Wing key={i} x={x} y={y} c={i < 4 ? RED : '#fff'} />)}<L d="M116 52 H134 M128 46 L135 52 L128 58" c={INK} />
      {[[154, 34], [186, 34], [218, 34], [154, 68], [186, 68], [218, 68]].map(([x, y], i) => <Wing key={i} x={x} y={y} c={i < 1 ? RED : '#fff'} />)}
      <rect x="20" y="92" width="92" height="11" rx="4" fill={LINE} /><rect x="20" y="92" width="61" height="11" rx="4" fill={RED} /><rect x="140" y="92" width="92" height="11" rx="4" fill={LINE} /><rect x="140" y="92" width="16" height="11" rx="4" fill={RED} />
    </Thumb>
  ),
  'su-song-trai-dat': (
    <Thumb label="Lịch sử Trái Đất trên đồng hồ 24 giờ">
      <circle cx="70" cy="60" r="44" fill="#C9CED9" /><path d="M70 60 L113 69 A44 44 0 0 1 43 95 Z" fill="#8E6BBF" /><path d="M70 60 L43 95 A44 44 0 0 1 41 27 Z" fill="#3D6FD8" /><path d="M70 60 L41 27 A44 44 0 0 1 70 16 Z" fill={TEAL} />
      <circle cx="70" cy="60" r="26" fill="#fff" /><L d="M70 60 L64 26" c={INK} w={4} /><circle cx="70" cy="60" r="4" fill={INK} />
      {[['nhân sơ', '#8E6BBF'], ['nhân thực', '#3D6FD8'], ['đa bào', TEAL]].map(([n, c], i) => <g key={n}><circle cx="138" cy={34 + i * 28} r="6" fill={c} /><T x={152} y={39 + i * 28} size={13} anchor="start">{n}</T></g>)}
    </Thumb>
  ),
} satisfies Record<string, ReactElement>;
