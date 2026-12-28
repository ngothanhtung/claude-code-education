import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Cuộc sống thành thị';

export const RULES: RuleItem[] = [
  { term: 'Từ tả thành phố', text: 'bustling (nhộn nhịp), packed (chật kín), congested (tắc nghẽn), liveable (đáng sống)' },
  { term: 'Kết hợp từ', text: 'traffic jam, rush hour, public amenities, construction site' },
  { term: 'Từ loại', text: 'entertain (động từ) → entertainment (danh từ)' },
  { term: 'Hậu tố able', text: 'live → liveable: có thể, đáng để' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
bustling | adj | /ˈbʌslɪŋ/ | nhộn nhịp | The night market is always bustling.
congested | adj | /kənˈdʒestɪd/ | tắc nghẽn | The roads are congested after work.
packed | adj | /pækt/ | chật kín người | The bus was packed this morning.
liveable | adj | /ˈlɪvəbl/ | đáng sống | Trees make a city more liveable.
rush hour | n | /ˈrʌʃ aʊə/ | giờ cao điểm | Avoid driving during rush hour.
underground | n | /ˈʌndəɡraʊnd/ | tàu điện ngầm | We took the underground to the museum.
sky train | n | /ˈskaɪ treɪn/ | tàu điện trên cao | The sky train runs above the street.
tram | n | /træm/ | xe điện | Trams run on rails in the street.
construction site | n | /kənˈstrʌkʃn saɪt/ | công trường xây dựng | Dust comes from the construction site.
concrete jungle | n | /ˌkɒŋkriːt ˈdʒʌŋɡl/ | rừng bê tông | Without parks, a city is a concrete jungle.
downtown | adv, n | /ˌdaʊnˈtaʊn/ | trung tâm thành phố | We went downtown to buy books.
public amenities | n | /ˌpʌblɪk əˈmiːnətiz/ | tiện ích công cộng | Parks and libraries are public amenities.
entertainment | n | /ˌentəˈteɪnmənt/ | sự giải trí | The city offers a lot of entertainment.
leftover | n | /ˈleftəʊvə/ | thức ăn thừa | We gave the leftovers to the hens.
pickpocketing | n | /ˈpɪkpɒkɪtɪŋ/ | nạn móc túi | Watch your bag because of pickpocketing.
`);
