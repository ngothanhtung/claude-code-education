import type { SentenceExercise } from '@/lib/english';

/** Unit 7, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Tường thuật câu hỏi Yes/No',
    de: `Chọn câu tường thuật đúng.
**“Do you like Ha Long Bay?” Mai asked me.**`,
    buoc: `“Do you like Ha Long Bay?” Mai asked me.
Đưa mệnh đề tường thuật lên trước, nối bằng **if**. || Mai asked me *if* do you like Ha Long Bay.
Bỏ trợ động từ do, trở lại trật tự câu kể. || Mai asked me *if* ~do~ you like Ha Long Bay.
Đổi ngôi you thành **I** vì người nghe là me; lùi thì like thành **liked**. || Mai asked me *if* *I<you* *liked<like* Ha Long Bay.`,
    dap: 'Mai asked me if I liked Ha Long Bay. | Mai asked me did I like Ha Long Bay. | Mai asked me if did I like Ha Long Bay. | Mai asked me if you like Ha Long Bay.',
    vi: 'Sau **if** là trật tự câu kể, không có **do** hay **did**. **you** đổi thành **I**, động từ lùi về quá khứ.',
  },
  {
    dang: 'Tường thuật câu hỏi Yes/No',
    de: `Chọn câu tường thuật đúng.
**“Are you a tour guide?” she asked him.**`,
    buoc: `“Are you a tour guide?” she asked him.
Đưa mệnh đề tường thuật lên trước, nối bằng **whether**. || She asked him *whether* are you a tour guide.
Trật tự câu kể: chủ ngữ đứng trước động từ. || She asked him *whether* you are a tour guide.
Đổi ngôi you thành **he**, lùi thì are thành **was**. || She asked him *whether* *he<you* *was<are* a tour guide.`,
    dap: 'She asked him whether he was a tour guide. | She asked him whether was he a tour guide. | She asked him whether he is being a tour guide. | She asked him that he was a tour guide.',
    vi: 'Sau **whether**, chủ ngữ đứng trước động từ. Không dùng **that** để tường thuật câu hỏi.',
  },
  {
    dang: 'Tường thuật câu hỏi Yes/No',
    de: `Chọn câu tường thuật đúng.
**“Can we swim here?” the boys asked the guide.**`,
    buoc: `“Can we swim here?” the boys asked the guide.
Đưa mệnh đề tường thuật lên trước, nối bằng **if**. || The boys asked the guide *if* can we swim here.
Trật tự câu kể: chủ ngữ đứng trước can. || The boys asked the guide *if* we can swim here.
Đổi we thành **they**, can thành **could**, here thành **there**. || The boys asked the guide *if* *they<we* *could<can* swim *there<here*.`,
    dap: 'The boys asked the guide if they could swim there. | The boys asked the guide if could they swim there. | The boys asked the guide if we can swim here. | The boys asked the guide could they swim there.',
    vi: 'Đổi đủ ba chỗ: ngôi, động từ khuyết thiếu và từ chỉ nơi chốn. Sau **if** dùng trật tự câu kể.',
  },
  {
    dang: 'Tường thuật câu hỏi Yes/No',
    de: `Chọn câu tường thuật đúng.
**“Will you visit the cave tomorrow?” he asked us.**`,
    buoc: `“Will you visit the cave tomorrow?” he asked us.
Đưa mệnh đề tường thuật lên trước, nối bằng **if**, trả về trật tự câu kể. || He asked us *if* you will visit the cave tomorrow.
Đổi you thành **we**, will thành **would**. || He asked us *if* *we<you* *would<will* visit the cave tomorrow.
Đổi tomorrow thành **the next day**. || He asked us *if* *we* *would* visit the cave *the next day<tomorrow*.`,
    dap: 'He asked us if we would visit the cave the next day. | He asked us if we will visit the cave tomorrow. | He asked us if would we visit the cave the next day. | He asked us if you would visit the cave the next day.',
    vi: '**you** ở đây là **us** nên đổi thành **we**. **will** đổi thành **would**, **tomorrow** đổi thành **the next day**.',
  },
  {
    dang: 'Chuyển về câu trực tiếp',
    de: `Chọn câu hỏi mà Lan đã nói.
**Lan asked me if I was tired then.**`,
    buoc: `Lan asked me if I was tired then.
Bỏ phần tường thuật và if. || ~Lan~ ~asked~ ~me~ ~if~ I was tired then.
Đổi ngược lại: I thành **you**, was thành **are**, then thành **now**. || *You<I* *are<was* tired *now<then*.
Câu hỏi Yes/No: đưa động từ to be lên trước chủ ngữ. || *Are* *you* tired *now?<now*`,
    dap: '“Are you tired now?” | “You are tired now?” | “Were you tired then?” | “Do you tired now?”',
    vi: 'Lùi thì ngược lại: **was** trở về **are**, **then** trở về **now**. **tired** là tính từ nên dùng **are**, không dùng **do**.',
  },
];
