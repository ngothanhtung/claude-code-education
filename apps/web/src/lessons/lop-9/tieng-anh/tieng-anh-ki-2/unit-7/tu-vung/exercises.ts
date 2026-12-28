import type { SentenceExercise } from '@/lib/english';

/** Unit 7, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**The festival is held every year. It is an ____ event.**`,
    buoc: `The festival is held every year. It is an ____ event.
Every year: mỗi năm một lần. || The festival is held ^every^ ^year^. It is an ____ event.
Hằng năm là **annual**. || The festival is held ^every^ ^year^. It is an *annual<____* event.`,
    dap: 'annual | urgent | unpleasant | ancient',
    vi: '**annual** nghĩa là diễn ra mỗi năm một lần. **urgent** là khẩn cấp, **unpleasant** là khó chịu, **ancient** là cổ xưa.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **explore**.
**A famous ____ discovered this cave in 1991.**`,
    buoc: `A famous ____ discovered this cave in 1991.
Chủ ngữ của discovered phải là người. || A famous ____ ^discovered^ this cave in 1991.
Người đi khám phá là **explorer**. || A famous *explorer<____* ^discovered^ this cave in 1991.`,
    dap: 'explorer | exploration | explore | exploring',
    vi: 'Cần danh từ chỉ người: **explorer**. **exploration** là việc thám hiểm, không thể tự phát hiện ra hang.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**You cannot enter the reserve without a ____ from the park office.**`,
    buoc: `You cannot enter the reserve without a ____ from the park office.
Phải có thứ này do văn phòng cấp mới được vào. || You ^cannot^ ^enter^ the reserve ^without^ a ____ from the park ^office^.
Giấy phép là **permit**. || You ^cannot^ ^enter^ the reserve ^without^ a *permit<____* from the park ^office^.`,
    dap: 'permit | peak | landscape | paradise',
    vi: '**permit** là giấy phép. Các từ kia là đỉnh núi, phong cảnh, thiên đường.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**____ tourism protects nature for the future.**`,
    buoc: `____ tourism protects nature for the future.
Du lịch bảo vệ thiên nhiên cho tương lai. || ____ tourism ^protects^ ^nature^ for the ^future^.
Bền vững là **sustainable**. || *Sustainable<____* tourism ^protects^ ^nature^ for the ^future^.`,
    dap: 'Sustainable | Crowded | Harmful | Urgent',
    vi: '**sustainable tourism** là du lịch bền vững. **crowded** và **harmful** gây hại cho thiên nhiên, **urgent** không ghép với **tourism**.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**It took us two days to climb to the ____ of the mountain.**`,
    buoc: `It took us two days to climb to the ____ of the mountain.
Leo lên và of the mountain: một phần của ngọn núi. || It took us two days to ^climb^ to the ____ of the ^mountain^.
Đỉnh núi là **peak**. || It took us two days to ^climb^ to the *peak<____* of the ^mountain^.`,
    dap: 'peak | seabed | access | permit',
    vi: '**peak** là đỉnh núi. **seabed** là đáy biển, **access** là lối vào, **permit** là giấy phép.',
  },
];
