import type { RuleItem } from '@/components/Notebook';
import { readWords } from '@/lib/english';

/** Tên phần, hiện dưới tab */
export const TITLE = 'Cộng đồng địa phương';

export const RULES: RuleItem[] = [
  { term: 'Người làm việc cho cộng đồng', text: 'garbage collector, electrician, firefighter, police officer, delivery person' },
  { term: 'Nghề thủ công', text: 'artisan (người làm), handicraft (sản phẩm), craft village (làng nghề)' },
  { term: 'Từ loại', text: 'special (tính từ) → speciality (danh từ: đặc sản)' },
  { term: 'Cách chọn từ', text: 'xem từ đứng trước và sau chỗ trống để biết cần từ loại gì, rồi tìm từ gợi nghĩa trong câu' },
];

/** từ | từ loại | phiên âm Anh-Anh | nghĩa | ví dụ */
export const WORDS = readWords(`
artisan | n | /ˌɑːtɪˈzæn/ | thợ thủ công, nghệ nhân | The artisan carves small wooden animals.
handicraft | n | /ˈhændikrɑːft/ | sản phẩm thủ công | Tourists like buying local handicrafts.
craft village | n | /ˈkrɑːft vɪlɪdʒ/ | làng nghề | My uncle lives in a craft village near Ha Noi.
pottery | n | /ˈpɒtəri/ | đồ gốm | This pottery was made by hand.
speciality | n | /ˌspeʃiˈæləti/ | đặc sản | Green rice is a speciality of this village.
preserve | v | /prɪˈzɜːv/ | giữ gìn, bảo tồn | We should preserve our old crafts.
fragrance | n | /ˈfreɪɡrəns/ | hương thơm | The tea has a light fragrance of lotus.
suburb | n | /ˈsʌbɜːb/ | ngoại ô | They moved to a quiet suburb.
facility | n | /fəˈsɪləti/ | cơ sở vật chất, tiện nghi | The town has modern sports facilities.
tourist attraction | n | /ˈtʊərɪst əˌtrækʃn/ | điểm thu hút khách du lịch | The old bridge is a tourist attraction.
police officer | n | /pəˈliːs ˌɒfɪsə/ | công an, cảnh sát | A police officer helped the lost child.
firefighter | n | /ˈfaɪəfaɪtə/ | lính cứu hỏa | The firefighters arrived in five minutes.
electrician | n | /ɪˌlekˈtrɪʃn/ | thợ điện | The electrician repaired our lights.
garbage collector | n | /ˈɡɑːbɪdʒ kəˌlektə/ | người thu gom rác | The garbage collector works at night.
delivery person | n | /dɪˈlɪvəri ˌpɜːsn/ | người giao hàng | The delivery person left a parcel at the door.
`);
