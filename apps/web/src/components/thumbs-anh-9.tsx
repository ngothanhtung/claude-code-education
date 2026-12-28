import type { ReactElement } from 'react';
import { T, Thumb } from './thumbs-toan-5';

/** Hình thu nhỏ của các bài Tiếng Anh 9; ghép vào LESSON_THUMBS */

const INK = '#3B2A8C';
const TEXT = '#1D2540';
const LINE = '#B9C4DA';
const RED = '#E0443F';
const RED_TEXT = '#C2302B';
const TEAL = '#0C9A88';
const TONES = [
  { fill: '#FFFFFF', line: LINE, text: TEXT },
  { fill: '#F9D3D1', line: RED, text: RED_TEXT },
  { fill: '#CDEFEA', line: TEAL, text: '#08776A' },
];

const Tag = ({ x, y, w, tone, size = 14, children }: { x: number; y: number; w: number; tone: number; size?: number; children: string }) => (
  <>
    <rect x={x - w / 2} y={y - 14} width={w} height="28" rx="6" fill={TONES[tone].fill} stroke={TONES[tone].line} strokeWidth="2" />
    <T x={x} y={y + 5} size={size} fill={TONES[tone].text}>{children}</T>
  </>
);
const wide = (s: string, size = 14) => s.length * size * 0.56 + 18;

/** Từ vựng: ba thẻ từ */
const words = (...list: string[]) => (
  <Thumb label={`Thẻ từ vựng: ${list.join(', ')}`}>
    {list.map((s, i) => <Tag key={s} x={120 + (i - 1) * 14} y={26 + i * 34} w={wide(s)} tone={(i + 1) % 3}>{s}</Tag>)}
  </Thumb>
);
/** Ngữ pháp: ba thẻ của mẫu câu */
const pattern = (...list: string[]) => (
  <Thumb label={`Mẫu câu: ${list.join(' ')}`}>
    <Tag x={120} y={26} w={wide(list[0])} tone={0}>{list[0]}</Tag>
    <Tag x={120} y={60} w={wide(list[1])} tone={1}>{list[1]}</Tag>
    <Tag x={120} y={94} w={wide(list[2])} tone={0}>{list[2]}</Tag>
  </Thumb>
);
/** Phát âm: các cột âm */
const sounds = (...list: string[]) => {
  const w = 192 / list.length;
  return (
    <Thumb label={`Các âm ${list.join(', ')}`}>
      {list.map((s, i) => (
        <g key={s}>
          <rect x={24 + i * w + 4} y="16" width={w - 8} height="88" rx="8" fill="#fff" stroke={LINE} strokeWidth="2" />
          <rect x={24 + i * w + 5} y="17" width={w - 10} height="34" rx="7" fill="#E4DEF7" />
          <T x={24 + i * w + w / 2} y={41} size={18} fill={INK}>{s}</T>
          <rect x={24 + i * w + 14} y="62" width={w - 28} height="10" rx="5" fill={i ? '#CDEFEA' : '#F9D3D1'} />
          <rect x={24 + i * w + 14} y="80" width={w - 28} height="10" rx="5" fill={i ? '#CDEFEA' : '#F9D3D1'} />
        </g>
      ))}
    </Thumb>
  );
};
/** Trọng âm, nhịp câu: bong bóng to trên phần được nhấn */
const stress = (parts: string[], hits: number[]) => {
  const size = parts.length > 3 ? 14 : 18;
  const gap = 200 / parts.length;
  return (
    <Thumb label={`${parts.join(' ')}: nhấn ${hits.map((i) => parts[i]).join(', ')}`}>
      {parts.map((s, i) => (
        <g key={i}>
          <circle cx={20 + gap * (i + 0.5)} cy="46" r={hits.includes(i) ? 14 : 5} fill={hits.includes(i) ? RED : LINE} />
          <T x={20 + gap * (i + 0.5)} y={86} size={size} fill={hits.includes(i) ? RED_TEXT : TEXT}>{s}</T>
        </g>
      ))}
    </Thumb>
  );
};
/** Ngữ điệu lên ở cuối câu */
const tune = (s: string) => (
  <Thumb label={`${s} đọc lên giọng ở cuối câu`}>
    <path d="M36 62 H146 C172 62 184 50 196 28" stroke={RED} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M202 18 L203 37 L187 30 Z" fill={RED} />
    <T x={116} y={94} size={19}>{s}</T>
  </Thumb>
);

export const THUMBS_ANH_9 = {
  'unit-1-tu-vung': words('artisan', 'handicraft', 'craft village'),
  'unit-1-phat-am': sounds('/æ/', '/ɑː/', '/e/'),
  'unit-1-ngu-phap': pattern('I don’t know', 'what', 'to buy'),
  'unit-2-tu-vung': words('bustling', 'congested', 'packed'),
  'unit-2-phat-am': sounds('/aʊ/', '/əʊ/', '/eə/'),
  'unit-2-ngu-phap': pattern('The bigger,', 'the', 'noisier'),
  'unit-3-tu-vung': words('physical', 'mental', 'well-balanced'),
  'unit-3-phat-am': sounds('/h/', '/r/'),
  'unit-3-ngu-phap': pattern('If you’re tired,', 'you should', 'rest'),
  'unit-4-tu-vung': words('ancient', 'heritage', 'monument'),
  'unit-4-phat-am': sounds('/m/', '/l/'),
  'unit-4-ngu-phap': pattern('I wish', 'I were', 'there'),
  'unit-5-tu-vung': words('memorable', 'amazing', 'brilliant'),
  'unit-5-phat-am': sounds('/j/', '/w/'),
  'unit-5-ngu-phap': pattern('I', 'have', 'seen'),
  'unit-6-tu-vung': words('extended family', 'nuclear family', 'generation gap'),
  'unit-6-phat-am': sounds('/fl/', '/fr/'),
  'unit-6-ngu-phap': pattern('enjoy', 'listening', 'not to V'),
  'unit-7-tu-vung': words('natural wonder', 'landscape', 'peak'),
  'unit-7-phat-am': sounds('/sl/', '/sn/'),
  'unit-7-ngu-phap': pattern('She asked', 'if', 'I liked it'),
  'unit-8-tu-vung': words('package holiday', 'self-guided tour', 'homestay'),
  'unit-8-phat-am': stress(['ro', 'man', 'tic'], [1]),
  'unit-8-ngu-phap': pattern('the guide', 'who', 'helped us'),
  'unit-9-tu-vung': words('variety', 'first language', 'official language'),
  'unit-9-phat-am': stress(['tra', 'di', 'tion'], [1]),
  'unit-9-ngu-phap': pattern('the book', 'that', 'I bought'),
  'unit-10-tu-vung': words('habitat', 'grassland', 'nature reserve'),
  'unit-10-phat-am': stress(['The', 'bears', 'are', 'in', 'danger'], [1, 4]),
  'unit-10-ngu-phap': pattern('the Earth,', 'which', 'orbits…,'),
  'unit-11-tu-vung': words('smartwatch', 'e-reader', '3D printer'),
  'unit-11-phat-am': stress(['Robots', 'save', 'time'], [0, 1, 2]),
  'unit-11-ngu-phap': pattern('Nam suggested', 'buying', 'it'),
  'unit-12-tu-vung': words('surgeon', 'mechanic', 'tailor'),
  'unit-12-phat-am': tune('You are a chef?'),
  'unit-12-ngu-phap': pattern('Although', 'it is hard,', 'he loves it'),
} satisfies Record<string, ReactElement>;
