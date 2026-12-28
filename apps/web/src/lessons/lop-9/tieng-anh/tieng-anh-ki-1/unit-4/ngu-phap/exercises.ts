import type { SentenceExercise } from '@/lib/english';

/** Unit 4, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Quá khứ tiếp diễn',
    de: `Chọn dạng đúng của động từ **watch**.
**At eight o’clock last night, we ____ a film about old Ha Noi.**`,
    buoc: `At eight o’clock last night, we ____ a film about old Ha Noi.
Có một thời điểm xác định trong quá khứ. || ^At^ ^eight^ ^o’clock^ ^last^ ^night^, we ____ a film about old Ha Noi.
Hành động đang diễn ra lúc đó: quá khứ tiếp diễn. Chủ ngữ we đi với **were**. || ^At^ ^eight^ ^o’clock^ ^last^ ^night^, we *were watching<____* a film about old Ha Noi.`,
    dap: 'were watching | was watching | are watching | watch',
    vi: 'Thời điểm cụ thể trong quá khứ dùng quá khứ tiếp diễn. **we** đi với **were**.',
  },
  {
    dang: 'When và while',
    de: `Chọn dạng đúng của động từ **ring**.
**My grandma was telling a story when the phone ____.**`,
    buoc: `My grandma was telling a story when the phone ____.
Hành động dài đang diễn ra: was telling. || My grandma ^was^ ^telling^ a story ^when^ the phone ____.
Hành động ngắn xen vào chia quá khứ đơn: **rang**. || My grandma ^was^ ^telling^ a story ^when^ the phone *rang<____*.`,
    dap: 'rang | was ringing | rings | has rung',
    vi: 'Hành động ngắn xen vào hành động đang diễn ra dùng quá khứ đơn: **rang**.',
  },
  {
    dang: 'When và while',
    de: `Chọn cách nối đúng hai câu, dùng **while**.
**We were visiting the temple. It started to rain.**`,
    buoc: `We were visiting the temple. It started to rain.
Hành động dài đi sau **while**. || We ^were^ ^visiting^ the temple. It started to rain.
Thêm **while** trước hành động dài, nối hai vế bằng dấu phẩy. || *While* we ^were^ ^visiting^ the temple, it started to rain.`,
    dap: 'While we were visiting the temple, it started to rain. | While we visited the temple, it was starting to rain. | While it started to rain, we visited the temple. | While we are visiting the temple, it started to rain.',
    vi: 'Sau **while** là hành động dài ở quá khứ tiếp diễn, hành động ngắn ở quá khứ đơn.',
  },
  {
    dang: 'Câu ước với wish',
    de: `Chọn câu ước đúng với tình huống.
**I don’t live in an ancient town.** (Em muốn điều ngược lại.)`,
    buoc: `I don’t live in an ancient town.
Sự thật ở hiện tại, dạng phủ định. || I ^don’t^ ^live^ in an ancient town.
Ước điều ngược lại: thêm **I wish**, chuyển thành khẳng định. || *I* *wish* I live in an ancient town.
Lùi động từ về quá khứ đơn: **lived**. || *I* *wish* I *lived<live* in an ancient town.`,
    dap: 'I wish I lived in an ancient town. | I wish I live in an ancient town. | I wish I didn’t live in an ancient town. | I wish I will live in an ancient town.',
    vi: 'Ước trái với hiện tại dùng **wish** và quá khứ đơn, ý ngược với sự thật.',
  },
  {
    dang: 'Câu ước với wish',
    de: `Chọn câu ước đúng với tình huống.
**My grandfather is not here with us.** (Em muốn điều ngược lại.)`,
    buoc: `My grandfather is not here with us.
Sự thật ở hiện tại, có động từ to be. || My grandfather ^is^ ^not^ here with us.
Ước điều ngược lại: thêm **I wish**, bỏ not. || *I* *wish* my grandfather ^is^ ~not~ here with us.
Sau wish dùng **were** cho mọi ngôi. || *I* *wish* my grandfather *were<is* here with us.`,
    dap: 'I wish my grandfather were here with us. | I wish my grandfather is here with us. | I wish my grandfather weren’t here with us. | I wish my grandfather will be here with us.',
    vi: 'Sau **wish** động từ **to be** thường dùng **were** cho mọi ngôi.',
  },
];
