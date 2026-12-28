import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về giao thông, tiện ích và vấn đề của thành phố
đọc đúng các âm /aʊ/, /əʊ/ và /eə/
dùng so sánh kép và một số cụm động từ
biết đề nghị giúp đỡ và đáp lại`,
  start: {
    scene: 'Linh vừa trở về sau một tuần ở thành phố và kể cho Phong nghe.',
    talk: `Phong | How was your week in the city, Linh? | Một tuần ở thành phố của bạn thế nào, Linh?
Linh | Exciting, but tiring. The streets were packed during rush hour. | Thú vị nhưng mệt. Đường phố chật kín người vào giờ cao điểm.
Phong | How did you **get around**? | Bạn đi lại bằng gì?
Linh | By sky train. It’s fast, and you can avoid the traffic jams. | Bằng tàu điện trên cao. Đi nhanh và tránh được tắc đường.
Phong | Would you like to live there? | Bạn có muốn sống ở đó không?
Linh | I’m not sure. **The bigger** the city is, **the noisier** it gets. But the public amenities are great. | Mình không chắc. Thành phố càng lớn thì càng ồn. Nhưng các tiện ích công cộng thì rất tốt.`,
    notice: `**The bigger …, the noisier …**: so sánh kép, nghĩa là càng … càng …
**get around**: đi lại từ nơi này sang nơi khác`,
  },
  words: `Tả thành phố | **bustling** là nhộn nhịp theo nghĩa tốt; **packed** và **congested** nói sự đông, tắc. **liveable** là đáng sống.
Đi lại | **underground** chạy dưới đất, **sky train** chạy trên cao, **tram** chạy trên ray ngoài phố. Nói **by underground**, **by tram**, không có mạo từ.
Vấn đề của thành phố | **traffic jam**, **construction site**, **pickpocketing**. Nơi toàn nhà cao tầng, ít cây được gọi là **concrete jungle**.`,
  sounds: {
    rows: `/aʊ/ | Bắt đầu từ âm a, rồi tròn môi dần. | town /taʊn/; house /haʊs/; crowded /ˈkraʊdɪd/
/əʊ/ | Bắt đầu từ âm ơ, rồi tròn môi dần. | show /ʃəʊ/; boat /bəʊt/; shoulder /ˈʃəʊldə/
/eə/ | Bắt đầu từ âm e, rồi lướt về ơ. | wear /weə/; square /skweə/; bear /beə/`,
    tip: 'Chữ **ow** có hai cách đọc: /aʊ/ trong **now, town** và /əʊ/ trong **show, slow**.',
  },
  grammar: [
    {
      name: 'So sánh kép',
      use: 'Dùng khi hai việc thay đổi cùng nhau: việc này tăng hoặc giảm kéo theo việc kia. Tiếng Việt nói **càng … càng …**.',
      form: `The + so sánh hơn + S + V, the + so sánh hơn + S + V`,
      examples: `**The bigger** the city is, **the more crowded** it becomes. | Thành phố càng lớn thì càng đông.
**The earlier** we leave, **the sooner** we arrive. | Chúng ta đi càng sớm thì đến càng sớm.
**The more** trees we plant, **the better** the air is. | Càng trồng nhiều cây, không khí càng tốt.`,
      note: 'Hai vế đều có **the** và đều dùng so sánh hơn. Không viết **the more bigger**.',
    },
    {
      name: 'Cụm động từ',
      use: 'Bốn cụm hay gặp khi nói về cuộc sống thành phố.',
      form: `get around, hang out with, cut down on, carry out`,
      examples: `It is easy to **get around** by underground. | Đi lại bằng tàu điện ngầm rất dễ.
I **hang out with** my friends on Sundays. | Chủ nhật em đi chơi với bạn bè.
We should **cut down on** plastic bags. | Chúng ta nên cắt giảm túi ni lông.
They are **carrying out** a traffic project. | Họ đang tiến hành một dự án giao thông.`,
      note: 'Sau **cut down on** và **hang out with** là danh từ hoặc đại từ.',
    },
  ],
  talk: {
    title: 'Offering help and responding',
    vi: 'Đề nghị giúp đỡ và đáp lại',
    ask: `Can I help you with your bags? | Tôi xách túi giúp bạn nhé?
Would you like me to call a taxi? | Bạn có muốn tôi gọi tắc xi không?`,
    reply: `Yes, please. That’s very kind of you. | Vâng, nhờ bạn. Bạn tốt quá.
No, thanks. I can manage. | Không, cảm ơn. Tôi tự làm được.`,
    note: 'Sau **Would you like me** là **to V**. Từ chối thì vẫn nói **thanks**.',
  },
  read: {
    title: 'Ideas for a better city',
    text: 'Last month, our school held a competition called My Better City. Students had to find a city problem and suggest a solution. The first team wrote about traffic jams. They wanted more bus lanes, because the more people use buses, the fewer cars there are. The second team worried about food waste. Their app tells people where to give away leftovers. The winning team designed a small park on the roof of a bus station. It makes the area greener and gives people a place to rest.',
    vi: 'Tháng trước, trường tôi tổ chức cuộc thi có tên Thành phố tốt đẹp hơn của tôi. Học sinh phải tìm một vấn đề của thành phố và đề xuất giải pháp. Đội thứ nhất viết về tắc đường. Các bạn muốn có thêm làn xe buýt, vì càng nhiều người đi xe buýt thì càng ít ô tô. Đội thứ hai lo về lãng phí thực phẩm. Ứng dụng của họ cho mọi người biết nơi cho đi thức ăn thừa. Đội thắng cuộc thiết kế một công viên nhỏ trên mái bến xe buýt. Công viên làm khu vực xanh hơn và cho mọi người chỗ nghỉ ngơi.',
    how: 'Tìm ý chính: đọc câu đầu và câu cuối trước. Khi nói về vấn đề của thành phố, nêu đủ hai phần: vấn đề là gì, cách giải quyết là gì.',
  },
  write: {
    task: 'Viết đoạn văn khoảng 100 từ về điều em thích hoặc không thích ở cuộc sống thành phố.',
    outline: `Câu mở đầu: em thích hay không thích
Lí do thứ nhất, kèm ví dụ
Lí do thứ hai, kèm ví dụ
Câu kết`,
    sample: 'There are several things I like about living in a city. Firstly, it is easy to get around. There are buses and sky trains, so I can go to school without asking my parents for a lift. Secondly, the city has many public amenities. My friends and I often hang out in the library or the park near my house. Finally, there is always something to do. At weekends, we can visit a museum, watch a film or try new food downtown. The more I explore my city, the more I love it. City life is sometimes noisy, but it is never boring.',
  },
};
