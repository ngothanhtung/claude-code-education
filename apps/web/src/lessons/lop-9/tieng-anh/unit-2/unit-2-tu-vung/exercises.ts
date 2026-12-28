import type { SentenceExercise } from '@/lib/english';

/** Unit 2, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**The bus was so ____ that I had to stand all the way.**`,
    buoc: `The bus was so ____ that I had to stand all the way.
Tôi phải đứng suốt đường đi vì xe rất đông. || The bus was so ____ that I ^had^ ^to^ ^stand^ all the way.
Chật kín người là **packed**. || The bus was so *packed<____* that I ^had^ ^to^ ^stand^ all the way.`,
    dap: 'packed | liveable | empty | quiet',
    vi: 'Phải đứng vì xe chật kín: **packed**. **empty** là vắng, trái nghĩa. **liveable** dùng cho nơi ở.',
  },
  {
    dang: 'Kết hợp từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**I leave home at six to avoid the rush ____.**`,
    buoc: `I leave home at six to avoid the rush ____.
Đi sớm để tránh lúc đông xe. Từ cần tìm đi cùng rush. || I leave home ^at^ ^six^ to ^avoid^ the ^rush^ ____.
**rush hour** là giờ cao điểm. || I leave home ^at^ ^six^ to ^avoid^ the ^rush^ *hour<____*.`,
    dap: 'hour | time | day | minute',
    vi: 'Cụm cố định là **rush hour**. Các từ kia cũng chỉ thời gian nhưng không ghép với **rush** theo nghĩa giờ cao điểm.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **entertain**.
**Young people move to big cities for jobs and ____.**`,
    buoc: `Young people move to big cities for jobs and ____.
And nối hai từ cùng loại: jobs là danh từ. || Young people move to big cities for ^jobs^ ^and^ ____.
Danh từ của **entertain** là **entertainment**. || Young people move to big cities for ^jobs^ ^and^ *entertainment<____*.`,
    dap: 'entertainment | entertain | entertaining | entertained',
    vi: 'Song song với danh từ **jobs** phải là danh từ **entertainment**. **entertaining** là tính từ (thú vị), **entertained** là dạng quá khứ.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**With clean air and many parks, Da Lat is a very ____ city.**`,
    buoc: `With clean air and many parks, Da Lat is a very ____ city.
Không khí sạch, nhiều công viên: những điều tốt cho người dân. || With ^clean^ ^air^ and many ^parks^, Da Lat is a very ____ city.
Thành phố đáng sống là **liveable** city. || With ^clean^ ^air^ and many ^parks^, Da Lat is a very *liveable<____* city.`,
    dap: 'liveable | congested | polluted | dusty',
    vi: 'Các dấu hiệu đều tích cực nên chọn **liveable**. Ba từ kia tiêu cực: tắc nghẽn, ô nhiễm, nhiều bụi.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**There is a lot of noise and dust from the ____ next to our school.**`,
    buoc: `There is a lot of noise and dust from the ____ next to our school.
Nơi gây ra tiếng ồn và bụi. || There is a lot of ^noise^ and ^dust^ from the ____ next to our school.
Công trường xây dựng là **construction site**. || There is a lot of ^noise^ and ^dust^ from the *construction site<____* next to our school.`,
    dap: 'construction site | art gallery | public library | leftover',
    vi: '**construction site** gây ồn và bụi. Phòng tranh, thư viện là nơi yên tĩnh, còn **leftover** là thức ăn thừa.',
  },
];
