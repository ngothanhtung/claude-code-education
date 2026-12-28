import type { SentenceExercise } from '@/lib/english';

/** Unit 6, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**My grandparents, parents, uncle and I live together. We are an ____ family.**`,
    buoc: `My grandparents, parents, uncle and I live together. We are an ____ family.
Ông bà, bố mẹ, chú cùng sống: nhiều thế hệ. || My ^grandparents^, ^parents^, ^uncle^ and I live together. We are an ____ family.
Gia đình nhiều thế hệ là **extended family**. || My ^grandparents^, ^parents^, ^uncle^ and I live together. We are an *extended<____* family.`,
    dap: 'extended | nuclear | small | private',
    vi: '**extended family** có ông bà, chú bác cùng sống. **nuclear family** chỉ có bố mẹ và con.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **private**.
**Please knock on my door. I need some ____.**`,
    buoc: `Please knock on my door. I need some ____.
Sau need some cần danh từ. || Please ^knock^ on my door. I ^need^ ^some^ ____.
Danh từ của **private** là **privacy**. || Please ^knock^ on my door. I ^need^ ^some^ *privacy<____*.`,
    dap: 'privacy | private | privately | privatise',
    vi: 'Sau **some** cần danh từ: **privacy** (sự riêng tư).',
  },
  {
    dang: 'Từ trái nghĩa',
    de: `Chọn từ trái nghĩa với từ gạch chân.
**Young children are [dependent] on their parents.**`,
    buoc: `Young children are dependent on their parents.
Từ gốc nghĩa là phụ thuộc. || Young children are ^dependent^ on their parents.
Thêm tiền tố in để có nghĩa ngược lại: **independent**. || Adults are usually *independent<dependent* of their parents.`,
    dap: 'independent | democratic | helpful | traditional',
    vi: '**independent** (tự lập) trái nghĩa với **dependent** (phụ thuộc). Chú ý giới từ: **dependent on**, **independent of**.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Emails and messages have ____ handwritten letters.**`,
    buoc: `Emails and messages have ____ handwritten letters.
Thư điện tử dùng thay cho thư tay. || ^Emails^ and ^messages^ have ____ ^handwritten^ ^letters^.
Thay thế là **replace**, V3 là **replaced**. || ^Emails^ and ^messages^ have *replaced<____* ^handwritten^ ^letters^.`,
    dap: 'replaced | memorised | pursued | worshipped',
    vi: '**replace** là thay thế. Ba từ kia là học thuộc, theo đuổi, thờ cúng.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**My parents and I often disagree about clothes and music. It is a ____.**`,
    buoc: `My parents and I often disagree about clothes and music. It is a ____.
Bố mẹ và con hay bất đồng ý kiến. || My ^parents^ and I often ^disagree^ about clothes and music. It is a ____.
Khoảng cách thế hệ là **generation gap**. || My ^parents^ and I often ^disagree^ about clothes and music. It is a *generation gap<____*.`,
    dap: 'generation gap | nuclear family | craft village | due date',
    vi: 'Bất đồng do khác thế hệ là **generation gap**.',
  },
];
