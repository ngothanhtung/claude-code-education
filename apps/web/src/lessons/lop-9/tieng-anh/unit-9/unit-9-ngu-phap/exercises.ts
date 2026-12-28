import type { SentenceExercise } from '@/lib/english';

/** Unit 9, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Nối câu với mệnh đề quan hệ',
    de: `Chọn câu nối đúng.
**The student won the contest. She speaks three languages.**`,
    buoc: `The student won the contest. She speaks three languages.
She là the student. Mệnh đề cần cho biết học sinh nào thắng cuộc. || ^The^ ^student^ won the contest. ^She^ speaks three languages.
Thay She bằng **who**, đặt ngay sau the student, không dùng dấu phẩy. || ^The^ ^student^ *who<She* speaks three languages won the contest.`,
    dap: 'The student who speaks three languages won the contest. | The student which speaks three languages won the contest. | The student who she speaks three languages won the contest. | The student speaks three languages won the contest.',
    vi: '**who** làm chủ ngữ của **speaks** nên không bỏ được và không lặp lại **she**.',
  },
  {
    dang: 'Lược bỏ đại từ quan hệ',
    de: `Bỏ đại từ quan hệ trong câu sau. Chọn câu đúng.
**The dictionary that I bought is very useful.**`,
    buoc: `The dictionary that I bought is very useful.
Sau that đã có chủ ngữ I, vậy that là tân ngữ của bought. || The dictionary ^that^ ^I^ ^bought^ is very useful.
Là tân ngữ nên bỏ **that** được. || The dictionary ~that~ I bought is very useful.
Câu sau khi bỏ. || The dictionary I bought is very useful.`,
    dap: 'The dictionary I bought is very useful. | The dictionary I bought it is very useful. | The dictionary bought I is very useful. | The dictionary is I bought very useful.',
    vi: 'Chỉ bỏ được đại từ khi nó là tân ngữ, tức là ngay sau nó còn một chủ ngữ. Các từ khác giữ nguyên trật tự và không thêm **it**.',
  },
  {
    dang: 'Chọn đại từ quan hệ',
    de: `Chọn từ đúng điền vào chỗ trống.
**Singapore is a country ____ people speak several languages.**`,
    buoc: `Singapore is a country ____ people speak several languages.
Sau chỗ trống là câu đầy đủ, danh từ đứng trước chỉ nơi chốn. || Singapore is ^a^ ^country^ ____ people speak several languages.
Thay cho in that country dùng **where**. || Singapore is ^a^ ^country^ *where<____* people speak several languages.`,
    dap: 'where | which | who | that',
    vi: '**people speak several languages** đã đủ chủ ngữ và tân ngữ nên cần **where**. Muốn dùng **which** phải viết **in which**.',
  },
  {
    dang: 'Nối câu với mệnh đề quan hệ',
    de: `Chọn câu nối đúng.
**The word comes from French. You asked me about it.**`,
    buoc: `The word comes from French. You asked me about it.
It chính là the word, là tân ngữ của about. || ^The^ ^word^ comes from French. You asked me about ^it^.
Đặt **that** sau the word, đưa mệnh đề lên, bỏ it. || ^The^ ^word^ *that* you asked me about comes from French.`,
    dap: 'The word that you asked me about comes from French. | The word that you asked me about it comes from French. | The word who you asked me about comes from French. | The word comes from French that you asked me about it.',
    vi: '**that** đã thay cho **it** nên không viết lại **it**. Mệnh đề phải đứng ngay sau **the word**.',
  },
  {
    dang: 'Hòa hợp chủ ngữ và động từ',
    de: `Chọn dạng đúng của động từ **live**.
**The people who ____ next door are from Australia.**`,
    buoc: `The people who ____ next door are from Australia.
Who thay cho the people, số nhiều. || ^The^ ^people^ ^who^ ____ next door ^are^ from Australia.
Động từ sau who chia theo the people: **live**. || ^The^ ^people^ ^who^ *live<____* next door ^are^ from Australia.`,
    dap: 'live | lives | living | is living',
    vi: 'Động từ trong mệnh đề quan hệ chia theo danh từ đứng trước: **the people live**.',
  },
];
