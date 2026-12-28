import type { SentenceExercise } from '@/lib/english';

/** Unit 8, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Nối câu với đại từ quan hệ',
    de: `Chọn câu nối đúng.
**The guide was friendly. He showed us around.**`,
    buoc: `The guide was friendly. He showed us around.
He ở câu sau chính là the guide ở câu trước, là người. || ^The^ ^guide^ was friendly. ^He^ showed us around.
Thay He bằng **who**, đặt cả mệnh đề ngay sau the guide. || ^The^ ^guide^ *who<He* showed us around was friendly.`,
    dap: 'The guide who showed us around was friendly. | The guide which showed us around was friendly. | The guide who he showed us around was friendly. | The guide was friendly who showed us around.',
    vi: 'Thay người dùng **who**. Đã có **who** thì bỏ **he**, và mệnh đề phải đứng ngay sau **the guide**.',
  },
  {
    dang: 'Chọn đại từ quan hệ',
    de: `Chọn từ đúng điền vào chỗ trống.
**We took the bus ____ goes along the coast.**`,
    buoc: `We took the bus ____ goes along the coast.
Danh từ đứng trước là the bus, một vật. || We took ^the^ ^bus^ ____ goes along the coast.
Thay vật dùng **which**. || We took ^the^ ^bus^ *which<____* goes along the coast.`,
    dap: 'which | who | whose | where',
    vi: '**the bus** là vật và chỗ trống làm chủ ngữ của **goes** nên dùng **which**.',
  },
  {
    dang: 'Chọn đại từ quan hệ',
    de: `Chọn từ đúng điền vào chỗ trống.
**I met a tourist ____ bag was stolen.**`,
    buoc: `I met a tourist ____ bag was stolen.
Sau chỗ trống là danh từ bag không có mạo từ. || I met ^a^ ^tourist^ ____ ^bag^ was stolen.
Túi của người khách: quan hệ sở hữu, dùng **whose**. || I met ^a^ ^tourist^ *whose<____* ^bag^ was stolen.`,
    dap: 'whose | who | which | who’s',
    vi: '**whose bag** nghĩa là túi của người đó. **who’s** là viết tắt của **who is** hoặc **who has**.',
  },
  {
    dang: 'Nối câu với đại từ quan hệ',
    de: `Chọn câu nối đúng.
**That is the family. Their homestay won a prize.**`,
    buoc: `That is the family. Their homestay won a prize.
Their homestay: nhà của gia đình đó, quan hệ sở hữu. || That is ^the^ ^family^. ^Their^ homestay won a prize.
Thay Their bằng **whose**, nối liền hai câu. || That is ^the^ ^family^ *whose<Their* homestay won a prize.`,
    dap: 'That is the family whose homestay won a prize. | That is the family who homestay won a prize. | That is the family whose their homestay won a prize. | That is the family which homestay won a prize.',
    vi: '**whose** thay cho **their** nên không viết cả hai từ.',
  },
  {
    dang: 'Tìm và sửa lỗi',
    de: `Câu sau có một lỗi. Chọn cách sửa đúng.
**The brochure who I read has beautiful photos.**`,
    buoc: `The brochure who I read has beautiful photos.
Danh từ đứng trước là the brochure, một vật. || ^The^ ^brochure^ ~who~ I read has beautiful photos.
Thay vật dùng **which**. || ^The^ ^brochure^ *which* I read has beautiful photos.`,
    dap: 'đổi who thành which | đổi who thành whose | đổi has thành have | đổi read thành reads',
    vi: '**brochure** là vật nên dùng **which**. **has** đúng vì chủ ngữ **the brochure** số ít.',
  },
];
