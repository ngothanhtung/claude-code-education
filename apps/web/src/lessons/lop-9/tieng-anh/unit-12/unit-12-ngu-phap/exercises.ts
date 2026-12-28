import type { SentenceExercise } from '@/lib/english';

/** Unit 12, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Mệnh đề chỉ sự nhượng bộ',
    de: `Chọn câu nối đúng, dùng **although**.
**The job is demanding, but he loves it.**`,
    buoc: `The job is demanding, but he loves it.
But nối hai ý trái ngược. || The job is demanding, ^but^ he loves it.
Thêm **Although** ở đầu, bỏ but. || *Although* the job is demanding, ~but~ he loves it.
Câu hoàn chỉnh. || *Although* the job is demanding, he loves it.`,
    dap: 'Although the job is demanding, he loves it. | Although the job is demanding, but he loves it. | The job is demanding although he loves it so. | Because the job is demanding, he loves it.',
    vi: '**although** và **but** không đi cùng nhau trong một câu. **because** làm sai quan hệ nghĩa.',
  },
  {
    dang: 'Mệnh đề chỉ nguyên nhân',
    de: `Chọn từ đúng điền vào chỗ trống.
**She chose this career ____ she likes working with children.**`,
    buoc: `She chose this career ____ she likes working with children.
Vế sau là lí do của vế trước. || She ^chose^ this career ____ she ^likes^ working with children.
Chỉ nguyên nhân dùng **because**. || She ^chose^ this career *because<____* she ^likes^ working with children.`,
    dap: 'because | although | so | because of',
    vi: 'Thích làm việc với trẻ em là lí do chọn nghề: **because**. **because of** đi với danh từ, không đi với mệnh đề.',
  },
  {
    dang: 'Mệnh đề chỉ kết quả',
    de: `Chọn câu nối đúng, dùng **so … that**.
**The work was very repetitive. He got bored.**`,
    buoc: `The work was very repetitive. He got bored.
Câu sau là kết quả của câu trước. || The work was ^very^ ^repetitive^. He got bored.
Thay very bằng **so**, nối kết quả bằng **that**. || The work was *so<very* ^repetitive^ *that* he got bored.`,
    dap: 'The work was so repetitive that he got bored. | The work was very repetitive that he got bored. | The work was such repetitive that he got bored. | The work was so repetitive so that he got bored.',
    vi: 'Trước tính từ dùng **so**, không dùng **such**. Sau đó là **that** và mệnh đề chỉ kết quả.',
  },
  {
    dang: 'Mệnh đề chỉ kết quả',
    de: `Chọn câu viết lại đúng, nghĩa không đổi.
**Because Hoa practised every day, she became a good tailor.**`,
    buoc: `Because Hoa practised every day, she became a good tailor.
Vế có because là nguyên nhân, vế sau là kết quả. || ^Because^ Hoa practised every day, she became a good tailor.
Bỏ because, đặt **so** trước kết quả. || ~Because~ Hoa practised every day, *so* she became a good tailor.
Câu hoàn chỉnh. || Hoa practised every day, *so* she became a good tailor.`,
    dap: 'Hoa practised every day, so she became a good tailor. | Because Hoa practised every day, so she became a good tailor. | Hoa practised every day, although she became a good tailor. | Hoa became a good tailor, so she practised every day.',
    vi: 'Đã dùng **so** thì bỏ **because**. **so** đứng trước kết quả, không đứng trước nguyên nhân.',
  },
  {
    dang: 'Chọn liên từ',
    de: `Chọn từ đúng điền vào chỗ trống.
**____ he had little formal training, he became an excellent mechanic.**`,
    buoc: `____ he had little formal training, he became an excellent mechanic.
Ít được đào tạo nhưng vẫn giỏi: hai ý trái ngược. || ____ he had ^little^ formal ^training^, he became an ^excellent^ mechanic.
Đứng đầu câu, chỉ sự nhượng bộ: **Although**. || *Although<____* he had ^little^ formal ^training^, he became an ^excellent^ mechanic.`,
    dap: 'Although | Because | So | But',
    vi: 'Hai vế trái ngược nên dùng **Although**. **Because** chỉ nguyên nhân, **So** và **But** không mở đầu mệnh đề phụ.',
  },
];
