import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Nhớ về quá khứ';

export const RULES: RuleItem[] = [
  { term: 'Di sản', text: 'heritage (di sản), monument (công trình tưởng niệm), castle (lâu đài), temple (đền)' },
  { term: 'Hành động', text: 'preserve, found (thành lập), worship (thờ cúng), pay tribute to (tỏ lòng tôn kính)' },
  { term: 'Dễ nhầm', text: 'found (thành lập) có quá khứ là founded; find (tìm thấy) có quá khứ là found' },
  { term: 'Tiền tố, hậu tố', text: 'magnificence → magnificent; community → communal' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
ancient | adj | /ˈeɪnʃənt/ | cổ, cổ xưa | We visited an ancient town.
heritage | n | /ˈherɪtɪdʒ/ | di sản | Folk songs are part of our heritage.
monument | n | /ˈmɒnjumənt/ | công trình tưởng niệm | The monument honours the soldiers.
castle | n | /ˈkɑːsl/ | lâu đài | The king lived in a castle.
temple | n | /ˈtempl/ | đền, miếu | People visit the temple in spring.
magnificent | adj | /mæɡˈnɪfɪsnt/ | tráng lệ | The palace is magnificent.
generation | n | /ˌdʒenəˈreɪʃn/ | thế hệ | Three generations live in this house.
found | v | /faʊnd/ | thành lập | They founded the school in 1950.
worship | v | /ˈwɜːʃɪp/ | thờ cúng | Vietnamese people worship their ancestors.
pay tribute to | v | /ˌpeɪ ˈtrɪbjuːt tə/ | tỏ lòng tôn kính | We paid tribute to our heroes.
anniversary | n | /ˌænɪˈvɜːsəri/ | ngày kỉ niệm | Today is the school’s 50th anniversary.
communal | adj | /kəˈmjuːnl/ | thuộc về cộng đồng, chung | The festival is held at the communal house.
barefoot | adv | /ˈbeəfʊt/ | chân trần | He used to go to school barefoot.
deep-rooted | adj | /ˌdiːp ˈruːtɪd/ | ăn sâu, lâu đời | It is a deep-rooted custom.
contribute | v | /kənˈtrɪbjuːt/ | đóng góp | Everyone contributed to the project.
`);
