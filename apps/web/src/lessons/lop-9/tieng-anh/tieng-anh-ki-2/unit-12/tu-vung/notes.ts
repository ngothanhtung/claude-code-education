import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Chọn nghề';

export const RULES: RuleItem[] = [
  { term: 'Nghề nghiệp', text: 'surgeon, mechanic, tailor, cashier, hairdresser, software engineer, garment worker' },
  { term: 'Tả công việc', text: 'demanding (vất vả), rewarding (đáng làm), repetitive (lặp lại), well-paid (lương cao)' },
  { term: 'Học nghề', text: 'vocational college, formal training, hands-on experience (kinh nghiệm thực hành)' },
  { term: 'Từ loại', text: 'decide → decision (danh từ), decisive (tính từ: quyết đoán)' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
surgeon | n | /ˈsɜːdʒən/ | bác sĩ phẫu thuật | The surgeon operated for six hours.
mechanic | n | /məˈkænɪk/ | thợ máy | The mechanic repaired our car.
tailor | n | /ˈteɪlə/ | thợ may | The tailor made this suit.
cashier | n | /kæˈʃɪə/ | thu ngân | Pay the cashier, please.
hairdresser | n | /ˈheədresə/ | thợ làm tóc | The hairdresser cut my hair.
software engineer | n | /ˈsɒftweər ˌendʒɪˌnɪə/ | kĩ sư phần mềm | A software engineer writes programs.
garment worker | n | /ˈɡɑːmənt ˌwɜːkə/ | công nhân may | Garment workers sew clothes.
demanding | adj | /dɪˈmɑːndɪŋ/ | đòi hỏi cao, vất vả | Nursing is a demanding job.
rewarding | adj | /rɪˈwɔːdɪŋ/ | đáng làm, bổ ích | Teaching is hard but rewarding.
repetitive | adj | /rɪˈpetətɪv/ | lặp đi lặp lại | Some factory jobs are repetitive.
well-paid | adj | /ˌwel ˈpeɪd/ | lương cao | She has a well-paid job.
decisive | adj | /dɪˈsaɪsɪv/ | quyết đoán | A pilot must be decisive.
vocational college | n | /vəʊˈkeɪʃənl ˌkɒlɪdʒ/ | trường cao đẳng nghề | He studies cooking at a vocational college.
hands-on | adj | /ˌhændz ˈɒn/ | thực hành trực tiếp | The course gives hands-on experience.
take into account | v | /ˌteɪk ɪntu əˈkaʊnt/ | cân nhắc, tính đến | Take your interests into account.
`);
