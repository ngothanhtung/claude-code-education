import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Lối sống người Việt xưa và nay';

export const RULES: RuleItem[] = [
  { term: 'Gia đình', text: 'nuclear family (gia đình hai thế hệ), extended family (gia đình nhiều thế hệ)' },
  { term: 'Lối sống xưa và nay', text: 'dependent → independent; memorise (học thuộc) và pursue (theo đuổi)' },
  { term: 'Tiền tố in', text: 'thêm vào trước tính từ để có nghĩa ngược lại: dependent → independent' },
  { term: 'Từ loại', text: 'private (tính từ) → privacy (danh từ), free → freedom' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
extended family | n | /ɪkˌstendɪd ˈfæməli/ | gia đình nhiều thế hệ | I grew up in an extended family.
nuclear family | n | /ˌnjuːkliə ˈfæməli/ | gia đình hai thế hệ | A nuclear family has parents and children.
generation gap | n | /ˌdʒenəˈreɪʃn ɡæp/ | khoảng cách thế hệ | Talking helps close the generation gap.
privacy | n | /ˈprɪvəsi/ | sự riêng tư | Teenagers need some privacy.
freedom | n | /ˈfriːdəm/ | sự tự do | Children now have more freedom.
independent | adj | /ˌɪndɪˈpendənt/ | độc lập, tự lập | She is an independent learner.
dependent | adj | /dɪˈpendənt/ | phụ thuộc | Babies are dependent on their parents.
democratic | adj | /ˌdeməˈkrætɪk/ | dân chủ | Our family is quite democratic.
family-oriented | adj | /ˈfæməli ˌɔːrientɪd/ | coi trọng gia đình | My father is family-oriented.
memorise | v | /ˈmeməraɪz/ | học thuộc | We memorised ten new words.
pursue | v | /pəˈsjuː/ | theo đuổi | He wants to pursue his dream.
replace | v | /rɪˈpleɪs/ | thay thế | Phones have replaced letters.
opportunity | n | /ˌɒpəˈtjuːnəti/ | cơ hội | Girls have more opportunities to study.
take notes | v | /ˌteɪk ˈnəʊts/ | ghi chép | I take notes on my tablet.
promote | v | /prəˈməʊt/ | thúc đẩy | The school promotes reading.
`);
