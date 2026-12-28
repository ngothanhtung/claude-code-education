import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `kể về một trải nghiệm và cảm xúc của em
đọc đúng các âm /j/ và /w/
dùng thì hiện tại hoàn thành
biết xin lỗi và đáp lại lời xin lỗi`,
  start: {
    scene: 'Vy vừa đi biển về và kể chuyện cho Khang.',
    talk: `Khang | Welcome back, Vy! How was your trip to Phu Quoc? | Mừng bạn về, Vy! Chuyến đi Phú Quốc thế nào?
Vy | Amazing! **Have** you **ever been** snorkelling? | Tuyệt vời! Bạn đã bao giờ lặn có ống thở chưa?
Khang | No, I **have never tried** it. Is it scary? | Chưa, mình chưa thử bao giờ. Có sợ không?
Vy | A little at first, but then it was thrilling. I saw coral reefs and hundreds of fish. | Lúc đầu hơi sợ, sau thì rất li kì. Mình thấy rạn san hô và hàng trăm con cá.
Khang | Did anything bad happen? | Có gì không vui không?
Vy | Well, I lost my hat, and that was embarrassing. But it’s **the best trip I’ve ever had**. | À, mình làm mất mũ, xấu hổ ghê. Nhưng đó là chuyến đi tuyệt nhất mình từng có.`,
    notice: `**Have you ever been …?**: hỏi về trải nghiệm, dùng hiện tại hoàn thành
**I saw**, **I lost**: kể việc đã xong trong chuyến đi, dùng quá khứ đơn`,
  },
  words: `Khen một trải nghiệm | **amazing, brilliant** khen chung; **thrilling, exhilarating** là phấn khích, hồi hộp; **memorable** là đáng nhớ.
Chê một trải nghiệm | **unpleasant** (khó chịu), **embarrassing** (gây xấu hổ), **helpless** (bất lực).
Đuôi ed và ing | **embarrassing** tả việc, **embarrassed** tả người: **The mistake was embarrassing. I was embarrassed.**`,
  sounds: {
    rows: `/j/ | Nâng lưỡi gần vòm miệng rồi lướt nhanh sang nguyên âm. | yes /jes/; use /juːz/; music /ˈmjuːzɪk/
/w/ | Tròn môi rồi mở ra ngay. | water /ˈwɔːtə/; swim /swɪm/; one /wʌn/`,
    tip: '**one** đọc có /w/ dù không viết w. Ngược lại, **write, answer** có chữ w nhưng w câm.',
  },
  grammar: [
    {
      name: 'Hiện tại hoàn thành',
      use: 'Dùng khi nói về trải nghiệm từ trước tới nay (không nêu lúc nào), việc vừa xong, hoặc việc bắt đầu trong quá khứ và còn kéo dài.',
      form: `S + have, has + V3
S + have not, has not + V3
Have, Has + S + (ever) + V3?`,
      examples: `I **have visited** Hue twice. | Em đã đến Huế hai lần.
She **has just finished** the course. | Bạn ấy vừa học xong khóa học.
We **have lived** here **since** 2020. | Chúng tôi sống ở đây từ năm 2020.
It is the first time I **have ridden** a horse. | Đây là lần đầu em cưỡi ngựa.`,
      note: 'Có mốc thời gian đã qua (**yesterday, last week, in 2023**) thì dùng quá khứ đơn: **I visited Hue last summer.**',
    },
    {
      name: 'for và since',
      use: 'Cả hai đều cho biết việc đã kéo dài bao lâu.',
      form: `for + khoảng thời gian
since + mốc thời gian`,
      examples: `He has learnt the guitar **for three years**. | Cậu ấy học ghi ta được ba năm.
He has learnt the guitar **since he was twelve**. | Cậu ấy học ghi ta từ năm mười hai tuổi.`,
      note: 'Sau **since** có thể là một mệnh đề ở quá khứ đơn.',
    },
  ],
  talk: {
    title: 'Apologising and responding',
    vi: 'Xin lỗi và đáp lại',
    ask: `I’m so sorry I’m late. | Xin lỗi mình đến muộn.
I apologise for losing your book. | Mình xin lỗi vì làm mất sách của bạn.`,
    reply: `That’s all right. | Không sao đâu.
Never mind. | Đừng bận tâm.
Don’t worry about it. | Đừng lo về chuyện đó.`,
    note: '**apologise for + V-ing** trang trọng hơn **sorry**. Xin lỗi xong nên nói cách sửa: **I’ll buy you a new one.**',
  },
  read: {
    title: 'Two weeks on a farm',
    text: 'Last summer, I joined a two-week course on a farm. I had never lived away from home before, so I felt helpless on the first day. We got up at five, fed the animals and picked vegetables. In the afternoon, we learnt how to cook simple meals. My first soup was terrible, and it was quite embarrassing! However, I have gained a lot of confidence since then. I can cook for my family now, and I have made three close friends. It is the most memorable summer I have ever had.',
    vi: 'Mùa hè năm ngoái, em tham gia khóa học hai tuần ở một nông trại. Trước đó em chưa từng sống xa nhà nên ngày đầu em thấy bất lực. Chúng em dậy lúc năm giờ, cho vật nuôi ăn và hái rau. Buổi chiều, chúng em học nấu những món đơn giản. Món canh đầu tiên của em dở tệ, thật xấu hổ! Tuy nhiên, từ đó đến nay em đã tự tin hơn nhiều. Giờ em nấu được cho cả nhà, và em đã có ba người bạn thân. Đó là mùa hè đáng nhớ nhất của em.',
    how: 'Tách hai loại câu: quá khứ đơn kể việc đã làm ở nông trại, hiện tại hoàn thành nói kết quả tới nay. Khi kể về một khóa học: học gì, khó nhất là gì, em được gì.',
  },
  write: {
    task: 'Viết đoạn văn 100 đến 120 từ về trải nghiệm vui nhất hoặc buồn nhất ở trường.',
    outline: `Trải nghiệm gì, xảy ra khi nào
Diễn biến theo thứ tự
Cảm xúc của em
Điều em rút ra`,
    sample: 'The most pleasant experience I have had at school was our science fair last year. My group built a small machine that cleans dirty water. We worked on it for three weeks, and it failed many times. On the morning of the fair, one part broke, and we were really worried. Fortunately, our teacher helped us fix it just in time. When the judges poured dirty water in, clean water came out, and everyone clapped. We won second prize. I felt proud, not only because of the prize, but also because my friends and I did not give up. I have learnt that teamwork can solve almost any problem.',
  },
};
