import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về người phục vụ cộng đồng, nghề thủ công và đặc sản ở quê em
đọc đúng các âm /æ/, /ɑː/ và /e/
dùng từ để hỏi trước **to V** và một số cụm động từ
biết nhờ giúp đỡ và đáp lại lời nhờ`,
  start: {
    scene: 'Mai mới chuyển đến khu phố của Nam và hỏi Nam về nơi ở mới.',
    talk: `Mai | Hi, Nam. My family has just moved here, and I don’t know **where to go** for fresh food. | Chào Nam. Nhà mình vừa chuyển đến đây, và mình không biết nên đi đâu để mua thực phẩm tươi.
Nam | Try the market near the pagoda. The people there are really friendly. | Bạn thử chợ gần chùa xem. Người ở đó rất thân thiện.
Mai | Great. Is there anything special about this area? | Hay quá. Khu này có gì đặc biệt không?
Nam | Yes, there’s an old craft village. My grandfather is an artisan there. He makes pottery. | Có, có một làng nghề cổ. Ông mình là nghệ nhân ở đó. Ông làm đồ gốm.
Mai | Wow! Did he learn the skills from his parents? | Ôi! Ông học nghề từ bố mẹ à?
Nam | Yes. My family has **passed down** the craft for generations. He can show you **how to make** a bowl. | Đúng rồi. Nhà mình truyền nghề qua nhiều thế hệ. Ông có thể chỉ cho bạn cách làm một cái bát.`,
    notice: `**where to go**, **how to make**: từ để hỏi đứng trước **to V**
**pass down**: truyền lại, là một cụm động từ`,
  },
  words: `Người phục vụ cộng đồng | Mỗi từ gắn với một việc: **firefighter** dập lửa, **electrician** sửa điện, **garbage collector** thu gom rác, **delivery person** giao hàng.
Nghề thủ công | **artisan** là người làm, **handicraft** là sản phẩm, **craft village** là nơi làm. Động từ hay đi cùng: **make**, **preserve**.
Đặc sản quê em | **speciality** là danh từ, tạo từ tính từ **special**. Nói: **Green rice is a speciality of this village.**`,
  sounds: {
    rows: `/æ/ | Miệng mở rộng sang hai bên, lưỡi hạ thấp, đọc ngắn. | hand /hænd/; map /mæp/; traffic /ˈtræfɪk/
/ɑː/ | Miệng mở to, lưỡi hạ thấp và lùi về sau, đọc dài. | park /pɑːk/; craft /krɑːft/; heart /hɑːt/
/e/ | Miệng mở vừa, đọc ngắn, gần giống chữ e. | help /help/; bread /bred/; any /ˈeni/`,
    tip: 'Cùng chữ **a** mà **hand** đọc /æ/, **craft** đọc /ɑː/, **any** đọc /e/. Gặp từ mới, em xem phiên âm trước khi đọc.',
  },
  grammar: [
    {
      name: 'Từ để hỏi trước to V',
      use: 'Dùng khi nói về việc nên làm hoặc có thể làm. Mẫu này rút gọn mệnh đề có **should**: **what I should do** thành **what to do**.',
      form: `S + V + what, where, when, how, who, whether + to V
S + V + somebody + what, where, when, how, who, whether + to V`,
      examples: `I don’t know **what to buy** for my grandma. | Em không biết nên mua gì cho bà.
Can you tell me **how to get** to the museum? | Bạn chỉ cho mình cách đến bảo tàng được không?
We can’t decide **whether to stay** or leave. | Chúng tôi chưa quyết định được nên ở lại hay đi.`,
      note: 'Hay đi sau: **know, ask, tell, show, decide, wonder, be sure**. Không dùng **why** trước **to V** trong mẫu này.',
    },
    {
      name: 'Cụm động từ',
      use: 'Cụm động từ gồm động từ và một hoặc hai từ nhỏ đi sau. Nghĩa thường khác nghĩa của động từ gốc, nên em học cả cụm.',
      form: `động từ + trạng từ hoặc giới từ`,
      examples: `The skill was **handed down** from my grandfather. | Kĩ năng ấy được ông tôi truyền lại.
Who **takes care of** the old temple? | Ai chăm sóc ngôi đền cổ?
The shop **closed down** last year. | Cửa hàng đã đóng cửa hẳn từ năm ngoái.
We have **run out of** clay. | Chúng tôi hết đất sét rồi.`,
      note: '**pass down** và **hand down** cùng nghĩa: truyền lại. **look after** và **take care of** cùng nghĩa: chăm sóc.',
    },
  ],
  talk: {
    title: 'Seeking help and responding',
    vi: 'Nhờ giúp đỡ và đáp lại',
    ask: `Could you help me with this map? | Bạn giúp tôi xem bản đồ này được không?
Can you show me how to use this machine? | Bạn chỉ cho tôi cách dùng máy này được không?`,
    reply: `Sure. What can I do for you? | Được chứ. Tôi giúp gì được cho bạn?
I’m sorry, but I’m in a hurry. | Xin lỗi, tôi đang vội.`,
    note: '**Could you …?** lịch sự hơn **Can you …?**. Khi từ chối, nói **I’m sorry** rồi nêu lí do.',
  },
  read: {
    title: 'A village of conical hats',
    text: 'My village is famous for its conical hats. The artisans here use palm leaves, bamboo and thread. First, they dry and flatten the leaves. Then they put the leaves on a bamboo frame and sew them by hand. A good hat takes a whole day to finish. Most families learnt the craft from their grandparents. Nowadays, visitors come to learn how to make a hat, and they often buy one as a souvenir.',
    vi: 'Làng tôi nổi tiếng về nón lá. Các nghệ nhân ở đây dùng lá cọ, tre và chỉ. Trước tiên, họ phơi khô và làm phẳng lá. Sau đó họ đặt lá lên khung tre rồi khâu bằng tay. Một chiếc nón đẹp mất cả ngày mới xong. Hầu hết các gia đình học nghề từ ông bà. Ngày nay, du khách đến học cách làm nón và thường mua một chiếc làm quà lưu niệm.',
    how: 'Đọc tìm ý chi tiết: gạch chân từ khóa trong câu hỏi (what, how long, who), rồi dò đúng câu chứa từ đó. Khi nói về đặc sản quê em, theo thứ tự: tên, nguyên liệu, cách làm, vì sao đặc biệt.',
  },
  write: {
    task: 'Viết đoạn văn khoảng 100 từ về một người phục vụ cộng đồng.',
    outline: `Người đó là ai, làm nghề gì
Công việc hằng ngày
Người đó giúp cộng đồng thế nào
Vì sao em quý mến người đó`,
    sample: 'The community helper I admire most is Mr Ba, the garbage collector in my neighbourhood. He starts work at five in the morning, when most people are still asleep. He collects rubbish from every house and sweeps the streets. His job is hard, especially on rainy days, but he always smiles and says hello to everyone. He also shows the children how to sort rubbish correctly. Thanks to him, our streets are clean and the air is fresh. I like him because he is hard-working and kind. To help him, my family always puts our rubbish in the right place.',
  },
};
