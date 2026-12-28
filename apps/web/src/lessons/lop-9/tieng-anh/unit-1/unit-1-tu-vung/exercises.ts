import type { SentenceExercise } from '@/lib/english';

/** Unit 1, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**The ____ takes away our rubbish every evening.**`,
    buoc: `The ____ takes away our rubbish every evening.
Tìm dấu hiệu: người này mang rác đi. || The ____ ^takes^ ^away^ our ^rubbish^ every evening.
Người thu gom rác là **garbage collector**. || The *garbage collector<____* ^takes^ ^away^ our ^rubbish^ every evening.`,
    dap: 'garbage collector | electrician | firefighter | artisan',
    vi: '**garbage collector** là người thu gom rác. **electrician** sửa điện, **firefighter** chữa cháy, **artisan** làm đồ thủ công.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**My grandfather is an ____ who makes bamboo baskets by hand.**`,
    buoc: `My grandfather is an ____ who makes bamboo baskets by hand.
Tìm dấu hiệu: ông làm giỏ tre bằng tay. || My grandfather is an ____ who ^makes^ bamboo baskets ^by^ ^hand^.
Người làm đồ thủ công là **artisan**, bắt đầu bằng nguyên âm nên đi với an. || My grandfather is an *artisan<____* who ^makes^ bamboo baskets ^by^ ^hand^.`,
    dap: 'artisan | electrician | officer | engineer',
    vi: 'Chỉ **artisan** là người làm đồ thủ công bằng tay. Ba từ kia cũng đi được với **an** nhưng sai nghĩa.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **special**.
**Lotus tea is a ____ of this area.**`,
    buoc: `Lotus tea is a ____ of this area.
Trước chỗ trống có mạo từ, sau có of: cần một danh từ. || Lotus tea is ^a^ ____ ^of^ this area.
Danh từ của **special** là **speciality** (đặc sản). || Lotus tea is ^a^ *speciality<____* ^of^ this area.`,
    dap: 'speciality | special | specially | specialise',
    vi: 'Sau **a** và trước **of** phải là danh từ: **speciality**. **special** là tính từ, **specially** là trạng từ, **specialise** là động từ.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**We need to ____ this old craft so that our children can learn it.**`,
    buoc: `We need to ____ this old craft so that our children can learn it.
Sau need to là động từ. Mục đích: để con cháu còn học được nghề. || We ^need^ ^to^ ____ this old craft so that our ^children^ can ^learn^ it.
Động từ mang nghĩa giữ gìn là **preserve**. || We ^need^ ^to^ *preserve<____* this old craft so that our ^children^ can ^learn^ it.`,
    dap: 'preserve | forget | deliver | replace',
    vi: 'Muốn con cháu học được nghề thì phải giữ gìn nó: **preserve**. **forget** (quên), **deliver** (giao hàng), **replace** (thay thế) trái với mục đích của câu.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Our town has good sports ____, such as a pool and a football pitch.**`,
    buoc: `Our town has good sports ____, such as a pool and a football pitch.
Hồ bơi và sân bóng là ví dụ cho từ cần tìm. || Our town has good sports ____, ^such^ ^as^ a ^pool^ and a ^football^ ^pitch^.
Cơ sở vật chất phục vụ mọi người là **facilities**. || Our town has good sports *facilities<____*, ^such^ ^as^ a ^pool^ and a ^football^ ^pitch^.`,
    dap: 'facilities | fragrances | suburbs | handicrafts',
    vi: '**sports facilities** là cơ sở thể thao như hồ bơi, sân bóng. Ba từ còn lại nghĩa là hương thơm, vùng ngoại ô, đồ thủ công.',
  },
];
