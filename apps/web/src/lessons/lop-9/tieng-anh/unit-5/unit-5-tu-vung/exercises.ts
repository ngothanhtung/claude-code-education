import type { SentenceExercise } from '@/lib/english';

/** Unit 5, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Tính từ đuôi ed và ing',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**I called my teacher Mum by mistake. It was so ____!**`,
    buoc: `I called my teacher Mum by mistake. It was so ____!
Chủ ngữ It là sự việc, không phải người. || I called my teacher Mum ^by^ ^mistake^. ^It^ was so ____!
Sự việc gây cảm giác dùng đuôi ing: **embarrassing**. || I called my teacher Mum ^by^ ^mistake^. ^It^ was so *embarrassing<____*!`,
    dap: 'embarrassing | embarrassed | embarrass | embarrassment',
    vi: '**It** chỉ sự việc nên dùng **embarrassing**. **embarrassed** dùng cho người cảm thấy xấu hổ.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**We will never forget that trip. It was really ____.**`,
    buoc: `We will never forget that trip. It was really ____.
Never forget: không bao giờ quên. || We will ^never^ ^forget^ that trip. It was really ____.
Đáng nhớ là **memorable**. || We will ^never^ ^forget^ that trip. It was really *memorable<____*.`,
    dap: 'memorable | helpless | boring | unpleasant',
    vi: '**never forget** ứng với **memorable** (đáng nhớ). Ba từ kia không nói về việc nhớ lâu.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**The national park is famous for its ____, especially rare monkeys and birds.**`,
    buoc: `The national park is famous for its ____, especially rare monkeys and birds.
Ví dụ đi kèm là khỉ và chim: động vật. || The national park is famous for its ____, especially rare ^monkeys^ and ^birds^.
Hệ động vật là **fauna**. || The national park is famous for its *fauna<____*, especially rare ^monkeys^ and ^birds^.`,
    dap: 'fauna | flora | seabed | campus',
    vi: '**fauna** là động vật, **flora** là thực vật. **seabed** là đáy biển, **campus** là khuôn viên trường.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **confident**.
**Speaking in front of the class gave me more ____.**`,
    buoc: `Speaking in front of the class gave me more ____.
Gave me more: cho tôi thêm cái gì, cần danh từ. || Speaking in front of the class ^gave^ ^me^ ^more^ ____.
Danh từ của **confident** là **confidence**. || Speaking in front of the class ^gave^ ^me^ ^more^ *confidence<____*.`,
    dap: 'confidence | confident | confidently | confide',
    vi: 'Sau **gave me more** cần danh từ: **confidence**. **confident** là tính từ, **confidently** là trạng từ.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**We went ____ and saw many colourful fish near the coral reef.**`,
    buoc: `We went ____ and saw many colourful fish near the coral reef.
Sau went cần hoạt động đuôi ing, nơi có cá và san hô. || We ^went^ ____ and saw many colourful ^fish^ near the ^coral^ ^reef^.
Lặn có ống thở là **snorkelling**. || We ^went^ *snorkelling<____* and saw many colourful ^fish^ near the ^coral^ ^reef^.`,
    dap: 'snorkelling | camping | cycling | shopping',
    vi: 'Muốn nhìn thấy cá gần rạn san hô thì đi **snorkelling**. Ba hoạt động kia ở trên bờ.',
  },
];
