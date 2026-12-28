import type { SentenceExercise } from '@/lib/english';

/** Unit 2, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'So sánh kép',
    de: `Chọn câu nối đúng hai câu đã cho.
**The city gets bigger. The traffic gets worse.**`,
    buoc: `The city gets bigger. The traffic gets worse.
Tìm hai so sánh hơn cùng thay đổi. || The city gets ^bigger^. The traffic gets ^worse^.
Đưa mỗi so sánh hơn lên đầu vế của nó, thêm **the**. || *The* ^bigger^ the city gets, *the* ^worse^ the traffic gets.`,
    dap: 'The bigger the city gets, the worse the traffic gets. | The city gets bigger, the traffic gets the worse. | Bigger the city gets, worse the traffic gets. | The bigger gets the city, the worse gets traffic.',
    vi: 'Mỗi vế đều có **the** và so sánh hơn đứng đầu, rồi đến chủ ngữ và động từ theo trật tự thường.',
  },
  {
    dang: 'So sánh kép',
    de: `Chọn cụm từ đúng điền vào chỗ trống.
**The more modern a city is, ____ life there becomes.**`,
    buoc: `The more modern a city is, ____ life there becomes.
Vế đầu có the more modern: đây là so sánh kép. || ^The^ ^more^ ^modern^ a city is, ____ life there becomes.
Expensive là tính từ dài nên dùng **the more expensive**. || ^The^ ^more^ ^modern^ a city is, *the more expensive<____* life there becomes.`,
    dap: 'the more expensive | the most expensive | more expensive | the expensiver',
    vi: 'Vế sau cũng cần **the** và so sánh hơn. **the most** là so sánh nhất. Tính từ dài không thêm er.',
  },
  {
    dang: 'So sánh kép',
    de: `Chọn cụm từ đúng điền vào chỗ trống.
**The earlier we leave, ____ we will get downtown.**`,
    buoc: `The earlier we leave, ____ we will get downtown.
Vế đầu có the và so sánh hơn. || ^The^ ^earlier^ we leave, ____ we will get downtown.
Soon là từ ngắn: thêm er thành **the sooner**. || ^The^ ^earlier^ we leave, *the sooner<____* we will get downtown.`,
    dap: 'the sooner | the soonest | sooner | the more soon',
    vi: 'So sánh kép cần **the** và so sánh hơn: **the sooner**. **soon** có một âm tiết nên không dùng **more**.',
  },
  {
    dang: 'Cụm động từ',
    de: `Chọn cụm động từ đúng điền vào chỗ trống.
**It is easy to ____ this city by sky train.**`,
    buoc: `It is easy to ____ this city by sky train.
Dấu hiệu: bằng tàu điện trên cao. || It is easy to ____ this city ^by^ ^sky^ ^train^.
Đi lại trong thành phố là **get around**. || It is easy to *get around<____* this city ^by^ ^sky^ ^train^.`,
    dap: 'get around | hang out with | carry out | cut down on',
    vi: '**get around** là đi lại. **hang out with** là đi chơi với ai, **carry out** là tiến hành, **cut down on** là cắt giảm.',
  },
  {
    dang: 'Cụm động từ',
    de: `Chọn câu có nghĩa gần nhất với câu đã cho.
**We should reduce the use of private cars.**`,
    buoc: `We should reduce the use of private cars.
Tìm từ cần thay: reduce, giảm bớt. || We should ^reduce^ the use of private cars.
Giảm bớt là **cut down on**. || We should *cut down on<reduce* the use of private cars.`,
    dap: 'We should cut down on the use of private cars. | We should carry out the use of private cars. | We should get around the use of private cars. | We should hang out with the use of private cars.',
    vi: '**cut down on** đồng nghĩa với **reduce**. Ba cụm kia nghĩa là tiến hành, đi lại, đi chơi với.',
  },
];
