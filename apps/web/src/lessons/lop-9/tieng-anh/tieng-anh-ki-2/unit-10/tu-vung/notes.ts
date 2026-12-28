import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Hành tinh Trái Đất';

export const RULES: RuleItem[] = [
  { term: 'Môi trường sống', text: 'habitat, grassland (đồng cỏ), nature reserve (khu bảo tồn), landform (địa hình)' },
  { term: 'Tác hại', text: 'pollutant (chất gây ô nhiễm), climate change, threat (mối đe dọa)' },
  { term: 'Vũ trụ', text: 'outer space, orbit (quỹ đạo, quay quanh), pole (cực)' },
  { term: 'Từ loại', text: 'pollute → pollution (sự ô nhiễm), pollutant (chất gây ô nhiễm)' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
habitat | n | /ˈhæbɪtæt/ | môi trường sống | Forests are the habitat of many animals.
grassland | n | /ˈɡrɑːslænd/ | đồng cỏ | Zebras live on the grassland.
nature reserve | n | /ˈneɪtʃə rɪˌzɜːv/ | khu bảo tồn thiên nhiên | Hunting is banned in the nature reserve.
climate change | n | /ˈklaɪmət tʃeɪndʒ/ | biến đổi khí hậu | Climate change makes the sea level rise.
pollutant | n | /pəˈluːtənt/ | chất gây ô nhiễm | Smoke contains many pollutants.
species | n | /ˈspiːʃiːz/ | loài | Many species are disappearing.
food chain | n | /ˈfuːd tʃeɪn/ | chuỗi thức ăn | Plants start every food chain.
predator | n | /ˈpredətə/ | động vật ăn thịt | Lions are predators.
threat | n | /θret/ | mối đe dọa | Plastic is a threat to sea animals.
vital | adj | /ˈvaɪtl/ | thiết yếu | Clean water is vital for life.
absorb | v | /əbˈzɔːb/ | hấp thụ | Trees absorb carbon dioxide.
orbit | v, n | /ˈɔːbɪt/ | quay quanh, quỹ đạo | The Earth orbits the Sun.
outer space | n | /ˌaʊtə ˈspeɪs/ | vũ trụ | The rocket flew into outer space.
pole | n | /pəʊl/ | cực (Trái Đất) | It is very cold at the poles.
consequence | n | /ˈkɒnsɪkwəns/ | hậu quả | Floods are a consequence of cutting trees.
`);
