import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về nghề nghiệp, tính chất công việc và con đường học nghề
dùng đúng ngữ điệu của câu kể dùng để hỏi
dùng mệnh đề trạng ngữ chỉ nhượng bộ, kết quả, nguyên nhân
biết nói lên hi vọng và đáp lại`,
  start: {
    scene: 'Kiên và Yến nói chuyện về dự định sau lớp 9.',
    talk: `Yến | What do you want to do in the future, Kiên? | Sau này bạn muốn làm gì, Kiên?
Kiên | I want to be a mechanic **because I love** repairing things. | Mình muốn làm thợ máy vì mình thích sửa đồ.
Yến | You won’t go to university? | Bạn sẽ không học đại học à?
Kiên | No. I’ll go to a vocational college. **Although the training is** demanding, it gives hands-on experience. | Không. Mình sẽ học cao đẳng nghề. Dù việc học vất vả, mình được thực hành trực tiếp.
Yến | That sounds good. I’m still not sure about my choice. | Nghe hay đấy. Mình vẫn chưa chắc về lựa chọn của mình.
Kiên | You’re **so good** at drawing **that you could be** a designer. Take your interests into account! | Bạn vẽ giỏi đến mức có thể làm nhà thiết kế. Hãy cân nhắc cả sở thích của mình nhé!`,
    notice: `**You won’t go to university?**: câu kể dùng để hỏi, lên giọng ở cuối
**because**, **although**, **so … that**: ba loại mệnh đề trạng ngữ của Unit này`,
  },
  words: `Nghề nghiệp | Nhiều tên nghề có đuôi **er**, **or**, **ian**: **hairdresser, tailor, electrician**. **mechanic**, **surgeon** thì phải nhớ riêng.
Tính chất công việc | **demanding** vất vả, **rewarding** đáng làm, **repetitive** lặp đi lặp lại, **well-paid** lương cao.
Học nghề | **vocational college** là trường cao đẳng nghề; **hands-on experience** là kinh nghiệm thực hành. **take … into account** là cân nhắc điều gì.`,
  sounds: {
    rows: `Câu kể bình thường | Xuống giọng ở cuối câu. Người nói đưa thông tin. | You are a chef.; She works at night.
Câu kể dùng để hỏi | Giữ trật tự câu kể, lên giọng ở cuối câu. Người nói ngạc nhiên hoặc muốn hỏi lại. | You are a chef?; She works at night?`,
    tip: 'Khi viết, câu kể dùng để hỏi có dấu chấm hỏi. Giọng máy có thể chưa thể hiện rõ chỗ lên, xuống, nên em nghe thầy cô đọc mẫu.',
  },
  grammar: [
    {
      name: 'Mệnh đề chỉ sự nhượng bộ',
      use: 'Nói về một việc xảy ra dù có điều ngược lại. Nghĩa: mặc dù.',
      form: `Although, Though, Even though + S + V, S + V
S + V + although, though, even though + S + V`,
      examples: `**Although the job is** hard, he enjoys it. | Mặc dù công việc vất vả, anh ấy vẫn thích.
She became a surgeon **even though it took** many years. | Cô ấy trở thành bác sĩ phẫu thuật dù mất nhiều năm.`,
      note: 'Đã có **although** thì không dùng **but** ở vế sau.',
    },
    {
      name: 'Mệnh đề chỉ nguyên nhân',
      use: 'Trả lời câu hỏi vì sao.',
      form: `Because, Since, As + S + V, S + V
S + V + because, since, as + S + V`,
      examples: `He chose this college **because it offers** good training. | Cậu ấy chọn trường này vì trường đào tạo tốt.
**Since she likes** children, she wants to be a teacher. | Vì thích trẻ em nên bạn ấy muốn làm giáo viên.`,
      note: 'Đã có **because** thì không dùng **so** ở vế sau. Sau **because of** là danh từ, không phải mệnh đề.',
    },
    {
      name: 'Mệnh đề chỉ kết quả',
      use: 'Nói về kết quả của một việc hoặc của một mức độ.',
      form: `S + V, so + S + V
S + be + so + tính từ + that + S + V`,
      examples: `The work was repetitive, **so he changed** jobs. | Công việc lặp đi lặp lại nên anh ấy đổi việc.
The job was **so tiring that she left**. | Công việc mệt đến nỗi cô ấy nghỉ việc.`,
      note: '**so … that** nghĩa là quá đến nỗi; giữa **so** và **that** là tính từ hoặc trạng từ.',
    },
  ],
  talk: {
    title: 'Expressing hope and responding',
    vi: 'Nói lên hi vọng và đáp lại',
    ask: `I hope I’ll get the job. | Mình hi vọng sẽ được nhận việc.
I hope you do well in the interview. | Mình mong bạn phỏng vấn tốt.`,
    reply: `I hope so too. | Mình cũng mong vậy.
Thanks. That’s very kind of you. | Cảm ơn. Bạn tốt quá.`,
    note: 'Sau **I hope** là mệnh đề ở hiện tại đơn hoặc có **will**. Mong điều gì không xảy ra thì đáp **I hope not**.',
  },
  read: {
    title: 'Jobs of tomorrow',
    text: 'The world of work is changing quickly. Robots are now so good at repetitive tasks that some factory jobs are disappearing. Although this worries many people, new jobs are appearing too. We will need more software engineers, and people who take care of the elderly. Skills will matter as much as degrees, so many students will choose vocational colleges. Because technology changes all the time, workers will have to keep learning. The most useful skills may be the ones that machines do not have: creativity, teamwork and kindness.',
    vi: 'Thế giới việc làm đang thay đổi nhanh. Giờ robot làm các việc lặp lại giỏi đến mức một số việc trong nhà máy đang biến mất. Dù điều này khiến nhiều người lo lắng, các nghề mới cũng đang xuất hiện. Chúng ta sẽ cần thêm kĩ sư phần mềm và người chăm sóc người cao tuổi. Kĩ năng sẽ quan trọng không kém bằng cấp, nên nhiều học sinh sẽ chọn cao đẳng nghề. Vì công nghệ luôn thay đổi, người lao động sẽ phải học không ngừng. Những kĩ năng có ích nhất có thể là những thứ máy móc không có: sáng tạo, làm việc nhóm và lòng tốt.',
    how: 'Tìm các từ nối **although, because, so, so … that** để thấy quan hệ giữa hai ý. Khi nói về nghề mơ ước: nghề gì, vì sao thích, cần học gì.',
  },
  write: {
    task: 'Viết email cho bạn, khoảng 100 đến 120 từ, kể về nghề em muốn làm.',
    outline: `Chào hỏi: **Hi …,**
Nghề em muốn làm và lí do
Em sẽ chuẩn bị thế nào
Hỏi lại bạn, chào kết: **Best wishes,**`,
    sample: `Hi Anna,
Thanks for your email. You asked me about my future job, so here is my answer.
I want to be a chef because I love cooking for other people. Although it is a demanding job, I think it is very rewarding. When my family enjoys my food, I am so happy that I forget how tired I am.
After Grade 9, I plan to study at a vocational college, since it offers hands-on training. At the moment, I help my aunt in her small restaurant at weekends. I have learnt how to choose fresh food and how to work quickly.
What about you? Do you still want to be a hairdresser?
Best wishes,
Minh`,
  },
};
