import type { SentenceExercise } from '@/lib/english';

/** Unit 5, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'for và since',
    de: `Chọn từ đúng điền vào chỗ trống.
**My sister has learned to dance ____ 2022.**`,
    buoc: `My sister has learned to dance ____ 2022.
2022 là một mốc thời gian. || My sister ^has^ ^learned^ to dance ____ ^2022^.
Trước mốc thời gian dùng **since**. || My sister ^has^ ^learned^ to dance *since<____* ^2022^.`,
    dap: 'since | for | in | ago',
    vi: '**since** đi với mốc thời gian, **for** đi với khoảng thời gian. **in 2022** đi với quá khứ đơn, không đi với hiện tại hoàn thành.',
  },
  {
    dang: 'Dạng của động từ',
    de: `Chọn dạng đúng của động từ **see**.
**I ____ never ____ such a beautiful coral reef before.**`,
    buoc: `I ____ never ____ such a beautiful coral reef before.
Never và before: trải nghiệm từ trước tới nay. || I ____ ^never^ ____ such a beautiful coral reef ^before^.
Chủ ngữ I đi với **have**, động từ see ở dạng V3 là **seen**. || I *have<____* ^never^ *seen<____* such a beautiful coral reef ^before^.`,
    dap: 'have … seen | have … saw | has … seen | am … seeing',
    vi: 'Hiện tại hoàn thành: **have** và V3. V3 của **see** là **seen**, còn **saw** là quá khứ đơn.',
  },
  {
    dang: 'Viết lại câu',
    de: `Chọn câu viết lại đúng, nghĩa không đổi.
**I have never eaten this dish before.**`,
    buoc: `I have never eaten this dish before.
Chưa từng ăn trước đây, tức là lần này là lần đầu. || I have ^never^ eaten this dish ^before^.
Mở đầu bằng **This is the first time**, bỏ never và before. || *This* *is* *the* *first* *time* I have eaten this dish.`,
    dap: 'This is the first time I have eaten this dish. | This is the first time I ate this dish. | This is the first time I eat this dish. | This is the first time I haven’t eaten this dish.',
    vi: 'Sau **This is the first time** dùng hiện tại hoàn thành ở dạng khẳng định.',
  },
  {
    dang: 'for và since',
    de: `Chọn câu viết lại đúng, nghĩa không đổi.
**He started working here five years ago.**`,
    buoc: `He started working here five years ago.
Bắt đầu 5 năm trước và nay vẫn làm. || He ^started^ working here ^five^ ^years^ ^ago^.
Việc còn kéo dài: đổi sang hiện tại hoàn thành. || He *has* *worked<working* here five years ~ago~.
Khoảng thời gian đi với **for**, bỏ ago. || He *has* *worked* here *for* five years.`,
    dap: 'He has worked here for five years. | He has worked here since five years. | He worked here for five years ago. | He has worked here five years ago.',
    vi: 'Khoảng thời gian đi với **for**. **ago** không dùng với hiện tại hoàn thành.',
  },
  {
    dang: 'been và gone',
    de: `Chọn từ đúng điền vào chỗ trống.
**Nam is not at home. He has ____ to the campsite.**`,
    buoc: `Nam is not at home. He has ____ to the campsite.
Nam không có ở nhà: đã đi và chưa về. || Nam ^is^ ^not^ ^at^ ^home^. He ^has^ ____ to the campsite.
Đã đi, chưa về dùng **gone to**. || Nam ^is^ ^not^ ^at^ ^home^. He ^has^ *gone<____* to the campsite.`,
    dap: 'gone | been | went | go',
    vi: '**has gone to**: đã đi, chưa về. **has been to**: đã từng đến và đã về. **went** không đứng sau **has**.',
  },
];
