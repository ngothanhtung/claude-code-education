import type { SentenceExercise } from '@/lib/english';

/** Unit 9, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Ben speaks English and Vietnamese equally well. He is ____.**`,
    buoc: `Ben speaks English and Vietnamese equally well. He is ____.
Nói giỏi như nhau hai thứ tiếng. || Ben speaks ^English^ ^and^ ^Vietnamese^ ^equally^ ^well^. He is ____.
Nói được hai thứ tiếng là **bilingual**. || Ben speaks ^English^ ^and^ ^Vietnamese^ ^equally^ ^well^. He is *bilingual<____*.`,
    dap: 'bilingual | standard | official | borrowed',
    vi: '**bilingual** là song ngữ, dùng cho người. Ba từ kia là chuẩn, chính thức, được mượn.',
  },
  {
    dang: 'Cụm động từ',
    de: `Chọn cụm động từ đúng điền vào chỗ trống.
**If you don’t know a word, ____ it ____ in a dictionary.**`,
    buoc: `If you don’t know a word, ____ it ____ in a dictionary.
Không biết từ, dùng từ điển. || If you ^don’t^ ^know^ a word, ____ it ____ in a ^dictionary^.
Tra từ là **look up**; đại từ it đứng giữa động từ và **up**. || If you ^don’t^ ^know^ a word, *look<____* it *up<____* in a ^dictionary^.`,
    dap: 'look … up | pick … up | go … over | give … up',
    vi: '**look up** là tra cứu. **pick up** là học được tự nhiên, **go over** là ôn lại, **give up** là từ bỏ.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **translate**.
**This is a good ____ of a famous English poem.**`,
    buoc: `This is a good ____ of a famous English poem.
Sau a good và trước of cần danh từ. || This is ^a^ ^good^ ____ ^of^ a famous English poem.
Bản dịch là **translation**. || This is ^a^ ^good^ *translation<____* ^of^ a famous English poem.`,
    dap: 'translation | translator | translate | translated',
    vi: '**translation** là bản dịch. **translator** là người dịch, không hợp với **This** và **of a poem**.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**She speaks Spanish without stopping to think. She is ____ in Spanish.**`,
    buoc: `She speaks Spanish without stopping to think. She is ____ in Spanish.
Nói không cần dừng lại để nghĩ. || She speaks Spanish ^without^ ^stopping^ to think. She is ____ ^in^ Spanish.
Trôi chảy là **fluent**, đi với giới từ in. || She speaks Spanish ^without^ ^stopping^ to think. She is *fluent<____* ^in^ Spanish.`,
    dap: 'fluent | weak | official | nervous',
    vi: '**be fluent in** một ngôn ngữ: nói trôi chảy. **weak in** là kém, trái nghĩa.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**The English word piano is ____ from Italian.**`,
    buoc: `The English word piano is ____ from Italian.
Từ này có gốc tiếng Ý, sau chỗ trống là from. || The English word piano is ____ ^from^ ^Italian^.
Được mượn từ là **borrowed from**. || The English word piano is *borrowed<____* ^from^ ^Italian^.`,
    dap: 'borrowed | consisted | looked up | established',
    vi: '**be borrowed from** là được mượn từ. **consist** đi với **of**, không đi với **from**.',
  },
];
