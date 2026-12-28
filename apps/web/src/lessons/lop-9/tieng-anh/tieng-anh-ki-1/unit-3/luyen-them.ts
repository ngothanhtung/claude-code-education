import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về sức khỏe thể chất, tinh thần và cách sắp xếp thời gian
đọc đúng các âm /h/ và /r/
dùng động từ khuyết thiếu trong câu điều kiện loại 1
biết đề nghị người khác nhắc lại`,
  start: {
    scene: 'Hoa mệt mỏi vì bài vở. An cho bạn lời khuyên.',
    talk: `An | You look tired, Hoa. Are you all right? | Trông bạn mệt quá, Hoa. Bạn ổn không?
Hoa | Not really. I have three assignments, and the due date is Friday. | Không ổn lắm. Mình có ba bài tập, hạn nộp là thứ Sáu.
An | **If you feel** stressed out, you **should take** short breaks. | Nếu bạn thấy căng thẳng, bạn nên nghỉ giữa giờ.
Hoa | But I don’t have time for breaks! | Nhưng mình làm gì có thời gian nghỉ!
An | Make a plan and give priority to the hardest task. **If you turn off** your phone, you **can finish** faster. | Hãy lập kế hoạch và ưu tiên việc khó nhất. Nếu bạn tắt điện thoại, bạn có thể làm xong nhanh hơn.
Hoa | That’s a good idea. Thanks, An. | Ý hay đấy. Cảm ơn An.`,
    notice: `**If you feel …, you should take …**: câu điều kiện loại 1 có **should** để khuyên
**give priority to**: ưu tiên việc gì`,
  },
  words: `Sức khỏe | **physical health** là sức khỏe thể chất, **mental health** là sức khỏe tinh thần. Cuộc sống cân bằng: **a well-balanced life**.
Việc học | **assignment** là bài được giao; **deadline**, **due date** là hạn nộp. Nói **meet a deadline** (kịp hạn), **miss a deadline** (trễ hạn).
Cảm xúc | **stressed out**, **anxiety** là trạng thái xấu; **optimistic** và **in a good mood** là trạng thái tốt.`,
  sounds: {
    rows: `/h/ | Mở miệng, đẩy hơi nhẹ từ cổ họng ra. | health /helθ/; habit /ˈhæbɪt/; who /huː/
/r/ | Cong đầu lưỡi về sau, không chạm vòm miệng, hơi tròn môi. | relax /rɪˈlæks/; stress /stres/; priority /praɪˈɒrəti/`,
    tip: 'Chữ **h** câm trong **hour, honest**. Giọng Anh không đọc **r** ở cuối từ **teacher** hay trước phụ âm như **work**.',
  },
  grammar: [
    {
      name: 'Động từ khuyết thiếu trong câu điều kiện loại 1',
      use: 'Câu điều kiện loại 1 nói về việc có thể xảy ra ở hiện tại hoặc tương lai. Ở mệnh đề chính, ngoài **will** ta dùng được động từ khuyết thiếu để nói thêm ý khuyên, bắt buộc, khả năng.',
      form: `If + S + V (hiện tại đơn), S + can, must, may, might, should + V`,
      examples: `If you want to be healthy, you **should sleep** eight hours a day. | Nếu muốn khỏe mạnh, em nên ngủ tám tiếng một ngày.
If you finish your homework, you **can play** football. | Nếu làm xong bài tập, con được đi đá bóng.
If you feel very ill, you **must see** a doctor. | Nếu thấy rất mệt, bạn phải đi khám.
If he stays up late, he **might miss** the bus. | Nếu thức khuya, cậu ấy có thể lỡ xe buýt.`,
      note: 'Không dùng **will** trong mệnh đề **if**. Sau động từ khuyết thiếu là động từ nguyên mẫu không **to**.',
    },
  ],
  talk: {
    title: 'Asking for repetition and responding',
    vi: 'Đề nghị nhắc lại và đáp lại',
    ask: `Sorry, could you say that again, please? | Xin lỗi, bạn nói lại được không?
Pardon? I didn’t catch the last word. | Gì cơ? Tôi chưa nghe rõ từ cuối.`,
    reply: `Sure. I said the deadline is Friday. | Được chứ. Tôi nói hạn chót là thứ Sáu.
No problem. Let me repeat it. | Không sao. Để tôi nhắc lại.`,
    note: 'Lên giọng ở cuối **Sorry?** và **Pardon?**. Không nói **What?** vì nghe thiếu lịch sự.',
  },
  read: {
    title: 'A young swimmer’s day',
    text: 'Minh is a fifteen-year-old swimmer. He trains every day, but he also does well at school. How does he keep a well-balanced life? First, he plans his week every Sunday evening. He writes down all his assignments and their due dates. Second, he never studies with his phone next to him, because it is a big distraction. Third, he sleeps at least eight hours a night. When he feels anxious before a race, he talks to his coach. “If you are tired, you must rest,” he says. “You can’t do everything at once.”',
    vi: 'Minh là một vận động viên bơi mười lăm tuổi. Cậu tập hằng ngày nhưng cũng học tốt ở trường. Cậu giữ cuộc sống cân bằng bằng cách nào? Thứ nhất, tối Chủ nhật nào cậu cũng lập kế hoạch tuần. Cậu ghi lại mọi bài tập và hạn nộp. Thứ hai, cậu không bao giờ học khi điện thoại ở bên cạnh, vì nó rất dễ gây mất tập trung. Thứ ba, cậu ngủ ít nhất tám tiếng mỗi đêm. Khi lo lắng trước cuộc đua, cậu nói chuyện với huấn luyện viên. “Nếu mệt, bạn phải nghỉ,” cậu nói. “Không thể làm mọi việc cùng một lúc.”',
    how: 'Các từ **First, Second, Third** báo hiệu từng ý, em dựa vào đó để tìm nhanh. Khi nói, hỏi bạn: **What do you do to have a well-balanced life?**',
  },
  write: {
    task: 'Viết đoạn văn khoảng 100 từ về cách quản lí thời gian hiệu quả.',
    outline: `Câu mở đầu: vì sao cần quản lí thời gian
Cách 1, 2, 3, mỗi cách có một lời giải thích
Câu kết: lợi ích`,
    sample: 'Managing your time well helps you study better and feel less stressed. Firstly, you should make a weekly plan and write down all your deadlines. Then you will not forget anything important. Secondly, give priority to difficult tasks. If you do them first, you can relax later. Thirdly, stay away from distractions. If you put your phone in another room, you can finish your work faster. Finally, take a short break after every forty-five minutes, because your brain also needs rest. If you follow these tips, you will have more time for your family, your friends and your hobbies.',
  },
};
