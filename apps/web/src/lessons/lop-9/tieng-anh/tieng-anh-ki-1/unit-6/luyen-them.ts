import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về thay đổi trong gia đình, cách học và lối sống
đọc đúng các cụm âm /fl/ và /fr/
dùng động từ đi với **to V** và **V-ing**
biết hứa và đáp lại lời hứa`,
  start: {
    scene: 'Quân hỏi bà về cuộc sống ngày trước.',
    talk: `Quân | Grandma, did you live in a nuclear family when you were young? | Bà ơi, hồi trẻ bà sống trong gia đình hai thế hệ ạ?
Bà | No, dear. It was an extended family. Fourteen people lived under one roof. | Không cháu ạ. Đó là gia đình nhiều thế hệ. Mười bốn người sống chung một nhà.
Quân | Wow! Did you have any privacy? | Ôi! Thế bà có chút riêng tư nào không?
Bà | Not much, but we **enjoyed sharing** everything. | Không nhiều, nhưng cả nhà thích chia sẻ mọi thứ.
Quân | What about school? | Còn việc học thì sao ạ?
Bà | I **wanted to study** more, but I had few opportunities. Now you can pursue your dreams. **Promise to study** hard! | Bà muốn học thêm nhưng ít cơ hội. Giờ cháu được theo đuổi ước mơ. Hứa với bà học chăm nhé!`,
    notice: `**enjoy + V-ing**: enjoyed sharing
**want + to V**, **promise + to V**: wanted to study, promise to study`,
  },
  words: `Gia đình | **nuclear family** chỉ có bố mẹ và con; **extended family** có thêm ông bà, cô chú. Khác biệt giữa già và trẻ là **generation gap**.
Lối sống | Tiền tố **in** đảo nghĩa: **dependent** (phụ thuộc) → **independent** (tự lập). Từ tính từ ra danh từ: **private** → **privacy**, **free** → **freedom**.
Việc học | Ngày trước hay **memorise** (học thuộc); nay học sinh **take notes** và **pursue** điều mình thích.`,
  sounds: {
    rows: `/fl/ | Răng trên chạm môi dưới, rồi đưa ngay đầu lưỡi lên chân răng. | flower /ˈflaʊə/; fly /flaɪ/; flat /flæt/
/fr/ | Răng trên chạm môi dưới, rồi cong lưỡi đọc r. | free /friː/; fresh /freʃ/; freedom /ˈfriːdəm/`,
    tip: 'Đọc liền hai phụ âm, không chèn âm ơ ở giữa. Tập từng cặp: **fly, fry**; **flee, free**.',
  },
  grammar: [
    {
      name: 'Động từ + to V',
      use: 'Nhóm này thường nói về ý muốn, dự định, quyết định, tức việc hướng tới tương lai.',
      form: `S + want, decide, plan, hope, promise, agree, learn, need, would like + (not) to V`,
      examples: `My parents **decided to move** to the city. | Bố mẹ tôi quyết định chuyển lên thành phố.
She **hopes to become** a doctor. | Bạn ấy hi vọng trở thành bác sĩ.
He **promised not to be** late again. | Cậu ấy hứa không đi muộn nữa.`,
      note: 'Phủ định: đặt **not** ngay trước **to V**.',
    },
    {
      name: 'Động từ + V-ing',
      use: 'Nhóm này thường nói về sở thích, hoặc việc đang có, đã có.',
      form: `S + enjoy, avoid, mind, finish, suggest, keep, fancy, dislike + (not) V-ing`,
      examples: `My grandparents **enjoy living** in the countryside. | Ông bà tôi thích sống ở quê.
Do you **mind sharing** a room? | Bạn có ngại ở chung phòng không?
They **suggested spending** more time together. | Họ gợi ý dành nhiều thời gian bên nhau hơn.`,
      note: 'Sau giới từ cũng dùng **V-ing**: **She is interested in learning about old customs.**',
    },
  ],
  talk: {
    title: 'Making promises and responding',
    vi: 'Hứa và đáp lại',
    ask: `I promise to call you every day. | Con hứa sẽ gọi cho mẹ mỗi ngày.
I won’t forget again, I promise. | Con hứa sẽ không quên nữa.`,
    reply: `That’s great. Thank you. | Tốt quá. Cảm ơn con.
OK, I believe you. | Được, mẹ tin con.`,
    note: 'Hứa bằng **I promise to V** hoặc **I will, I won’t + V**.',
  },
  read: {
    title: 'How my mother studied, how I study',
    text: 'My mother went to school in the 1980s. At that time, the teacher talked, and the students listened and memorised everything. There was one textbook for each subject, and nobody had a computer. I study in a very different way. We often work in groups and give presentations. I take notes on my tablet, and I enjoy watching science videos at home. Tests are not only about remembering facts; we also need to explain our ideas. My mother says we are more independent. However, she still thinks learning some things by heart is useful.',
    vi: 'Mẹ tôi đi học vào những năm 1980. Hồi đó, thầy cô giảng, còn học sinh nghe và học thuộc mọi thứ. Mỗi môn có một cuốn sách giáo khoa, và không ai có máy tính. Tôi học theo cách rất khác. Chúng tôi thường làm việc nhóm và thuyết trình. Tôi ghi chép trên máy tính bảng và thích xem video khoa học ở nhà. Bài kiểm tra không chỉ là nhớ dữ kiện; chúng tôi còn phải giải thích ý của mình. Mẹ nói chúng tôi tự lập hơn. Tuy nhiên, mẹ vẫn nghĩ học thuộc một số thứ là có ích.',
    how: 'Kẻ bảng hai cột **Then** và **Now** rồi điền thông tin. Khi nói về thay đổi: **In the past, …** rồi **Nowadays, …**.',
  },
  write: {
    task: 'Viết đoạn văn khoảng 100 từ về những thay đổi trong gia đình em.',
    outline: `Câu mở đầu: gia đình em đã thay đổi
Thay đổi 1: nhà cửa hoặc số người
Thay đổi 2: việc nhà, cách quyết định
Cảm nghĩ của em`,
    sample: 'My family has changed a lot over the last ten years. In the past, we lived with my grandparents, my uncle and my aunt in an old house. It was noisy, and I shared a room with two cousins. Now we live in a small flat, and I have my own room. Our way of life is different too. My mother used to do all the housework, but now everyone needs to help. My father enjoys cooking at weekends. My parents also let me choose my own clothes and hobbies. I like having more freedom, but I miss the big family dinners we used to have.',
  },
};
