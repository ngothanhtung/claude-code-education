import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Du lịch';

export const RULES: RuleItem[] = [
  { term: 'Loại hình du lịch', text: 'package holiday (trọn gói), self-guided tour (tự đi theo hướng dẫn), food tour, homestay' },
  { term: 'Chuẩn bị chuyến đi', text: 'travel agency (công ty du lịch), itinerary (lịch trình), brochure (tờ giới thiệu)' },
  { term: 'Mùa du lịch', text: 'low season (vắng khách, giá rẻ), high season, peak season (đông khách)' },
  { term: 'Từ loại', text: 'tour → tourist (người), tourism (ngành)' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
package holiday | n | /ˈpækɪdʒ ˌhɒlədeɪ/ | kì nghỉ trọn gói | The package holiday includes meals.
self-guided tour | n | /ˌself ˌɡaɪdɪd ˈtʊə/ | chuyến đi tự khám phá | We chose a self-guided tour of the old town.
homestay | n | /ˈhəʊmsteɪ/ | ở cùng nhà dân | A homestay lets you live with local people.
food tour | n | /ˈfuːd tʊə/ | chuyến đi thưởng thức ẩm thực | We tried ten dishes on the food tour.
travel agency | n | /ˈtrævl ˌeɪdʒənsi/ | công ty du lịch | She works for a travel agency.
itinerary | n | /aɪˈtɪnərəri/ | lịch trình | Our itinerary includes three cities.
brochure | n | /ˈbrəʊʃə/ | tờ giới thiệu | The brochure shows photos of the hotel.
low season | n | /ˈləʊ ˌsiːzn/ | mùa vắng khách | Rooms are cheaper in the low season.
domestic | adj | /dəˈmestɪk/ | trong nước | Domestic tourism is growing.
estimate | v | /ˈestɪmeɪt/ | ước tính | We estimated the cost of the trip.
fixed | adj | /fɪkst/ | cố định | The tour has a fixed price.
wander | v | /ˈwɒndə/ | đi dạo, lang thang | We wandered around the old streets.
hop-on hop-off bus | n | /ˌhɒp ɒn ˌhɒp ˈɒf bʌs/ | xe buýt tham quan lên xuống tự do | Take a hop-on hop-off bus to see the city.
ruinous | adj | /ˈruːɪnəs/ | đổ nát | They repaired the ruinous temple.
world-famous | adj | /ˌwɜːld ˈfeɪməs/ | nổi tiếng thế giới | Pho is a world-famous dish.
`);
