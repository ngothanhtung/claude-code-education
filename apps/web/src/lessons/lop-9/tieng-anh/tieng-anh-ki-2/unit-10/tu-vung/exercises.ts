import type { SentenceExercise } from '@/lib/english';

/** Unit 10, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**When people cut down forests, animals lose their ____.**`,
    buoc: `When people cut down forests, animals lose their ____.
Rừng bị chặt, động vật mất nơi ở. || When people ^cut^ ^down^ ^forests^, ^animals^ ^lose^ their ____.
Môi trường sống là **habitat**, số nhiều **habitats**. || When people ^cut^ ^down^ ^forests^, ^animals^ ^lose^ their *habitats<____*.`,
    dap: 'habitats | pollutants | threats | orbits',
    vi: 'Mất rừng là mất môi trường sống: **habitats**. Các từ kia là chất ô nhiễm, mối đe dọa, quỹ đạo.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **pollute**.
**Harmful ____ from factories go into the river.**`,
    buoc: `Harmful ____ from factories go into the river.
Chủ ngữ số nhiều (động từ go), sau tính từ harmful. || ^Harmful^ ____ from factories ^go^ into the river.
Chất gây ô nhiễm là **pollutant**, số nhiều **pollutants**. || ^Harmful^ *pollutants<____* from factories ^go^ into the river.`,
    dap: 'pollutants | pollution | pollute | polluted',
    vi: 'Động từ **go** cần chủ ngữ số nhiều nên chọn **pollutants**. **pollution** không đếm được, phải đi với **goes**.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Trees ____ carbon dioxide and give out oxygen.**`,
    buoc: `Trees ____ carbon dioxide and give out oxygen.
Trái với give out (thải ra) là lấy vào. || ^Trees^ ____ carbon dioxide and ^give^ ^out^ oxygen.
Hấp thụ là **absorb**. || ^Trees^ *absorb<____* carbon dioxide and ^give^ ^out^ oxygen.`,
    dap: 'absorb | orbit | launch | threaten',
    vi: 'Cây hấp thụ carbon dioxide: **absorb**. Các từ kia là quay quanh, phóng, đe dọa.',
  },
  {
    dang: 'Từ đồng nghĩa',
    de: `Chọn từ có nghĩa gần nhất với từ gạch chân.
**Clean water is [vital] for all living things.**`,
    buoc: `Clean water is vital for all living things.
Từ cần thay: vital, không có thì không sống được. || Clean water is ^vital^ for all living things.
Từ gần nghĩa là **essential**. || Clean water is *essential<vital* for all living things.`,
    dap: 'essential | harmful | optional | unusual',
    vi: '**vital** và **essential** đều là thiết yếu. **optional** (tùy chọn) là trái nghĩa.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Rabbits eat grass and foxes eat rabbits. This is a simple ____.**`,
    buoc: `Rabbits eat grass and foxes eat rabbits. This is a simple ____.
Loài này ăn loài kia. || Rabbits ^eat^ grass and foxes ^eat^ rabbits. This is a simple ____.
Chuỗi thức ăn là **food chain**. || Rabbits ^eat^ grass and foxes ^eat^ rabbits. This is a simple *food chain<____*.`,
    dap: 'food chain | nature reserve | climate change | food tour',
    vi: 'Dãy loài này ăn loài kia là **food chain** (chuỗi thức ăn).',
  },
];
