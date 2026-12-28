import type { UnitLecture } from '@/lib/english';

/** Luyện tập thêm: hội thoại, ví dụ, bài đọc, bài viết do SimBook soạn theo chủ đề và ngữ pháp của Unit, không có trong SGK (cách viết xem lib/english.ts) */
export const LECTURE: UnitLecture = {
  goals: `nói về môi trường sống, chuỗi thức ăn và mối đe dọa với Trái Đất
đọc câu đúng nhịp
dùng mệnh đề quan hệ không xác định
biết thuyết phục và đáp lại`,
  start: {
    scene: 'Tú và Ngân xem một mô hình Trái Đất trong phòng triển lãm.',
    talk: `Tú | Look at this model! The Earth, **which orbits the Sun**, is the only planet we know with life. | Xem mô hình này! Trái Đất, hành tinh quay quanh Mặt Trời, là nơi duy nhất ta biết có sự sống.
Ngân | What are these green and yellow areas? | Những vùng xanh và vàng này là gì?
Tú | They’re habitats: forests, grasslands and deserts. | Là các môi trường sống: rừng, đồng cỏ và sa mạc.
Ngân | Is it true that many species are in danger? | Có đúng là nhiều loài đang gặp nguy hiểm không?
Tú | Yes. My teacher, **who studied biology**, says climate change is a big threat. | Đúng. Cô giáo mình, người từng học ngành sinh học, nói biến đổi khí hậu là mối đe dọa lớn.
Ngân | Then we should do something. Let’s join the tree-planting day! | Vậy thì phải làm gì đó thôi. Tham gia ngày trồng cây đi!`,
    notice: `**The Earth, which orbits the Sun, is …**: mệnh đề giữa hai dấu phẩy chỉ thêm thông tin
Bỏ mệnh đề đó, câu vẫn đủ nghĩa: **The Earth is the only planet we know with life.**`,
  },
  words: `Môi trường sống | **habitat** là nơi một loài sống. **grassland** là đồng cỏ, **nature reserve** là khu bảo tồn.
Chuỗi thức ăn | **food chain** bắt đầu từ thực vật. **predator** là loài săn mồi. **species** dùng cho cả số ít và số nhiều.
Mối đe dọa | **pollutant** là chất gây ô nhiễm, **pollution** là sự ô nhiễm. Hậu quả của việc gì: **a consequence of**.`,
  sounds: {
    rows: `Từ được nhấn | Danh từ, động từ chính, tính từ, trạng từ: đọc to, rõ và dài hơn. | The **bears** are in **danger**.; **Trees** **absorb** the **gas**.
Từ đọc nhẹ | Mạo từ, giới từ, đại từ, trợ động từ: đọc nhanh, nhẹ. | We should **save** the **Earth**.; It is a **threat** to the **sea**.`,
    tip: 'Vỗ tay vào từ in đậm. Khoảng cách giữa các lần vỗ gần bằng nhau, nên có nhiều từ nhẹ ở giữa thì phải đọc chúng nhanh hơn.',
  },
  grammar: [
    {
      name: 'Mệnh đề quan hệ không xác định',
      use: 'Thêm thông tin cho một danh từ đã rõ là ai, là gì. Bỏ mệnh đề đi thì câu vẫn đủ nghĩa.',
      form: `danh từ đã rõ, who (which, whose) + mệnh đề, phần còn lại của câu`,
      examples: `Ha Noi, **which is the capital of Viet Nam**, has many lakes. | Hà Nội, thủ đô của Việt Nam, có nhiều hồ.
My uncle, **who works in a nature reserve**, loves birds. | Chú tôi, người làm ở khu bảo tồn, rất yêu chim.
The blue whale, **whose heart weighs over 100 kilos**, is the largest animal. | Cá voi xanh, loài có quả tim nặng hơn 100 kg, là động vật lớn nhất.`,
      note: 'Luôn có dấu phẩy. Không dùng **that** và không lược bỏ đại từ quan hệ.',
    },
    {
      name: 'Phân biệt với mệnh đề xác định',
      use: 'Hỏi: nếu bỏ mệnh đề, người nghe còn biết đang nói về ai, vật nào không? Còn biết thì là không xác định.',
      form: `tên riêng, my, this, that, vật duy nhất → không xác định, có dấu phẩy
danh từ chung chưa rõ → xác định, không có dấu phẩy`,
      examples: `The Moon, **which orbits the Earth**, has no air. | Mặt Trăng, vật quay quanh Trái Đất, không có không khí. (chỉ có một Mặt Trăng)
Animals **which eat other animals** are predators. | Những động vật ăn động vật khác là loài săn mồi. (không phải mọi động vật)`,
      note: 'Dấu phẩy có thể làm đổi nghĩa cả câu, nên khi viết phải để ý.',
    },
  ],
  talk: {
    title: 'Persuading someone to do something and responding',
    vi: 'Thuyết phục và đáp lại',
    ask: `Why don’t you join us? It’ll be fun. | Sao bạn không tham gia với bọn mình? Vui lắm đấy.
Come on! Just try it once. | Thôi nào! Thử một lần thôi.`,
    reply: `All right, I’ll give it a try. | Được rồi, mình sẽ thử.
I’d love to, but I’m busy that day. | Mình rất muốn, nhưng hôm đó mình bận.`,
    note: 'Lời thuyết phục nên kèm một lí do hoặc lợi ích. Sau **Why don’t you** là động từ nguyên mẫu.',
  },
  read: {
    title: 'Everything is connected',
    text: 'Plants and animals play a vital role on our planet. Trees, which absorb carbon dioxide, help to slow climate change. Their roots also hold the soil and prevent floods. Animals are important too. Bees, which carry pollen from flower to flower, help many fruits and vegetables to grow. Predators keep the food chain in balance. If one species disappears, many others may be in trouble. Sadly, people are destroying habitats and throwing plastic into the sea. We can help by planting trees, using less plastic and supporting nature reserves.',
    vi: 'Thực vật và động vật giữ vai trò thiết yếu trên hành tinh của chúng ta. Cây cối, vốn hấp thụ khí carbon dioxide, giúp làm chậm biến đổi khí hậu. Rễ cây còn giữ đất và ngăn lũ lụt. Động vật cũng quan trọng. Ong, loài mang phấn hoa từ hoa này sang hoa khác, giúp nhiều loại rau quả phát triển. Loài săn mồi giữ chuỗi thức ăn cân bằng. Nếu một loài biến mất, nhiều loài khác có thể gặp khó khăn. Đáng buồn là con người đang phá hủy môi trường sống và thải nhựa xuống biển. Chúng ta có thể giúp bằng cách trồng cây, dùng ít nhựa hơn và ủng hộ các khu bảo tồn.',
    how: 'Tìm ý chính của từng phần: vai trò của cây, vai trò của động vật, mối đe dọa, việc cần làm. Khi nói, ghép một mối đe dọa với một cách bảo vệ.',
  },
  write: {
    task: 'Viết đoạn tóm tắt một bài em vừa nghe hoặc đọc. Mẫu dưới đây tóm tắt bài đọc ở trên.',
    outline: `Đọc hoặc nghe hết, ghi ý chính của từng phần
Bỏ ví dụ và chi tiết nhỏ
Viết lại bằng lời của mình, dài không quá nửa bài gốc
Không thêm ý kiến riêng`,
    sample: 'The passage is about why plants and animals matter. Trees slow climate change and prevent floods, while animals help plants to grow and keep the food chain in balance. We can protect them by planting trees and using less plastic.',
  },
};
