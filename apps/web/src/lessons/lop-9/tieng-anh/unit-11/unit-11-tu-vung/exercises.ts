import type { SentenceExercise } from '@/lib/english';

/** Unit 11, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**My mum uses an ____ to read novels on the bus.**`,
    buoc: `My mum uses an ____ to read novels on the bus.
Thiết bị dùng để đọc tiểu thuyết. || My mum uses an ____ ^to^ ^read^ ^novels^ on the bus.
Máy đọc sách điện tử là **e-reader**. || My mum uses an *e-reader<____* ^to^ ^read^ ^novels^ on the bus.`,
    dap: 'e-reader | electric fan | alarm clock | ink bottle',
    vi: '**e-reader** dùng để đọc sách. Quạt điện, đồng hồ báo thức, lọ mực không dùng để đọc.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **wire**.
**I like ____ headphones because there are no cables.**`,
    buoc: `I like ____ headphones because there are no cables.
Không có dây cáp, đứng trước danh từ nên cần tính từ. || I like ____ ^headphones^ because there are ^no^ ^cables^.
Không dây là **wireless**. || I like *wireless<____* ^headphones^ because there are ^no^ ^cables^.`,
    dap: 'wireless | wired | wiring | wires',
    vi: 'Hậu tố **less** nghĩa là không có: **wireless** là không dây. **wired** là có dây, trái nghĩa.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Electric wires are often made of ____ because it carries electricity well.**`,
    buoc: `Electric wires are often made of ____ because it carries electricity well.
Chất liệu dẫn điện tốt, dùng làm dây điện. || ^Electric^ ^wires^ are often ^made^ ^of^ ____ because it ^carries^ ^electricity^ well.
Đồng là **copper**. || ^Electric^ ^wires^ are often ^made^ ^of^ *copper<____* because it ^carries^ ^electricity^ well.`,
    dap: 'copper | rubber | plastic | cardboard',
    vi: 'Đồng dẫn điện tốt. Cao su, nhựa và bìa cứng không dẫn điện.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**This speaker is small and light. It is very ____.**`,
    buoc: `This speaker is small and light. It is very ____.
Nhỏ và nhẹ nên dễ mang đi. || This speaker is ^small^ and ^light^. It is very ____.
Dễ mang theo là **portable**. || This speaker is ^small^ and ^light^. It is very *portable<____*.`,
    dap: 'portable | heavy | virtual | fragrant',
    vi: '**portable** là dễ mang theo. **heavy** trái với **light**, **virtual** là ảo, **fragrant** là thơm.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**While we were at school, the ____ cleaned all the floors.**`,
    buoc: `While we were at school, the ____ cleaned all the floors.
Lau dọn sàn khi không có ai ở nhà. || While we ^were^ ^at^ ^school^, the ____ ^cleaned^ all the ^floors^.
Robot hút bụi là **robotic vacuum cleaner**. || While we ^were^ ^at^ ^school^, the *robotic vacuum cleaner<____* ^cleaned^ all the ^floors^.`,
    dap: 'robotic vacuum cleaner | portable music player | camcorder | smartwatch',
    vi: 'Chỉ **robotic vacuum cleaner** tự làm sạch sàn. Ba thiết bị kia để nghe nhạc, quay phim, xem giờ.',
  },
];
