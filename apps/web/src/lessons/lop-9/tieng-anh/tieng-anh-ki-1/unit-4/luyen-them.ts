import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về di sản, phong tục và cuộc sống ngày xưa
đọc đúng các âm /m/ và /l/
dùng thì quá khứ tiếp diễn và câu ước với **wish**
biết cảm ơn và đáp lại lời cảm ơn`,
  start: {
    scene: 'Trang gọi điện cho Bình khi bạn đang đi thăm một ngôi đền cổ.',
    talk: `Trang | I called you at nine this morning, but you didn’t answer. | Chín giờ sáng nay mình gọi mà bạn không nghe máy.
Bình | Sorry! I **was visiting** an ancient temple with my class. | Xin lỗi nhé! Lúc đó mình đang đi thăm một ngôi đền cổ với lớp.
Trang | Really? What was it like? | Thế à? Ngôi đền thế nào?
Bình | Magnificent. **While** we **were walking** around, an old man **told** us about its history. | Tráng lệ lắm. Khi bọn mình đang đi quanh đền, một ông cụ kể cho nghe về lịch sử của nó.
Trang | **I wish I were** there too! | Ước gì mình cũng có mặt ở đó!
Bình | Come with us next time. The villagers hold a festival there on its anniversary. | Lần sau đi cùng nhé. Dân làng tổ chức lễ hội ở đó vào ngày kỉ niệm.`,
    notice: `**was visiting**: việc đang diễn ra vào lúc chín giờ sáng nay
**I wish I were there**: điều ước trái với hiện tại`,
  },
  words: `Di sản | **monument** là công trình tưởng niệm, **castle** là lâu đài, **temple** là đền. Tất cả thuộc về **heritage**.
Việc làm để nhớ về quá khứ | **preserve heritage**, **worship ancestors**, **pay tribute to heroes**.
Từ dễ nhầm | **found** (thành lập) có quá khứ là **founded**. Còn **find** (tìm thấy) có quá khứ là **found**.`,
  sounds: {
    rows: `/m/ | Khép hai môi, để hơi ra đường mũi. | milk /mɪlk/; monument /ˈmɒnjumənt/; autumn /ˈɔːtəm/
/l/ | Đầu lưỡi chạm chân răng trên, hơi thoát ra hai bên lưỡi. | old /əʊld/; truly /ˈtruːli/; castle /ˈkɑːsl/`,
    tip: 'Chữ **l** câm trong **walk, talk, calm, could**. Ở cuối từ, vẫn phải giữ lưỡi để nghe rõ /l/: **temple, castle**.',
  },
  grammar: [
    {
      name: 'Quá khứ tiếp diễn',
      use: 'Dùng cho việc đang diễn ra tại một thời điểm trong quá khứ, hoặc việc đang diễn ra thì có việc khác xen vào.',
      form: `S + was, were + V-ing
S + was not, were not + V-ing
Was, Were + S + V-ing?`,
      examples: `At eight o’clock last night, we **were watching** a film. | Tám giờ tối qua, chúng tôi đang xem phim.
I **was cooking when** the phone **rang**. | Tôi đang nấu ăn thì điện thoại reo.
**While** they **were digging**, they **found** an old vase. | Trong lúc đào, họ tìm thấy một chiếc bình cổ.`,
      note: 'Việc dài dùng quá khứ tiếp diễn, việc ngắn xen vào dùng quá khứ đơn. **while** thường đi với việc dài, **when** thường đi với việc ngắn.',
    },
    {
      name: 'Câu ước với wish',
      use: 'Dùng để ước một điều không có thật ở hiện tại. Động từ lùi về quá khứ đơn, nhưng nghĩa là hiện tại.',
      form: `S + wish + S + V (quá khứ đơn)`,
      examples: `I wish I **had** a time machine. | Ước gì tôi có cỗ máy thời gian. (Thật ra không có)
She wishes she **could visit** the castle. | Bạn ấy ước có thể đến thăm lâu đài.
I wish it **weren’t** raining now. | Ước gì bây giờ trời không mưa.`,
      note: 'Với **to be**, dùng **were** cho mọi ngôi: **I wish I were taller.**',
    },
  ],
  talk: {
    title: 'Thanking and responding',
    vi: 'Cảm ơn và đáp lại',
    ask: `Thank you so much for your help. | Cảm ơn bạn rất nhiều vì đã giúp.
Thanks for showing me around. | Cảm ơn đã đưa tôi đi tham quan.`,
    reply: `You’re welcome. | Không có gì.
My pleasure. | Rất hân hạnh.
Don’t mention it. | Có gì đâu.`,
    note: 'Sau **thank you for** và **thanks for** là danh từ hoặc **V-ing**.',
  },
  read: {
    title: 'Sunday pancakes',
    text: 'In my family, Sunday morning means banh xeo. My great-grandmother started this tradition when she was living in a small village by the river. She was cooking for ten people every day, so she needed something cheap and quick. Her recipe has rice flour, turmeric, shrimps and bean sprouts. Today we live in a big city, but we still make the pancakes together. My father mixes the flour, and my sister washes the vegetables. While we are eating, my grandmother tells us stories about the old days.',
    vi: 'Ở nhà tôi, sáng Chủ nhật là phải có bánh xèo. Cụ tôi khởi đầu truyền thống này khi cụ đang sống ở một làng nhỏ bên sông. Hằng ngày cụ nấu cho mười người, nên cần một món rẻ và nhanh. Công thức của cụ có bột gạo, nghệ, tôm và giá đỗ. Ngày nay chúng tôi sống ở thành phố lớn, nhưng vẫn cùng nhau làm bánh. Bố tôi pha bột, còn chị tôi rửa rau. Trong lúc ăn, bà kể cho chúng tôi nghe chuyện ngày xưa.',
    how: 'Để ý mốc thời gian (**when she was living**, **today**) để tách chuyện xưa và nay. Khi giới thiệu một món truyền thống: tên món, nguyên liệu, dịp ăn, ai dạy em làm.',
  },
  write: {
    task: 'Viết đoạn văn 100 đến 120 từ về việc đi học ngày xưa.',
    outline: `Trường, lớp học ngày xưa
Đồ dùng học tập và cách đến trường
Cách học
So sánh hoặc cảm nghĩ của em`,
    sample: 'My grandfather often tells me about his school days in the 1960s. His school was a small house with a thatched roof. There were about forty students in one class, and they shared long wooden desks. Most children walked to school barefoot, even in winter. They did not have many books, so they copied the lessons from the blackboard and learnt them by heart. They wrote with pens and purple ink, and their hands were often dirty. After class, they helped their parents on the farm. Life was hard, but the students respected their teachers and studied well. I wish I could visit my grandfather’s old school.',
  },
};
