import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về kì quan thiên nhiên và việc bảo vệ chúng
đọc đúng các cụm âm /sl/ và /sn/
tường thuật câu hỏi Yes/No
biết xin phép và đáp lại`,
  start: {
    scene: 'Châu kể với Đức về buổi nói chuyện của một nhà thám hiểm ở trường.',
    talk: `Đức | How was the talk by the explorer yesterday? | Buổi nói chuyện của nhà thám hiểm hôm qua thế nào?
Châu | Fascinating! He showed us photos of majestic mountains and caves. | Cuốn hút lắm! Chú ấy cho xem ảnh những ngọn núi và hang động hùng vĩ.
Đức | Did you ask him any questions? | Bạn có hỏi chú ấy câu nào không?
Châu | Yes. I **asked him if he had** a favourite place. | Có. Mình hỏi chú ấy có nơi yêu thích nào không.
Đức | What did he say? | Chú ấy nói gì?
Châu | He said Son Doong was a paradise for explorers. Then he **asked us whether we wanted** to protect such places. | Chú nói Sơn Đoòng là thiên đường của người thám hiểm. Rồi chú hỏi bọn mình có muốn bảo vệ những nơi như thế không.`,
    notice: `**asked him if he had …**: kể lại câu hỏi **Do you have a favourite place?**
**asked us whether we wanted …**: **whether** dùng giống **if**`,
  },
  words: `Tả cảnh đẹp | **majestic** (hùng vĩ), **breathtaking** (đẹp ngỡ ngàng), **world-famous** (nổi tiếng thế giới). Nơi rất đẹp có thể gọi là **a paradise**.
Địa hình | **peak** là đỉnh núi, **landscape** là phong cảnh, **cave** là hang động.
Bảo vệ | **biodiversity** là đa dạng sinh học, **sustainable tourism** là du lịch bền vững. Việc cần làm ngay: **urgent action**.`,
  sounds: {
    rows: `/sl/ | Đọc s rồi đưa ngay đầu lưỡi lên chân răng, hơi ra hai bên lưỡi. | slow /sləʊ/; sleep /sliːp/; slope /sləʊp/
/sn/ | Đọc s rồi đưa ngay đầu lưỡi lên chân răng, hơi ra đường mũi. | snow /snəʊ/; snake /sneɪk/; snack /snæk/`,
    tip: 'Không chèn âm ơ giữa s và l, n. Chữ **s** câm trong **island** /ˈaɪlənd/.',
  },
  grammar: [
    {
      name: 'Tường thuật câu hỏi Yes/No',
      use: 'Dùng khi kể lại một câu hỏi mà câu trả lời là có hoặc không. Ta thêm **if** hoặc **whether**, đưa về trật tự câu kể và lùi thì.',
      form: `S + asked (somebody) + if, whether + S + V (lùi thì)
S + wanted to know + if, whether + S + V (lùi thì)`,
      examples: `“Do you like hiking?” → She **asked me if I liked** hiking. | Bạn ấy hỏi em có thích đi bộ đường dài không.
“Is the cave open?” → He **asked whether the cave was** open. | Anh ấy hỏi hang có mở cửa không.
“Can you swim?” → They **asked me if I could** swim. | Họ hỏi em có biết bơi không.
“Will it rain tomorrow?” → She **wanted to know if it would** rain **the next day**. | Bạn ấy muốn biết hôm sau trời có mưa không.`,
      note: 'Không giữ trợ động từ **do, does, did** và không để dấu chấm hỏi. Đổi cả ngôi và từ chỉ thời gian, nơi chốn: **today → that day**, **here → there**.',
    },
  ],
  talk: {
    title: 'Asking for permission and responding',
    vi: 'Xin phép và đáp lại',
    ask: `May I take photos here? | Tôi chụp ảnh ở đây được không?
Is it OK if I bring my dog? | Tôi mang chó theo có được không?`,
    reply: `Yes, of course. | Vâng, được chứ.
I’m afraid you can’t. It’s not allowed here. | Tiếc là không được. Ở đây không cho phép.`,
    note: '**May I …?** trang trọng, **Can I …?** thân mật. Từ chối nhẹ nhàng bằng **I’m afraid**.',
  },
  read: {
    title: 'Ha Long Bay',
    text: 'Ha Long Bay is a natural wonder in the north-east of Viet Nam. It became a UNESCO World Heritage Site in 1994. The bay has more than 1,600 islands, and most of them are limestone. Some islands have large caves, and others look like animals or everyday objects. Visitors can admire the landscape from a boat, go kayaking or climb to a peak for a breathtaking view. However, rubbish and too many boats are a threat to the bay. We need sustainable tourism to preserve its beauty for future generations.',
    vi: 'Vịnh Hạ Long là kì quan thiên nhiên ở đông bắc Việt Nam. Vịnh trở thành Di sản Thế giới của UNESCO năm 1994. Vịnh có hơn 1 600 hòn đảo, phần lớn là đảo đá vôi. Một số đảo có hang lớn, số khác trông giống con vật hoặc đồ vật quen thuộc. Du khách có thể ngắm cảnh từ thuyền, chèo kayak hoặc leo lên đỉnh núi để có tầm nhìn đẹp ngỡ ngàng. Tuy nhiên, rác thải và quá nhiều tàu thuyền đang đe dọa vịnh. Chúng ta cần du lịch bền vững để giữ vẻ đẹp ấy cho các thế hệ sau.',
    how: 'Đoạn giới thiệu một nơi thường theo thứ tự: ở đâu, có gì đặc biệt, làm gì ở đó, cần giữ gìn ra sao. Dùng đúng dàn ý này khi nói về một kì quan khác.',
  },
  write: {
    task: 'Viết đoạn văn khoảng 100 từ về một cảnh đẹp thiên nhiên ở địa phương em.',
    outline: `Tên và vị trí
Đặc điểm nổi bật
Du khách có thể làm gì
Cách giữ gìn nơi đó`,
    sample: 'Ban Gioc Waterfall is one of the most beautiful natural wonders in my area. It is in Cao Bang Province, on the border between Viet Nam and China. The water falls over many levels of rock, and it looks majestic in the rainy season. Around the waterfall there are green mountains and rice fields. Visitors can take a bamboo raft to get close to the water, and they can also visit Nguom Ngao Cave nearby. Many people come here to take photos and enjoy the fresh air. To protect this landscape, visitors should not leave rubbish or damage the plants. I am proud to live near such a wonderful place.',
  },
};
