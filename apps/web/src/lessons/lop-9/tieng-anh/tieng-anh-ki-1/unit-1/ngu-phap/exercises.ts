import type { SentenceExercise } from '@/lib/english';

/** Unit 1, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Từ để hỏi trước to V',
    de: `Chọn câu viết lại đúng, nghĩa không đổi.
**I don’t know what I should buy as a souvenir.**`,
    buoc: `I don’t know what I should buy as a souvenir.
Hai vế cùng chủ ngữ I và có should nên rút gọn được. Bỏ chủ ngữ và should ở vế sau. || I don’t know ^what^ ~I~ ~should~ buy as a souvenir.
Giữ từ để hỏi, dùng **to buy** thay cho phần vừa bỏ. || I don’t know ^what^ *to* *buy* as a souvenir.`,
    dap: 'I don’t know what to buy as a souvenir. | I don’t know what buying as a souvenir. | I don’t know what buy as a souvenir. | I don’t know to buy what as a souvenir.',
    vi: 'Mẫu câu là từ để hỏi đứng trước **to V**. Không dùng V-ing hay động từ thiếu **to**, và từ để hỏi đứng trước **to**.',
  },
  {
    dang: 'Từ để hỏi trước to V',
    de: `Chọn cụm từ đúng điền vào chỗ trống.
**The artisan showed us ____ a clay pot.**`,
    buoc: `The artisan showed us ____ a clay pot.
Showed us: chỉ cho chúng tôi cách làm. Chỗ trống cần từ để hỏi và một động từ. || The artisan ^showed^ ^us^ ____ a clay pot.
Chỉ cách làm dùng **how to make**. || The artisan ^showed^ ^us^ *how to make<____* a clay pot.`,
    dap: 'how to make | how making | how make | to how make',
    vi: 'Sau **how** là **to V**: **show somebody how to do something** (chỉ cho ai cách làm việc gì).',
  },
  {
    dang: 'Từ để hỏi trước to V',
    de: `Chọn câu viết lại đúng, nghĩa không đổi.
**Could you tell me where I should park my bike?**`,
    buoc: `Could you tell me where I should park my bike?
Bỏ chủ ngữ và should ở vế sau. || Could you tell me ^where^ ~I~ ~should~ park my bike?
Giữ từ để hỏi, dùng **to park**. || Could you tell me ^where^ *to* *park* my bike?`,
    dap: 'Could you tell me where to park my bike? | Could you tell me where parking my bike? | Could you tell me to park where my bike? | Could you tell me where park my bike?',
    vi: '**where I should park** rút gọn thành **where to park**.',
  },
  {
    dang: 'Cụm động từ',
    de: `Chọn cụm động từ đúng điền vào chỗ trống.
**They ____ their pottery skills from generation to generation.**`,
    buoc: `They ____ their pottery skills from generation to generation.
Dấu hiệu: từ thế hệ này sang thế hệ khác. || They ____ their pottery skills ^from^ ^generation^ ^to^ ^generation^.
Truyền lại cho đời sau là **pass down**. || They *pass down<____* their pottery skills ^from^ ^generation^ ^to^ ^generation^.`,
    dap: 'pass down | run out of | close down | look around',
    vi: '**pass down** (hoặc **hand down**) nghĩa là truyền lại. **run out of** là hết, **close down** là đóng cửa hẳn, **look around** là đi xem quanh.',
  },
  {
    dang: 'Cụm động từ',
    de: `Chọn câu có nghĩa gần nhất với câu đã cho.
**The old workshop stopped its business last year.**`,
    buoc: `The old workshop stopped its business last year.
Tìm cụm cần thay: ngừng kinh doanh. || The old workshop ^stopped^ ^its^ ^business^ last year.
Ngừng kinh doanh là **close down**, quá khứ là **closed down**. || The old workshop *closed down<stopped* ~its~ ~business~ last year.
Câu hoàn chỉnh. || The old workshop *closed down* last year.`,
    dap: 'The old workshop closed down last year. | The old workshop got on with last year. | The old workshop came back last year. | The old workshop looked around last year.',
    vi: '**close down** là ngừng hoạt động hẳn. **come back** là quay lại, trái nghĩa. **get on with** là hòa thuận với ai, **look around** là đi xem quanh.',
  },
];
