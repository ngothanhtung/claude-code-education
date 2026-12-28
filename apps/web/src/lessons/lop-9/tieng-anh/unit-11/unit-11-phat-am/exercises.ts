import type { SoundExercise } from '@/lib/english';

/** Unit 11, Phát âm: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SoundExercise[] = [
  {
    kieu: 'nhip',
    de: `Câu cảnh báo sau có mấy từ được nhấn?
**Don’t touch that!**`,
    tu: '\'Don’t \'touch \'that!',
    cot: '',
    dap: '3 | 1 | 2 | 0',
    vi: 'Cả ba từ đều được nhấn: dạng phủ định **Don’t**, động từ **touch** và từ chỉ vật **that**.',
  },
  {
    kieu: 'nhip',
    de: 'Em hét lên để cảnh báo bạn: **Look out!** Câu này đọc thế nào?',
    tu: '\'Look \'out!',
    cot: '',
    dap: 'nhấn cả hai từ | chỉ nhấn Look | đọc nhẹ cả hai từ | đọc nhẹ out',
    vi: '**Look out!** là lời cảnh báo ngắn, cả động từ và **out** đều được nhấn.',
  },
  {
    kieu: 'nhip',
    de: `Những từ nào được nhấn trong câu?
**Dad bought two laptops.**`,
    tu: '\'Dad \'bought \'two \'lap-tops.',
    cot: '',
    dap: 'cả bốn từ | chỉ Dad và laptops | chỉ bought | chỉ two',
    vi: 'Danh từ, động từ chính và số từ đều mang nội dung nên cả bốn từ được nhấn.',
  },
  {
    kieu: 'nhip',
    de: `Trong câu sau, từ nào đọc nhẹ, lướt nhanh?
**Robots save time.**`,
    tu: '\'Ro-bots \'save \'time.',
    cot: '',
    dap: 'không có từ nào | Robots | save | time',
    vi: 'Câu chỉ gồm danh từ và động từ chính, không có mạo từ hay giới từ, nên từ nào cũng được nhấn.',
  },
  {
    kieu: 'nhip',
    de: `Câu sau có mấy phách (mấy âm tiết nhấn)?
**New phones cost more.**`,
    tu: '\'New \'phones \'cost \'more.',
    cot: '',
    dap: '4 | 1 | 2 | 3',
    vi: 'Cả bốn từ đều mang nội dung và đều có một âm tiết, nên câu có bốn phách.',
  },
];
