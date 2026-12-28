import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về các loại hình du lịch và việc chuẩn bị chuyến đi
đặt đúng trọng âm của từ có đuôi **ic** và **ious**
dùng đại từ quan hệ **which, who, whose**
biết nói về việc phải làm và đáp lại`,
  start: {
    scene: 'Gia đình Thảo đang chọn chuyến đi. Thảo hỏi ý kiến Huy.',
    talk: `Thảo | We’re planning a trip, but we can’t choose between a package holiday and a self-guided tour. | Nhà mình đang lên kế hoạch đi chơi mà chưa chọn được giữa tour trọn gói và tự đi.
Huy | A package holiday is easy. The travel agency books everything. | Tour trọn gói thì dễ. Công ty du lịch đặt hết mọi thứ.
Thảo | True, but the itinerary is fixed. My dad likes to wander around. | Đúng, nhưng lịch trình cố định. Bố mình thích đi lang thang khám phá.
Huy | Then stay with a local family. I know a woman **who runs** a lovely homestay in Hoi An. | Vậy thì ở cùng nhà dân đi. Mình biết một cô có homestay rất đẹp ở Hội An.
Thảo | Is she the one **whose food** is delicious? | Có phải cô nấu ăn ngon không?
Huy | Yes! And she has a brochure **which shows** all the food tours. | Đúng rồi! Cô còn có tờ giới thiệu ghi đủ các tour ẩm thực.`,
    notice: `**a woman who runs …**: **who** thay cho người
**whose food**: đồ ăn của cô ấy, chỉ sở hữu; **which shows** thay cho vật`,
  },
  words: `Loại hình du lịch | **package holiday** đặt trọn gói; **self-guided tour** tự đi; **food tour** đi ăn; **homestay** ở nhà dân.
Chuẩn bị | Xem **brochure**, hỏi **travel agency**, ước tính chi phí (**estimate the cost**), rồi lập **itinerary**.
Thời điểm | **low season** vắng, giá rẻ; **high season** hoặc **peak season** đông, giá cao.`,
  sounds: {
    rows: `Đuôi ic | Trọng âm rơi vào âm tiết ngay trước **ic**. | romantic /rəʊˈmæntɪk/; historic /hɪˈstɒrɪk/; public /ˈpʌblɪk/
Đuôi ious | Trọng âm rơi vào âm tiết ngay trước **ious**. | delicious /dɪˈlɪʃəs/; various /ˈveəriəs/; religious /rɪˈlɪdʒəs/`,
    tip: 'Tìm đuôi từ rồi lùi lại một âm tiết là gặp trọng âm. Dấu ˈ trong phiên âm đứng ngay trước âm tiết được nhấn.',
  },
  grammar: [
    {
      name: 'Đại từ quan hệ who, which, whose',
      use: 'Dùng để nối hai câu có chung một người hoặc vật, tránh lặp từ. Đại từ quan hệ đứng ngay sau danh từ mà nó nói rõ thêm.',
      form: `danh từ chỉ người + who + V, hoặc who + S + V
danh từ chỉ vật + which + V, hoặc which + S + V
danh từ + whose + danh từ + V, hoặc whose + danh từ + S + V`,
      examples: `The guide **who helped us** speaks French. | Hướng dẫn viên đã giúp chúng tôi nói tiếng Pháp.
This is the hotel **which my uncle built**. | Đây là khách sạn chú tôi xây.
I met a boy **whose father** is a pilot. | Tôi gặp một bạn có bố là phi công.`,
      note: 'Sau **whose** luôn có danh từ, không có mạo từ. Đã có đại từ quan hệ thì bỏ **he, she, it**: không viết **the guide who he helped us**.',
    },
  ],
  talk: {
    title: 'Expressing obligation and responding',
    vi: 'Nói về việc phải làm và đáp lại',
    ask: `You have to show your passport here. | Bạn phải xuất trình hộ chiếu ở đây.
You must wear a life jacket on the boat. | Bạn phải mặc áo phao khi lên thuyền.`,
    reply: `OK, I will. | Vâng, tôi sẽ làm vậy.
Sure. Thanks for telling me. | Được rồi. Cảm ơn đã nhắc tôi.`,
    note: '**don’t have to** là không cần, còn **mustn’t** là không được phép. Hai nghĩa khác hẳn nhau.',
  },
  read: {
    title: 'Two ways to travel',
    text: 'There are two popular ways to travel. The first is a package holiday, which includes transport, hotels and meals. It saves time, and there is a guide who looks after you. However, the itinerary is fixed, so you cannot stay longer in a place you love. The second is a self-guided tour. You plan everything yourself, and you are free to change your mind. It can also be cheaper, especially in the low season. On the other hand, you have to solve problems on your own. Choose the one which suits you.',
    vi: 'Có hai cách du lịch phổ biến. Cách thứ nhất là tour trọn gói, gồm phương tiện đi lại, khách sạn và bữa ăn. Cách này tiết kiệm thời gian và có hướng dẫn viên chăm lo cho bạn. Tuy nhiên, lịch trình cố định nên bạn không thể ở lại lâu hơn nơi mình thích. Cách thứ hai là tự đi. Bạn tự lên kế hoạch mọi thứ và thoải mái đổi ý. Cách này cũng có thể rẻ hơn, nhất là vào mùa vắng khách. Mặt khác, bạn phải tự xử lí các vấn đề. Hãy chọn cách hợp với mình.',
    how: 'Các từ **However**, **On the other hand** báo hiệu ý ngược lại, thường là nhược điểm. Kẻ bảng ưu điểm, nhược điểm cho mỗi cách. Khi nói: **I prefer … because …**',
  },
  write: {
    task: 'Viết đoạn văn 100 đến 120 từ giới thiệu một chuyến tham quan nửa ngày.',
    outline: `Đi đâu, bao lâu, bằng gì
Điểm đến 1, 2, 3 và điều đặc biệt ở mỗi nơi
Câu mời`,
    sample: 'Welcome to our half-day tour of the Old Quarter of Ha Noi. The tour lasts four hours, and we will travel on foot and by electric car. We start at eight o’clock at Hoan Kiem Lake, where you can visit Ngoc Son Temple. Next, we will wander around the narrow streets, which have sold silk, silver and paper for hundreds of years. After that, we will stop at an old house whose owners will tell you about life in the past. Finally, you can try egg coffee in a small café. At twelve o’clock, the car will take you back to the lake. Bring comfortable shoes and enjoy the tour!',
  },
};
