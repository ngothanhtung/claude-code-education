import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Lối sống lành mạnh';

export const RULES: RuleItem[] = [
  { term: 'Sức khỏe', text: 'physical health (thể chất), mental health (tinh thần), well-balanced (cân bằng)' },
  { term: 'Việc học', text: 'assignment (bài tập được giao), deadline, due date (hạn nộp), priority (việc ưu tiên)' },
  { term: 'Kết hợp từ', text: 'meet a deadline, manage your time, give priority to' },
  { term: 'Từ loại', text: 'anxious (tính từ) → anxiety (danh từ), distract → distraction' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
physical | adj | /ˈfɪzɪkl/ | thuộc về thể chất | Swimming is good for your physical health.
mental | adj | /ˈmentl/ | thuộc về tinh thần | Talking to friends helps your mental health.
well-balanced | adj | /ˌwel ˈbælənst/ | cân bằng | He tries to have a well-balanced life.
priority | n | /praɪˈɒrəti/ | việc ưu tiên | Sleep should be a priority.
assignment | n | /əˈsaɪnmənt/ | bài tập được giao | I have two assignments this week.
deadline | n | /ˈdedlaɪn/ | thời hạn cuối | The deadline is next Friday.
due date | n | /ˈdjuː deɪt/ | ngày phải nộp | Write the due date in your diary.
distraction | n | /dɪˈstrækʃn/ | điều gây mất tập trung | My phone is a big distraction.
anxiety | n | /æŋˈzaɪəti/ | sự lo lắng | Deep breathing can reduce anxiety.
counsellor | n | /ˈkaʊnsələ/ | người tư vấn | The school counsellor listened to me.
manage | v | /ˈmænɪdʒ/ | quản lí, sắp xếp | She manages her time well.
accomplish | v | /əˈkʌmplɪʃ/ | hoàn thành | We accomplished the task together.
optimistic | adj | /ˌɒptɪˈmɪstɪk/ | lạc quan | Stay optimistic before your exams.
stressed out | adj | /ˌstrest ˈaʊt/ | căng thẳng | He feels stressed out before tests.
mood | n | /muːd/ | tâm trạng | Music puts me in a good mood.
`);
