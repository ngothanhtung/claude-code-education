import type { SentenceExercise } from '@/lib/english';

/** Unit 3, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Chọn động từ khuyết thiếu',
    de: `Mẹ cho phép em đi chơi khi đã làm xong bài. Chọn từ đúng.
**If you finish your homework early, you ____ play badminton.**`,
    buoc: `If you finish your homework early, you ____ play badminton.
Vế if ở hiện tại đơn: câu điều kiện loại 1. || ^If^ you ^finish^ your homework early, you ____ play badminton.
Cho phép làm gì thì dùng **can**. || ^If^ you ^finish^ your homework early, you *can<____* play badminton.`,
    dap: 'can | must | mustn’t | needn’t',
    vi: 'Cho phép thì dùng **can**. **must** là bắt buộc, **mustn’t** là cấm, **needn’t** là không cần.',
  },
  {
    dang: 'Chọn động từ khuyết thiếu',
    de: `Em khuyên bạn đang mệt. Chọn từ đúng.
**If you feel tired, you ____ go to bed earlier.**`,
    buoc: `If you feel tired, you ____ go to bed earlier.
Vế if ở hiện tại đơn, vế sau là lời khuyên. || ^If^ you ^feel^ ^tired^, you ____ go to bed earlier.
Lời khuyên dùng **should**. || ^If^ you ^feel^ ^tired^, you *should<____* go to bed earlier.`,
    dap: 'should | shouldn’t | might not | can’t',
    vi: 'Khuyên nên làm thì dùng **should**. Ba lựa chọn kia mang nghĩa phủ định, không hợp lời khuyên đi ngủ sớm.',
  },
  {
    dang: 'Chọn động từ khuyết thiếu',
    de: `Đây là điều kiện bắt buộc để vào phòng thi. Chọn từ đúng.
**If you want to enter the exam room, you ____ show your student card.**`,
    buoc: `If you want to enter the exam room, you ____ show your student card.
Quy định của phòng thi: bắt buộc. || ^If^ you ^want^ to enter the ^exam^ ^room^, you ____ show your student card.
Bắt buộc dùng **must**. || ^If^ you ^want^ to enter the ^exam^ ^room^, you *must<____* show your student card.`,
    dap: 'must | might | mustn’t | could',
    vi: 'Quy định bắt buộc dùng **must**. **might** và **could** chỉ khả năng, **mustn’t** là cấm.',
  },
  {
    dang: 'Viết lại câu',
    de: `Chọn câu viết lại đúng, nghĩa không đổi.
**Eat breakfast, or you may feel hungry in class.**`,
    buoc: `Eat breakfast, or you may feel hungry in class.
Or nghĩa là nếu không thì. Đổi thành vế if ở dạng phủ định. || Eat breakfast, ^or^ you may feel hungry in class.
Thêm **If you don’t** trước động từ, bỏ **or**. || *If* *you* *don’t* eat breakfast, you may feel hungry in class.`,
    dap: 'If you don’t eat breakfast, you may feel hungry in class. | If you eat breakfast, you may feel hungry in class. | If you won’t eat breakfast, you may feel hungry in class. | If you didn’t eat breakfast, you may feel hungry in class.',
    vi: 'Mệnh lệnh đi với **or** đổi thành **If you don’t**. Vế if dùng hiện tại đơn, không dùng **won’t** hay **didn’t**.',
  },
  {
    dang: 'Dạng của động từ',
    de: `Chọn dạng đúng của động từ **manage**.
**If Lan ____ her time well, she can join the music club.**`,
    buoc: `If Lan ____ her time well, she can join the music club.
Vế chính có can: câu điều kiện loại 1, vế if ở hiện tại đơn. || ^If^ ^Lan^ ____ her time well, she ^can^ join the music club.
Chủ ngữ Lan là ngôi thứ ba số ít nên động từ thêm s: **manages**. || ^If^ ^Lan^ *manages<____* her time well, she ^can^ join the music club.`,
    dap: 'manages | manage | will manage | managed',
    vi: 'Vế **if** dùng hiện tại đơn, không dùng **will**. Chủ ngữ **Lan** số ít nên động từ thêm s.',
  },
];
