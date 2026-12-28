import type { SentenceExercise } from '@/lib/english';

/** Unit 11, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'suggest và V-ing',
    de: `Chọn câu tường thuật đúng.
**“Let’s buy a new printer,” said Nam.**`,
    buoc: `“Let’s buy a new printer,” said Nam.
Let’s: rủ cùng làm. Chủ ngữ và động từ tường thuật lên trước: **Nam suggested**. || Nam *suggested<said* ~let’s~ buy a new printer.
Sau suggest dùng V-ing: **buying**. || Nam *suggested* *buying<buy* a new printer.`,
    dap: 'Nam suggested buying a new printer. | Nam suggested to buy a new printer. | Nam suggested buy a new printer. | Nam suggested us to buy a new printer.',
    vi: 'Rủ cùng làm: **suggest** và V-ing. Không dùng **suggest to do** hay **suggest somebody to do**.',
  },
  {
    dang: 'Mệnh đề với should',
    de: `Chọn câu tường thuật đúng.
**“You should charge your smartwatch,” Mum said to me.**`,
    buoc: `“You should charge your smartwatch,” Mum said to me.
Lời khuyên: đưa **Mum suggested that** lên trước. || Mum *suggested<said* *that* you should charge your smartwatch.
Đổi ngôi: you thành **I**, your thành **my**. Giữ should. || Mum *suggested* *that* *I<you* should charge *my<your* smartwatch.`,
    dap: 'Mum suggested that I should charge my smartwatch. | Mum suggested that I charging my smartwatch. | Mum suggested me to charge my smartwatch. | Mum suggested that you should charge your smartwatch.',
    vi: 'Sau **that** là mệnh đề có **should**. Người nghe là **me** nên đổi thành **I** và **my**.',
  },
  {
    dang: 'Dạng của động từ',
    de: `Chọn dạng đúng của động từ **turn**.
**The engineer recommended ____ off the device at night.**`,
    buoc: `The engineer recommended ____ off the device at night.
Động từ đứng trước là recommend, không có tân ngữ chỉ người. || The engineer ^recommended^ ____ off the device at night.
**recommend** đi với V-ing: **turning**. || The engineer ^recommended^ *turning<____* off the device at night.`,
    dap: 'turning | to turn | turn | turned',
    vi: '**recommend doing something**: khuyên nên làm gì.',
  },
  {
    dang: 'advise somebody to do',
    de: `Chọn dạng đúng điền vào chỗ trống.
**The doctor advised him ____ too much time on his phone.**`,
    buoc: `The doctor advised him ____ too much time on his phone.
Sau advise có tân ngữ chỉ người him. || The doctor ^advised^ ^him^ ____ too much time on his phone.
Có tân ngữ thì dùng to V; khuyên không nên thì thêm **not** ở trước. || The doctor ^advised^ ^him^ *not to spend<____* too much time on his phone.`,
    dap: 'not to spend | not spending | don’t spend | to not spending',
    vi: '**advise somebody not to do something**: khuyên ai không nên làm gì.',
  },
  {
    dang: 'Viết lại câu',
    de: `Chọn câu viết lại đúng, nghĩa không đổi.
**Lan suggested going to the electronics shop.**`,
    buoc: `Lan suggested going to the electronics shop.
Going nghĩa là cả nhóm cùng đi. || Lan suggested ^going^ to the electronics shop.
Đổi sang mệnh đề: thêm **that we should**, động từ về nguyên mẫu. || Lan suggested *that* *we* *should* *go<going* to the electronics shop.`,
    dap: 'Lan suggested that we should go to the electronics shop. | Lan suggested that we should going to the electronics shop. | Lan suggested us going to the electronics shop. | Lan suggested that we to go to the electronics shop.',
    vi: '**suggest** và V-ing đổi sang **suggest that we should** và động từ nguyên mẫu.',
  },
];
