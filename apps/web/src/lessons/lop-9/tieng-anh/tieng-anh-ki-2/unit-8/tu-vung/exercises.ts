import type { SentenceExercise } from '@/lib/english';

/** Unit 8, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Flights, hotel and meals are all included in our ____.**`,
    buoc: `Flights, hotel and meals are all included in our ____.
Vé máy bay, khách sạn, bữa ăn đều đã gồm: trọn gói. || Flights, hotel and meals are ^all^ ^included^ in our ____.
Kì nghỉ trọn gói là **package holiday**. || Flights, hotel and meals are ^all^ ^included^ in our *package holiday<____*.`,
    dap: 'package holiday | self-guided tour | brochure | low season',
    vi: '**package holiday** đã gồm mọi dịch vụ. Với **self-guided tour**, khách tự đi và tự lo.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **tour**.
**____ brings many jobs to people in this area.**`,
    buoc: `____ brings many jobs to people in this area.
Chủ ngữ số ít, không có mạo từ, động từ brings. || ____ ^brings^ many ^jobs^ to people in this area.
Ngành du lịch là **tourism**, danh từ không đếm được. || *Tourism<____* ^brings^ many ^jobs^ to people in this area.`,
    dap: 'Tourism | Tourist | Tourists | Touring',
    vi: '**tourism** (ngành du lịch) không cần mạo từ. **Tourist** đếm được nên phải có **a** hoặc **the**; **Tourists** không đi với **brings**.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Hotel rooms are much cheaper in the ____ because there are fewer visitors.**`,
    buoc: `Hotel rooms are much cheaper in the ____ because there are fewer visitors.
Rẻ hơn và ít khách hơn. || Hotel rooms are much ^cheaper^ in the ____ because there are ^fewer^ ^visitors^.
Mùa vắng khách là **low season**. || Hotel rooms are much ^cheaper^ in the *low season<____* because there are ^fewer^ ^visitors^.`,
    dap: 'low season | high season | peak season | rush hour',
    vi: 'Ít khách, giá rẻ là **low season**. **high season** và **peak season** đều là mùa đông khách.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**We stayed with a local family and cooked with them. The ____ was fun.**`,
    buoc: `We stayed with a local family and cooked with them. The ____ was fun.
Ở và nấu ăn cùng gia đình người địa phương. || We ^stayed^ ^with^ a ^local^ ^family^ and cooked with them. The ____ was fun.
Hình thức ở cùng nhà dân là **homestay**. || We ^stayed^ ^with^ a ^local^ ^family^ and cooked with them. The *homestay<____* was fun.`,
    dap: 'homestay | cruise | agency | flight',
    vi: '**homestay** là ở cùng nhà dân. **cruise** là chuyến đi bằng tàu thủy, **agency** là công ty, **flight** là chuyến bay.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**According to our ____, we will visit the museum on day two.**`,
    buoc: `According to our ____, we will visit the museum on day two.
On day two: kế hoạch chia theo từng ngày. || ^According^ ^to^ our ____, we will visit the museum ^on^ ^day^ ^two^.
Lịch trình là **itinerary**. || ^According^ ^to^ our *itinerary<____*, we will visit the museum ^on^ ^day^ ^two^.`,
    dap: 'itinerary | souvenir | suitcase | passport',
    vi: '**itinerary** là lịch trình từng ngày. Các từ kia là quà lưu niệm, va li, hộ chiếu.',
  },
];
