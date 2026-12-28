import type { SentenceExercise } from '@/lib/english';

/** Unit 10, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Nối câu với mệnh đề không xác định',
    de: `Chọn câu nối đúng.
**The Earth is our home. It orbits the Sun.**`,
    buoc: `The Earth is our home. It orbits the Sun.
It là the Earth, chỉ có một nên đã rõ. || ^The^ ^Earth^ is our home. ^It^ orbits the Sun.
Thay It bằng **which**, đặt mệnh đề giữa hai dấu phẩy. || ^The^ ^Earth,<Earth^ *which<It* orbits the ^Sun,<Sun^ is our home.`,
    dap: 'The Earth, which orbits the Sun, is our home. | The Earth that orbits the Sun is our home. | The Earth, that orbits the Sun, is our home. | The Earth, which it orbits the Sun, is our home.',
    vi: 'Trái Đất là duy nhất nên dùng mệnh đề không xác định, có dấu phẩy và không dùng **that**. **which** đã thay cho **it**.',
  },
  {
    dang: 'Chọn đại từ quan hệ',
    de: `Chọn từ đúng điền vào chỗ trống.
**My uncle, ____ works in a nature reserve, loves elephants.**`,
    buoc: `My uncle, ____ works in a nature reserve, loves elephants.
Có hai dấu phẩy: mệnh đề không xác định. My uncle là người. || ^My^ ^uncle,^ ____ works in a nature reserve, loves elephants.
Người làm chủ ngữ dùng **who**. || ^My^ ^uncle,^ *who<____* works in a nature reserve, loves elephants.`,
    dap: 'who | that | which | whose',
    vi: 'Mệnh đề có dấu phẩy không dùng **that**. Chỉ người, làm chủ ngữ của **works** nên dùng **who**.',
  },
  {
    dang: 'Đặt dấu phẩy',
    de: `Câu nào viết đúng dấu phẩy?
**Cat Tien National Park which is in Dong Nai has many rare animals.**`,
    buoc: `Cat Tien National Park which is in Dong Nai has many rare animals.
Tên riêng đã rõ nên mệnh đề chỉ bổ sung thông tin. || ^Cat^ ^Tien^ ^National^ ^Park^ which is in Dong Nai has many rare animals.
Đặt dấu phẩy trước which và sau Dong Nai. || Cat Tien National *Park,<Park* which is in Dong *Nai,<Nai* has many rare animals.`,
    dap: 'Cat Tien National Park, which is in Dong Nai, has many rare animals. | Cat Tien National Park, which is in Dong Nai has many rare animals. | Cat Tien National Park which, is in Dong Nai, has many rare animals. | Cat Tien National Park which is in Dong Nai, has many rare animals.',
    vi: 'Mệnh đề không xác định nằm giữa câu cần đủ hai dấu phẩy, một trước **which** và một ở cuối mệnh đề.',
  },
  {
    dang: 'Xác định hay không xác định',
    de: `Vì sao mệnh đề quan hệ trong câu sau là mệnh đề không xác định?
**Lan’s father, who is a scientist, studies climate change.**`,
    buoc: `Lan’s father, who is a scientist, studies climate change.
Lan’s father đã rõ là ai. Có dấu phẩy ở hai đầu mệnh đề. || ^Lan’s^ ^father,^ who is a ^scientist,^ studies climate change.
Thử bỏ mệnh đề: câu vẫn đủ nghĩa, vậy đây là mệnh đề không xác định. || Lan’s ^father^ ~who~ ~is~ ~a~ ~scientist~ studies climate change.`,
    dap: 'Vì đã rõ là bố của Lan, bỏ mệnh đề đi câu vẫn đủ nghĩa. | Vì mệnh đề nói về người. | Vì mệnh đề có động từ is. | Vì mệnh đề cho biết đang nói về ông bố nào.',
    vi: 'Mệnh đề chỉ thêm thông tin về một người đã rõ. Nếu mệnh đề giúp biết đang nói về ai thì nó là mệnh đề xác định và không có dấu phẩy.',
  },
  {
    dang: 'Nối câu với mệnh đề không xác định',
    de: `Chọn câu nối đúng.
**Jane Goodall wrote many books. Her work was about chimpanzees.**`,
    buoc: `Jane Goodall wrote many books. Her work was about chimpanzees.
Her work: công việc của Jane Goodall, quan hệ sở hữu. || ^Jane^ ^Goodall^ wrote many books. ^Her^ work was about chimpanzees.
Thay Her bằng **whose**, đặt giữa hai dấu phẩy sau tên riêng. || ^Jane^ ^Goodall,<Goodall^ *whose<Her* work was about ^chimpanzees,<chimpanzees^ wrote many books.`,
    dap: 'Jane Goodall, whose work was about chimpanzees, wrote many books. | Jane Goodall, who work was about chimpanzees, wrote many books. | Jane Goodall whose work was about chimpanzees wrote many books. | Jane Goodall, that work was about chimpanzees, wrote many books.',
    vi: 'Sở hữu dùng **whose**. Tên riêng đã rõ nên phải có dấu phẩy.',
  },
];
