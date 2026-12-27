/** Tuổi Trái Đất (triệu năm) */
export const EARTH = 4600;

/** Mốc thời gian gần đúng (triệu năm trước), ghi lại trong đề bài */
export const EVENTS = {
  'nhan-so': { name: 'sinh vật nhân sơ xuất hiện', short: 'nhân sơ', my: 3500, col: '#8E6BBF' },
  'nhan-thuc': { name: 'sinh vật nhân thực xuất hiện', short: 'nhân thực', my: 1800, col: '#3D6FD8' },
  'dong-vat': { name: 'động vật đa bào phát triển mạnh ở biển', short: 'động vật ở biển', my: 540, col: '#0C9A88' },
  'len-can': { name: 'thực vật lên cạn', short: 'thực vật lên cạn', my: 470, col: '#3E9B4F' },
  'khung-long': { name: 'khủng long xuất hiện', short: 'khủng long', my: 230, col: '#C97F12' },
  'tuyet-chung': { name: 'khủng long tuyệt chủng', short: 'khủng long tuyệt chủng', my: 66, col: '#D9693F' },
  nguoi: { name: 'người hiện đại (Homo sapiens) xuất hiện', short: 'người hiện đại', my: 0.3, col: '#E0443F' },
} as const;
export type EventId = keyof typeof EVENTS;
export const EVENT_IDS = Object.keys(EVENTS) as EventId[];
