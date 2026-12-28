import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về các biến thể tiếng Anh và cách học ngoại ngữ
đặt đúng trọng âm của từ có đuôi **ion** và **ity**
dùng mệnh đề quan hệ xác định
biết chúc may mắn và đáp lại`,
  start: {
    scene: 'Sơn và Ly nói chuyện về cách học tiếng Anh.',
    talk: `Sơn | Your English is so fluent, Ly! How do you learn it? | Tiếng Anh của bạn trôi chảy quá, Ly! Bạn học thế nào?
Ly | I watch films, and I **pick up** new words from them. | Mình xem phim và học được từ mới một cách tự nhiên.
Sơn | Do you understand all the accents? | Bạn hiểu hết các giọng à?
Ly | Not always. There are many varieties of English. The teacher **who taught me last year** was from Singapore, and her accent was different. | Không phải lúc nào cũng hiểu. Có nhiều biến thể tiếng Anh. Cô giáo dạy mình năm ngoái là người Singapore, giọng cô khác.
Sơn | What do you do with new words? | Gặp từ mới thì bạn làm gì?
Ly | I **look** them **up** in an app **that my sister recommended**, and I **go over** them before bed. | Mình tra bằng ứng dụng chị mình giới thiệu, rồi ôn lại trước khi ngủ.`,
    notice: `**The teacher who taught me last year**: mệnh đề quan hệ cho biết đang nói cô giáo nào
**an app that my sister recommended**: **that** thay cho **which**`,
  },
  words: `Các loại ngôn ngữ | **first language** là tiếng mẹ đẻ; **second language** là ngôn ngữ thứ hai; **official language** là ngôn ngữ dùng trong cơ quan nhà nước.
Cách học | **look up** tra từ, **pick up** học được tự nhiên, **go over** ôn lại. Với đại từ, nói **look it up**, không nói **look up it**.
Từ mượn | **borrowed word** là từ lấy từ ngôn ngữ khác. Tiếng Anh mượn **café** từ tiếng Pháp, **pho** từ tiếng Việt.`,
  sounds: {
    rows: `Đuôi ion | Trọng âm rơi vào âm tiết ngay trước **ion**. | tradition /trəˈdɪʃn/; population /ˌpɒpjuˈleɪʃn/; decision /dɪˈsɪʒn/
Đuôi ity | Trọng âm rơi vào âm tiết ngay trước **ity**. | ability /əˈbɪləti/; community /kəˈmjuːnəti/; variety /vəˈraɪəti/`,
    tip: 'Khi thêm đuôi, trọng âm có thể đổi chỗ: **ˈpopular** nhưng **popuˈlarity**. **variety** kết thúc bằng **ety** nhưng cũng theo quy tắc này.',
  },
  grammar: [
    {
      name: 'Mệnh đề quan hệ xác định',
      use: 'Cho biết ta đang nói về người nào, vật nào. Bỏ mệnh đề này đi thì câu không còn rõ nghĩa.',
      form: `danh từ + who, which, that, whose + mệnh đề (không có dấu phẩy)`,
      examples: `The student **who won the contest** is my cousin. | Bạn thắng cuộc thi là em họ tôi.
I need a dictionary **that has** pictures. | Tôi cần một cuốn từ điển có hình.
English is a language **which many people learn**. | Tiếng Anh là ngôn ngữ mà nhiều người học.`,
      note: '**that** thay được **who** và **which** trong mệnh đề xác định, nhưng không thay được **whose**.',
    },
    {
      name: 'Lược bỏ đại từ quan hệ',
      use: 'Khi đại từ quan hệ là tân ngữ, tức ngay sau nó có chủ ngữ khác, ta bỏ được đại từ.',
      form: `danh từ + (who, which, that) + S + V`,
      examples: `The book **(that) I bought** is about World Englishes. | Cuốn sách tôi mua viết về tiếng Anh trên thế giới.
The girl **(who) we met** speaks four languages. | Bạn nữ chúng tôi gặp nói được bốn thứ tiếng.`,
      note: 'Là chủ ngữ thì không bỏ được: **the man who lives here**, không viết **the man lives here**.',
    },
  ],
  talk: {
    title: 'Wishing someone good luck and responding',
    vi: 'Chúc may mắn và đáp lại',
    ask: `Good luck with your exam! | Chúc bạn thi tốt!
I’ll keep my fingers crossed for you. | Mình sẽ cầu may cho bạn.`,
    reply: `Thank you. I’ll do my best. | Cảm ơn. Mình sẽ cố hết sức.
Thanks. I really need it! | Cảm ơn. Mình rất cần may mắn đây!`,
    note: 'Nói **good luck with + danh từ**. **Keep my fingers crossed** là thành ngữ: bắt chéo ngón tay để cầu may.',
  },
  read: {
    title: 'Three circles of English',
    text: 'The language scholar Braj Kachru described the English-speaking world as three circles. The Inner Circle consists of countries where most people speak English as their first language, such as the UK, the USA and Australia. The Outer Circle includes countries like India and Singapore, where English is an official or second language. The Expanding Circle has countries where people learn English as a foreign language. Viet Nam belongs to this group. Each circle has its own accents and words, so there is not only one English. That is why we say World Englishes.',
    vi: 'Nhà ngôn ngữ học Braj Kachru mô tả thế giới nói tiếng Anh thành ba vòng tròn. Vòng trong gồm những nước mà phần lớn người dân nói tiếng Anh là tiếng mẹ đẻ, như Anh, Mỹ và Úc. Vòng ngoài gồm các nước như Ấn Độ và Singapore, nơi tiếng Anh là ngôn ngữ chính thức hoặc ngôn ngữ thứ hai. Vòng mở rộng gồm các nước mà người dân học tiếng Anh như ngoại ngữ. Việt Nam thuộc nhóm này. Mỗi vòng có giọng và từ ngữ riêng, nên không chỉ có một thứ tiếng Anh. Vì thế ta nói World Englishes.',
    how: 'Vẽ ba vòng tròn lồng nhau và ghi ví dụ vào từng vòng khi đọc. Khi nói về từ mượn: **The word … comes from …**',
  },
  write: {
    task: 'Viết đoạn văn khoảng 100 từ về cách cải thiện một mặt trong việc học tiếng Anh.',
    outline: `Mặt em muốn cải thiện và lí do
Cách 1, 2, 3
Kết quả em mong đợi`,
    sample: 'Speaking is the skill that I find most difficult, so I have tried several ways to improve it. First, I listen to short conversations and repeat them aloud. This helps me pick up natural expressions and a clearer accent. Second, I record my voice on my phone. When I listen again, I can notice the mistakes that I often make. Third, I have joined an English club which meets every Saturday. We talk about films, food and school, and nobody laughs at my mistakes. I practise for only fifteen minutes a day, but I do it every day. I hope I will be more fluent by the end of this year.',
  },
};
