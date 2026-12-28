import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về thiết bị điện tử, chất liệu và tính năng
đọc câu nhấn tất cả các từ
dùng **suggest, advise, recommend** với **V-ing** hoặc mệnh đề có **should**
biết kiểm tra xem người nghe đã hiểu chưa`,
  start: {
    scene: 'Hà muốn mua quà sinh nhật cho mẹ và hỏi ý kiến Dũng.',
    talk: `Hà | My mum’s birthday is next week. What should I get her? | Tuần sau sinh nhật mẹ mình. Mình nên mua gì cho mẹ nhỉ?
Dũng | Does she like reading? I **suggest buying** an e-reader. | Mẹ bạn thích đọc sách không? Mình gợi ý mua máy đọc sách.
Hà | She does, but she’s so busy with housework. | Có, nhưng mẹ bận việc nhà lắm.
Dũng | Then I **recommend that** you **should get** a robotic vacuum cleaner. It’s wireless and easy to use. | Vậy mình khuyên bạn mua robot hút bụi. Nó không dây và dễ dùng.
Hà | Is it expensive? | Có đắt không?
Dũng | Some are. My sister **advised me to compare** prices online first. | Có loại đắt. Chị mình khuyên nên so sánh giá trên mạng trước.`,
    notice: `**suggest buying**, **recommend that you should get**: hai cách đưa lời khuyên
**advised me to compare**: chỉ **advise** đi với **somebody to V**`,
  },
  words: `Thiết bị và việc nó làm | **3D printer** in vật thể, **camcorder** quay phim, **e-reader** để đọc sách, **smartwatch** đếm bước chân và xem tin nhắn.
Chất liệu | Nói **be made of + chất liệu**: **made of aluminium, copper, steel, leather, rubber**.
Tính năng | **wireless** là không dây, vì **less** nghĩa là không có. **portable** là mang theo được. **virtual** là qua mạng, không phải ngoài đời.`,
  sounds: {
    rows: `Câu ngắn chỉ gồm từ mang nội dung | Từ nào cũng nhấn, đọc chậm và rõ từng từ. | **Robots** **save** **time**.; **Phones** **need** **power**.
Mệnh lệnh, cảnh báo | Nhấn cả động từ lẫn từ đi sau. Dạng phủ định **don’t** cũng được nhấn. | **Don’t** **touch**!; **Look** **out**!`,
    tip: 'So với câu có nhịp ở Unit 10, câu này không có từ nhẹ để lướt nên nghe chậm và dứt khoát.',
  },
  grammar: [
    {
      name: 'suggest, advise, recommend + V-ing',
      use: 'Dùng khi gợi ý hoặc khuyên một việc mà không nói rõ ai làm.',
      form: `S + suggest, advise, recommend + V-ing`,
      examples: `Lan **suggested watching** the video first. | Lan gợi ý xem video trước.
Doctors **advise turning off** screens before bed. | Bác sĩ khuyên tắt màn hình trước khi ngủ.
I **recommend using** a stronger password. | Mình khuyên dùng mật khẩu mạnh hơn.`,
      note: 'Phủ định: **suggest not buying**.',
    },
    {
      name: 'suggest, advise, recommend + mệnh đề có should',
      use: 'Dùng khi muốn nói rõ ai nên làm việc đó.',
      form: `S + suggest, advise, recommend + (that) + S + (should) + V`,
      examples: `She **suggested that we should share** the cost. | Bạn ấy gợi ý chúng tôi nên chia tiền.
The teacher **recommends that students should bring** a tablet. | Thầy khuyên học sinh nên mang máy tính bảng.
He **advised me to save** the file. | Anh ấy khuyên tôi lưu tệp lại.`,
      note: 'Chỉ **advise** dùng được mẫu **advise somebody to V**. Không viết **suggest me to buy**.',
    },
  ],
  talk: {
    title: 'Checking understanding and responding',
    vi: 'Kiểm tra xem người nghe đã hiểu chưa và đáp lại',
    ask: `Do you know what I mean? | Bạn hiểu ý mình không?
Is that clear? | Như vậy đã rõ chưa?`,
    reply: `Yes, I’ve got it. | Có, mình hiểu rồi.
Not really. Could you explain it again? | Chưa hẳn. Bạn giải thích lại được không?`,
    note: 'Dùng khi hướng dẫn ai từng bước, ví dụ cách dùng một thiết bị. Sau mỗi bước, dừng lại hỏi một câu.',
  },
  read: {
    title: 'The e-reader in my bag',
    text: 'I used to carry four heavy books to school. Then my aunt suggested trying an e-reader. It is thin and portable, and its case is made of leather. It can store hundreds of books, so I always have something to read. The screen does not hurt my eyes as much as my phone does. I can also touch a new word and see its meaning at once. Of course, it is not perfect. It breaks easily, and it needs power. My aunt advised me to charge it every weekend. Now I read twice as much as before.',
    vi: 'Trước đây tôi phải mang bốn cuốn sách nặng đến trường. Rồi dì tôi gợi ý thử máy đọc sách. Máy mỏng, dễ mang theo, vỏ bọc làm bằng da. Nó chứa được hàng trăm cuốn sách nên lúc nào tôi cũng có cái để đọc. Màn hình không làm tôi mỏi mắt như điện thoại. Tôi còn có thể chạm vào từ mới và xem nghĩa ngay. Tất nhiên, nó không hoàn hảo. Máy dễ vỡ và cần có điện. Dì khuyên tôi sạc vào mỗi cuối tuần. Giờ tôi đọc nhiều gấp đôi trước đây.',
    how: 'Ghi ba nhóm thông tin: hình dáng và chất liệu, tính năng, nhược điểm. Đó cũng là dàn ý khi em nói về một thiết bị quan trọng với mình.',
  },
  write: {
    task: 'Viết đoạn văn 100 đến 120 từ về thiết bị em thích: hiện nay làm được gì và tương lai sẽ làm được gì.',
    outline: `Thiết bị gì, trông thế nào
Hiện nay làm được gì (**can**)
Tương lai sẽ làm được gì (**will be able to**)
Vì sao em thích`,
    sample: 'My favourite electronic device is my smartwatch. It is small and stylish, and its strap is made of rubber. At present, it can count my steps, check my heart rate and show messages from my phone. It also reminds me to stand up when I study for too long. In the future, I think smartwatches will be able to do much more. They will be able to notice illnesses early and call a doctor for us. They will also be able to translate foreign languages when we travel. Perhaps they will not need charging, because they will use energy from our body. I love my smartwatch because it helps me live a healthier life.',
  },
};
