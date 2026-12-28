import type { RuleItem } from '@/components/Notebook';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Âm /m/ và /l/';

export const RULES: RuleItem[] = [
  { term: '/m/', text: 'hai môi khép, hơi ra đường mũi: milk, monument, calm' },
  { term: '/l/', text: 'đầu lưỡi chạm chân răng trên: old, truly, world' },
  { term: 'l câm', text: 'walk, talk, calm, could' },
  { term: 'Cụm mb, mn ở cuối từ', text: 'chỉ đọc /m/: climb, comb, autumn' },
];
