import type { SentenceExercise } from '@/lib/english';

/** Unit 3, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Turn off your phone. It is a big ____ when you study.**`,
    buoc: `Turn off your phone. It is a big ____ when you study.
Phải tắt điện thoại khi học: nó ảnh hưởng xấu. || ^Turn^ ^off^ your ^phone^. It is a big ____ when you ^study^.
Điều gây mất tập trung là **distraction**. || ^Turn^ ^off^ your ^phone^. It is a big *distraction<____* when you ^study^.`,
    dap: 'distraction | priority | deadline | counsellor',
    vi: '**distraction** là điều làm mất tập trung. Các từ kia là việc ưu tiên, hạn nộp, người tư vấn.',
  },
  {
    dang: 'Kết hợp từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**She planned her work carefully to ____ the deadline.**`,
    buoc: `She planned her work carefully to ____ the deadline.
Cần động từ đi cùng deadline. || She ^planned^ her work carefully to ____ the ^deadline^.
Kịp thời hạn là **meet the deadline**. || She ^planned^ her work carefully to *meet<____* the ^deadline^.`,
    dap: 'meet | miss | see | go',
    vi: '**meet a deadline** là hoàn thành đúng hạn. **miss a deadline** là trễ hạn, trái với việc lên kế hoạch cẩn thận.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **anxious**.
**Listening to soft music can reduce your ____.**`,
    buoc: `Listening to soft music can reduce your ____.
Sau tính từ sở hữu your cần danh từ. || Listening to soft music can ^reduce^ ^your^ ____.
Danh từ của **anxious** là **anxiety**. || Listening to soft music can ^reduce^ ^your^ *anxiety<____*.`,
    dap: 'anxiety | anxious | anxiously | more anxious',
    vi: 'Sau **your** phải là danh từ: **anxiety**. **anxious** là tính từ, **anxiously** là trạng từ.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**If you feel worried, talk to the school ____. She will give you advice.**`,
    buoc: `If you feel worried, talk to the school ____. She will give you advice.
Đây là một người ở trường, đưa ra lời khuyên. || If you feel worried, talk to the school ____. ^She^ will ^give^ you ^advice^.
Người tư vấn là **counsellor**. || If you feel worried, talk to the school *counsellor<____*. ^She^ will ^give^ you ^advice^.`,
    dap: 'counsellor | assignment | distraction | mood',
    vi: 'Câu sau có **She** nên cần từ chỉ người: **counsellor**.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Sleep and exercise come first for me. Health is my top ____.**`,
    buoc: `Sleep and exercise come first for me. Health is my top ____.
Come first: đứng hàng đầu. || Sleep and exercise ^come^ ^first^ for me. Health is my ^top^ ____.
Ưu tiên hàng đầu là **top priority**. || Sleep and exercise ^come^ ^first^ for me. Health is my ^top^ *priority<____*.`,
    dap: 'priority | anxiety | due date | deadline',
    vi: '**top priority** là ưu tiên hàng đầu, hợp với **come first**.',
  },
];
