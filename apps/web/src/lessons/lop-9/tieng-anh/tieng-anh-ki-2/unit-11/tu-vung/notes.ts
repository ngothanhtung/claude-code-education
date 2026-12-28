import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Thiết bị điện tử';

export const RULES: RuleItem[] = [
  { term: 'Thiết bị', text: 'smartwatch, e-reader, 3D printer, robotic vacuum cleaner, camcorder' },
  { term: 'Chất liệu', text: 'made of + chất liệu: aluminium, copper, steel, leather, rubber, plastic, cardboard' },
  { term: 'Tính năng', text: 'touchscreen (màn hình cảm ứng), wireless (không dây), portable (dễ mang theo)' },
  { term: 'Từ loại', text: 'care → careful, wire → wireless: less nghĩa là không có' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
smartwatch | n | /ˈsmɑːtwɒtʃ/ | đồng hồ thông minh | My smartwatch counts my steps.
e-reader | n | /ˈiː riːdə/ | máy đọc sách điện tử | An e-reader can store hundreds of books.
3D printer | n | /ˌθriː diː ˈprɪntə/ | máy in 3D | The 3D printer made a small toy.
robotic vacuum cleaner | n | /rəʊˌbɒtɪk ˈvækjuəm ˌkliːnə/ | robot hút bụi | The robotic vacuum cleaner cleans the floor.
camcorder | n | /ˈkæmkɔːdə/ | máy quay phim cầm tay | Dad filmed our trip with a camcorder.
touchscreen | n | /ˈtʌtʃskriːn/ | màn hình cảm ứng | Tap the touchscreen to start.
wireless | adj | /ˈwaɪələs/ | không dây | I use wireless headphones.
portable | adj | /ˈpɔːtəbl/ | dễ mang theo | This speaker is small and portable.
stylish | adj | /ˈstaɪlɪʃ/ | hợp thời trang | The new phone looks stylish.
virtual | adj | /ˈvɜːtʃuəl/ | ảo, qua mạng | We had a virtual meeting.
aluminium | n | /ˌæljəˈmɪniəm/ | nhôm | The laptop is made of aluminium.
copper | n | /ˈkɒpə/ | đồng | Electric wires are made of copper.
steel | n | /stiːl/ | thép | The tool is made of steel.
leather | n | /ˈleðə/ | da | He bought a leather case.
rubber | n | /ˈrʌbə/ | cao su | The wheels are made of rubber.
`);
