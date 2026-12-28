import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Kì quan thiên nhiên thế giới';

export const RULES: RuleItem[] = [
  { term: 'Tả cảnh đẹp', text: 'majestic (hùng vĩ), breathtaking, world-famous; paradise (thiên đường)' },
  { term: 'Địa hình', text: 'peak (đỉnh núi), landscape (phong cảnh), cave (hang động)' },
  { term: 'Bảo vệ', text: 'sustainable (bền vững), preserve, support, biodiversity (đa dạng sinh học)' },
  { term: 'Kết hợp từ', text: 'travel destination, annual festival, urgent action' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
natural wonder | n | /ˌnætʃrəl ˈwʌndə/ | kì quan thiên nhiên | Ha Long Bay is a natural wonder.
landscape | n | /ˈlændskeɪp/ | phong cảnh | The landscape of Ha Giang is amazing.
peak | n | /piːk/ | đỉnh núi | We reached the peak at noon.
majestic | adj | /məˈdʒestɪk/ | hùng vĩ | The majestic mountains stood before us.
destination | n | /ˌdestɪˈneɪʃn/ | điểm đến | Sa Pa is a popular travel destination.
biodiversity | n | /ˌbaɪəʊdaɪˈvɜːsəti/ | đa dạng sinh học | The forest has rich biodiversity.
sustainable | adj | /səˈsteɪnəbl/ | bền vững | We should develop sustainable tourism.
annual | adj | /ˈænjuəl/ | hằng năm | The annual festival is in March.
explorer | n | /ɪkˈsplɔːrə/ | nhà thám hiểm | The explorer found a new cave.
admire | v | /ədˈmaɪə/ | ngắm nhìn, ngưỡng mộ | We stopped to admire the view.
access | n, v | /ˈækses/ | lối vào, tiếp cận | There is no road access to the cave.
possess | v | /pəˈzes/ | sở hữu, có | The island possesses rare plants.
permission | n | /pəˈmɪʃn/ | sự cho phép, giấy phép | You need permission to enter the park.
urgent | adj | /ˈɜːdʒənt/ | khẩn cấp | The reef needs urgent protection.
paradise | n | /ˈpærədaɪs/ | thiên đường | The beach is a paradise for swimmers.
`);
