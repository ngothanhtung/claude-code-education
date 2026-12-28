import type { ReactElement } from 'react';
import { T, Thumb } from './thumbs-toan-5';

/** Hình thu nhỏ của các bài Tiếng Anh 9; ghép vào LESSON_THUMBS */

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

/** Ba từ tiêu biểu của Unit */
const words = (...list: string[]) => (
  <Thumb label={`Thẻ từ vựng: ${list.join(', ')}`}>
    {list.map((s, i) => <Tag key={s} x={120 + (i - 1) * 14} y={26 + i * 34} w={wide(s)} tone={(i + 1) % 3}>{s}</Tag>)}
  </Thumb>
);
export const THUMBS_ANH_9 = {
  'unit-1': words('artisan', 'handicraft', 'craft village'),
  'unit-2': words('bustling', 'congested', 'packed'),
  'unit-3': words('physical', 'mental', 'well-balanced'),
  'unit-4': words('ancient', 'heritage', 'monument'),
  'unit-5': words('memorable', 'amazing', 'brilliant'),
  'unit-6': words('extended family', 'nuclear family', 'generation gap'),
  'unit-7': words('natural wonder', 'landscape', 'peak'),
  'unit-8': words('package holiday', 'self-guided tour', 'homestay'),
  'unit-9': words('variety', 'first language', 'official language'),
  'unit-10': words('habitat', 'grassland', 'nature reserve'),
  'unit-11': words('smartwatch', 'e-reader', '3D printer'),
  'unit-12': words('surgeon', 'mechanic', 'tailor'),
  'review-1': words('Unit 1', 'Unit 2', 'Unit 3'),
  'review-2': words('Unit 4', 'Unit 5', 'Unit 6'),
  'review-3': words('Unit 7', 'Unit 8', 'Unit 9'),
  'review-4': words('Unit 10', 'Unit 11', 'Unit 12'),
} satisfies Record<string, ReactElement>;
