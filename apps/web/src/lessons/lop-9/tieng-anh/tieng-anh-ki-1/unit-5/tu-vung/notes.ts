import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Những trải nghiệm';

export const RULES: RuleItem[] = [
  { term: 'Tính từ khen', text: 'amazing, brilliant, exhilarating, thrilling, memorable' },
  { term: 'Tính từ chê', text: 'unpleasant, embarrassing, helpless' },
  { term: 'Đuôi ed và ing', text: 'embarrassed: người cảm thấy; embarrassing: việc gây ra cảm giác' },
  { term: 'Thiên nhiên', text: 'flora (thực vật), fauna (động vật), coral reef (rạn san hô), seabed (đáy biển)' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
memorable | adj | /ˈmemərəbl/ | đáng nhớ | It was a memorable trip.
amazing | adj | /əˈmeɪzɪŋ/ | tuyệt vời | The view from the top was amazing.
brilliant | adj | /ˈbrɪliənt/ | xuất sắc | Our guide had a brilliant idea.
exhilarating | adj | /ɪɡˈzɪləreɪtɪŋ/ | đầy phấn khích | Riding down the hill was exhilarating.
thrilling | adj | /ˈθrɪlɪŋ/ | hồi hộp, li kì | We watched a thrilling boat race.
unpleasant | adj | /ʌnˈpleznt/ | khó chịu | The smell was unpleasant.
embarrassing | adj | /ɪmˈbærəsɪŋ/ | gây xấu hổ | Forgetting her name was embarrassing.
helpless | adj | /ˈhelpləs/ | bất lực | I felt helpless when we got lost.
coral reef | n | /ˈkɒrəl riːf/ | rạn san hô | Many fish live in the coral reef.
seabed | n | /ˈsiːbed/ | đáy biển | We saw starfish on the seabed.
flora | n | /ˈflɔːrə/ | hệ thực vật | The island has rich flora.
fauna | n | /ˈfɔːnə/ | hệ động vật | The park protects local fauna.
explore | v | /ɪkˈsplɔː/ | khám phá | We explored a cave with torches.
snorkelling | n | /ˈsnɔːkəlɪŋ/ | lặn có ống thở | We went snorkelling in Nha Trang.
confidence | n | /ˈkɒnfɪdəns/ | sự tự tin | The course gave me confidence.
`);
