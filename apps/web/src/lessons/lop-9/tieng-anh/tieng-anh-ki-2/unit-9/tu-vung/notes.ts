import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Tiếng Anh trên thế giới';

export const RULES: RuleItem[] = [
  { term: 'Các loại tiếng Anh', text: 'first language (tiếng mẹ đẻ), second language, official language (ngôn ngữ chính thức)' },
  { term: 'Cách học', text: 'look up (tra từ), pick up (học được tự nhiên), go over (ôn lại)' },
  { term: 'Mức độ', text: 'fluent (trôi chảy), bilingual (nói hai thứ tiếng)' },
  { term: 'Từ mượn', text: 'borrowed word, borrow from: từ lấy từ ngôn ngữ khác' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
variety | n | /vəˈraɪəti/ | biến thể, loại | There are many varieties of English.
first language | n | /ˌfɜːst ˈlæŋɡwɪdʒ/ | tiếng mẹ đẻ | Vietnamese is my first language.
official language | n | /əˌfɪʃl ˈlæŋɡwɪdʒ/ | ngôn ngữ chính thức | English is an official language in India.
bilingual | adj | /ˌbaɪˈlɪŋɡwəl/ | song ngữ | My cousin is bilingual in English and French.
fluent | adj | /ˈfluːənt/ | trôi chảy | She is fluent in three languages.
accent | n | /ˈæksent/ | giọng (vùng miền) | He speaks English with a Scottish accent.
borrowed word | n | /ˌbɒrəʊd ˈwɜːd/ | từ mượn | The word kimono is a borrowed word.
translate | v | /trænzˈleɪt/ | dịch | Can you translate this sentence?
look up | v | /ˌlʊk ˈʌp/ | tra cứu | Look up the word in a dictionary.
pick up | v | /ˌpɪk ˈʌp/ | học được một cách tự nhiên | I picked up some Thai on my trip.
go over | v | /ˌɡəʊ ˈəʊvə/ | ôn lại, xem lại | Go over your notes before the test.
consist of | v | /kənˈsɪst əv/ | bao gồm | The test consists of four parts.
immigrant | n | /ˈɪmɪɡrənt/ | người nhập cư | Many immigrants learn English quickly.
establish | v | /ɪˈstæblɪʃ/ | thành lập | They established a language club.
standard | adj, n | /ˈstændəd/ | chuẩn, tiêu chuẩn | News readers often use standard English.
`);
