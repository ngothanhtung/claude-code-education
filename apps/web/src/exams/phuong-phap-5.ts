import type { Method } from '@/lib/quiz';

/**
 * Phương pháp giải Toán 5 (kiến thức học kì 1, SGK Kết nối tri thức), viết một lần dùng cho cả 36 đề.
 * `toan-5.json` chỉ ghi mã (`"pp":["hinh-thang"]`); `index.ts` thay mã bằng nội dung ở server.
 * Lời văn của dự án, không chép SGK. Số viết như trong đề: phẩy thập phân, "×", ":".
 */
const F = (a: string, b: string) => `$\\frac{${a}}{${b}}$`;

export const METHODS = {
  // ---- Phân số, hỗn số ----
  'pstp': { ten: 'Phân số thập phân', cach: 'Phân số thập phân là phân số có mẫu số là 10; 100; 1 000; …\nMuốn đưa một phân số về phân số thập phân, ta rút gọn (nếu được), rồi nhân hoặc chia cả tử số và mẫu số với cùng một số để mẫu số thành 10; 100; 1 000; …' },
  'rut-gon': { ten: 'Rút gọn phân số', cach: 'Chia cả tử số và mẫu số cho cùng một số lớn hơn 1 mà cả hai đều chia hết. Làm như thế cho đến khi được phân số tối giản.' },
  'ps-hon-so': { ten: 'Viết phân số thành hỗn số', cach: 'Lấy tử số chia cho mẫu số: thương là phần nguyên, số dư là tử số của phần phân số, mẫu số giữ nguyên.' },
  'hon-so-ps': { ten: 'Viết hỗn số thành phân số', cach: `Tử số mới = phần nguyên × mẫu số + tử số. Mẫu số giữ nguyên.` },
  'ps-stp': { ten: 'Viết phân số thành số thập phân', cach: 'Cách 1: đưa về phân số thập phân rồi viết thành số thập phân. Mẫu số có bao nhiêu chữ số 0 thì phần thập phân có bấy nhiêu chữ số.\nCách 2: lấy tử số chia cho mẫu số.' },
  'stp-ps': { ten: 'Viết số thập phân thành phân số thập phân', cach: 'Phần thập phân có bao nhiêu chữ số thì mẫu số có bấy nhiêu chữ số 0 sau chữ số 1. Tử số là số đã cho khi bỏ dấu phẩy.' },
  'hon-so-stp': { ten: 'Viết hỗn số thành số thập phân', cach: 'Phần nguyên giữ nguyên. Đưa phần phân số về mẫu số 10; 100; 1 000 rồi viết sau dấu phẩy, mẫu số có bao nhiêu chữ số 0 thì viết bấy nhiêu chữ số.' },
  'tinh-ps': { ten: 'Tính với phân số, hỗn số', cach: 'Đổi hỗn số thành phân số rồi tính. Nhân: tử số nhân tử số, mẫu số nhân mẫu số. Chia: nhân với phân số đảo ngược của số chia. Cộng, trừ: quy đồng mẫu số trước.' },

  // ---- Số thập phân ----
  'hang': { ten: 'Hàng và giá trị của chữ số', cach: 'Bên phải dấu phẩy lần lượt là hàng phần mười, hàng phần trăm, hàng phần nghìn. Chữ số ở hàng nào thì có giá trị theo hàng đó.' },
  'viet-stp': { ten: 'Viết số thập phân', cach: 'Viết phần nguyên, viết dấu phẩy, rồi viết phần thập phân lần lượt theo hàng phần mười, phần trăm, phần nghìn. Hàng nào không có đơn vị nào thì viết chữ số 0.' },
  'bang-nhau': { ten: 'Số thập phân bằng nhau', cach: 'Viết thêm hoặc bỏ bớt chữ số 0 ở tận cùng bên phải phần thập phân thì được một số thập phân bằng số đó.' },
  'so-sanh': { ten: 'So sánh số thập phân', cach: 'So sánh phần nguyên trước: phần nguyên lớn hơn thì số đó lớn hơn.\nNếu phần nguyên bằng nhau, so sánh lần lượt hàng phần mười, hàng phần trăm, hàng phần nghìn cho đến khi có một hàng khác nhau.' },
  'so-o-giua': { ten: 'Tìm số nằm giữa hai số', cach: 'Viết hai số ở hai đầu có số chữ số ở phần thập phân như nhau, rồi tìm số lớn hơn số bé và bé hơn số lớn.' },
  'lap-so': { ten: 'Lập số từ các chữ số', cach: 'Muốn số lớn nhất, đặt chữ số lớn vào hàng cao trước. Muốn đếm số, chọn chữ số cho từng hàng rồi nhân số cách chọn.' },
  'lam-tron': { ten: 'Làm tròn số thập phân', cach: 'Nhìn chữ số đứng ngay bên phải hàng cần làm tròn. Bé hơn 5: giữ nguyên hàng làm tròn. Từ 5 trở lên: thêm 1 vào hàng làm tròn. Sau đó bỏ các chữ số thập phân ở bên phải.' },

  // ---- Bốn phép tính ----
  'dat-tinh': { ten: 'Đặt tính rồi tính với số thập phân', cach: 'Cộng, trừ: viết các chữ số cùng hàng thẳng cột, dấu phẩy thẳng dấu phẩy, tính như số tự nhiên rồi hạ dấu phẩy thẳng cột. Thiếu chữ số ở phần thập phân thì viết thêm 0.\nNhân: nhân như số tự nhiên, đếm xem cả hai thừa số có bao nhiêu chữ số ở phần thập phân rồi tách ở tích bấy nhiêu chữ số từ phải sang trái.\nChia cho số thập phân: số chia có bao nhiêu chữ số ở phần thập phân thì chuyển dấu phẩy của số bị chia sang phải bấy nhiêu chữ số (thiếu thì thêm 0), bỏ dấu phẩy ở số chia rồi chia như chia cho số tự nhiên.' },
  'cong-tru': { ten: 'Cộng, trừ số thập phân', cach: 'Đặt các chữ số cùng hàng thẳng cột, dấu phẩy thẳng dấu phẩy. Tính như số tự nhiên rồi đặt dấu phẩy ở kết quả thẳng cột. Thiếu chữ số ở phần thập phân thì viết thêm 0.' },
  'nhan': { ten: 'Nhân số thập phân', cach: 'Nhân như số tự nhiên. Cả hai thừa số có bao nhiêu chữ số ở phần thập phân thì tách ở tích bấy nhiêu chữ số, kể từ phải sang trái.' },
  'chia': { ten: 'Chia số thập phân', cach: 'Số chia có bao nhiêu chữ số ở phần thập phân thì chuyển dấu phẩy của số bị chia sang phải bấy nhiêu chữ số (thiếu thì thêm 0). Bỏ dấu phẩy ở số chia rồi chia như chia cho số tự nhiên.' },
  'dich-phay': { ten: 'Nhân, chia nhẩm với 10; 100; 1 000 và 0,1; 0,01; 0,001', cach: 'Nhân với 10; 100; 1 000 (hoặc chia cho 0,1; 0,01; 0,001): chuyển dấu phẩy sang bên phải 1; 2; 3 chữ số.\nChia cho 10; 100; 1 000 (hoặc nhân với 0,1; 0,01; 0,001): chuyển dấu phẩy sang bên trái 1; 2; 3 chữ số.' },
  'thuan-tien': { ten: 'Tính bằng cách thuận tiện', cach: 'Tìm thừa số chung rồi nhóm lại: a × b + a × c = a × (b + c); a × b − a × c = a × (b − c). Số a đứng một mình coi là a × 1.\nĐổi phép chia thành phép nhân: chia cho 0,5 là nhân với 2; chia cho 0,25 là nhân với 4; chia cho 2 là nhân với 0,5.\nĐổi chỗ các thừa số để có tích tròn: 0,25 × 4 = 1; 1,25 × 8 = 10; 12,5 × 8 = 100; 0,5 × 2 = 1.' },
  'bieu-thuc': { ten: 'Tính giá trị biểu thức', cach: 'Có dấu ngoặc thì tính trong ngoặc trước. Không có ngoặc thì nhân, chia trước; cộng, trừ sau. Cùng cộng, trừ hoặc cùng nhân, chia thì làm từ trái sang phải.' },

  // ---- Đơn vị đo ----
  'doi-dt': { ten: 'Đổi đơn vị đo diện tích', cach: '1 km² = 100 ha; 1 ha = 10 000 m²; 1 km² = 1 000 000 m²; 1 m² = 100 dm²; 1 dm² = 100 cm².\nĐổi từ đơn vị lớn sang bé thì nhân, từ bé sang lớn thì chia. Số đo có hai đơn vị thì đổi về cùng một đơn vị rồi cộng lại.' },
  'doi-dai-kl': { ten: 'Đổi đơn vị đo độ dài, khối lượng', cach: 'Độ dài: 1 km = 1 000 m; 1 m = 10 dm = 100 cm. Khối lượng: 1 tấn = 10 tạ = 100 yến = 1 000 kg; 1 tạ = 100 kg; 1 kg = 1 000 g.\nĐổi từ đơn vị lớn sang bé thì nhân, từ bé sang lớn thì chia. Số đo có hai đơn vị thì đổi về cùng một đơn vị rồi cộng lại.' },
  'doi-tg': { ten: 'Đổi đơn vị đo thời gian', cach: '1 giờ = 60 phút. Đổi từ giờ sang phút thì nhân với 60.' },

  // ---- Hình học ----
  'hcn': { ten: 'Chu vi, diện tích hình chữ nhật, hình vuông', cach: 'Hình chữ nhật: chu vi = (dài + rộng) × 2; diện tích = dài × rộng.\nHình vuông: chu vi = cạnh × 4; diện tích = cạnh × cạnh. Các số đo phải cùng đơn vị.' },
  'hcn-nguoc': { ten: 'Tìm một cạnh hình chữ nhật khi biết diện tích', cach: 'Đổi về cùng đơn vị, rồi lấy diện tích chia cho cạnh đã biết.' },
  'tam-giac': { ten: 'Diện tích hình tam giác', cach: 'Diện tích = độ dài đáy × chiều cao : 2 (cùng đơn vị đo).\nVới tam giác vuông, lấy tích hai cạnh góc vuông chia cho 2.' },
  'tam-giac-nguoc': { ten: 'Tìm đáy hoặc chiều cao của hình tam giác', cach: 'Chiều cao = diện tích × 2 : độ dài đáy.\nĐộ dài đáy = diện tích × 2 : chiều cao.' },
  'hinh-thang': { ten: 'Diện tích hình thang', cach: 'Diện tích = (đáy lớn + đáy bé) × chiều cao : 2 (cùng đơn vị đo).\nHình thang vuông có cạnh bên vuông góc với hai đáy, cạnh đó chính là chiều cao.' },
  'hinh-thang-nguoc': { ten: 'Tìm đáy hoặc chiều cao của hình thang', cach: 'Tổng hai đáy = diện tích × 2 : chiều cao. Biết tổng hai đáy thì trừ đi đáy đã biết để tìm đáy kia.\nChiều cao = diện tích × 2 : tổng hai đáy.' },
  'chu-vi-tron': { ten: 'Chu vi hình tròn', cach: 'Chu vi = đường kính × 3,14, hoặc chu vi = bán kính × 2 × 3,14.\nĐường kính gấp 2 lần bán kính. Độ dài phần cong của nửa hình tròn bằng một nửa chu vi.' },
  'dien-tich-tron': { ten: 'Diện tích hình tròn', cach: 'Diện tích = bán kính × bán kính × 3,14. Đề cho đường kính thì lấy đường kính chia cho 2 để tìm bán kính trước.\nDiện tích nửa hình tròn bằng diện tích hình tròn chia cho 2.' },
  'tron-nguoc': { ten: 'Tìm bán kính, đường kính khi biết chu vi', cach: 'Đường kính = chu vi : 3,14. Bán kính = chu vi : 3,14 : 2.' },
  'banh-xe': { ten: 'Quãng đường bánh xe lăn', cach: 'Bánh xe lăn 1 vòng thì đi được quãng đường bằng chu vi của bánh xe. Quãng đường = chu vi × số vòng.' },
  'phan-con-lai': { ten: 'Diện tích phần còn lại', cach: 'Tính diện tích cả hình lớn, tính diện tích phần bị cắt đi (hoặc dùng vào việc khác), rồi lấy hình lớn trừ đi phần đó.' },
  'loi-di': { ten: 'Diện tích lối đi quanh hình tròn', cach: 'Bán kính hình tròn lớn = bán kính hình tròn nhỏ + chiều rộng lối đi.\nDiện tích lối đi = diện tích hình tròn lớn − diện tích hình tròn nhỏ.' },
  'ghep-hinh': { ten: 'Hình ghép từ nhiều hình', cach: 'Chia hình thành các hình đã biết công thức (hình chữ nhật, tam giác, hình thang, hình tròn), tính từng phần rồi cộng lại.\nTính chu vi thì chỉ cộng các đoạn nằm ở mép ngoài.' },
  'yeu-to-hinh': { ten: 'Nhận biết đặc điểm của hình', cach: 'Hình thang có hai đáy song song với nhau. Chiều cao vuông góc với hai đáy. Hình thang vuông có một cạnh bên vuông góc với hai đáy.' },
  'dem-hinh': { ten: 'Đếm hình', cach: 'Đếm theo thứ tự: hình chỉ gồm 1 phần, rồi hình ghép từ 2 phần, 3 phần, … để không bỏ sót và không đếm trùng.' },
  'lat-gach': { ten: 'Tính số viên gạch lát nền', cach: 'Đổi về cùng đơn vị. Số viên gạch = diện tích nền : diện tích một viên gạch.' },

  // ---- Giải toán có lời văn ----
  'ps-cua-so': { ten: 'Tìm phân số của một số', cach: `Muốn tìm ${F('m', 'n')} của một số, ta lấy số đó nhân với ${F('m', 'n')}. "Bằng ${F('m', 'n')}", "gấp 1,6 lần", "0,45 số thóc" đều làm phép nhân.` },
  'biet-ps': { ten: 'Tìm một số khi biết giá trị phân số của nó', cach: `Biết ${F('m', 'n')} của một số thì số đó bằng giá trị đã cho chia cho ${F('m', 'n')}.` },
  'tong-hieu': { ten: 'Tìm hai số khi biết tổng và hiệu', cach: 'Số lớn = (tổng + hiệu) : 2. Số bé = (tổng − hiệu) : 2.\nTìm được một số thì lấy tổng trừ đi để có số kia.' },
  'tong-ti': { ten: 'Tìm hai số khi biết tổng và tỉ số', cach: 'Vẽ sơ đồ đoạn thẳng. Tìm tổng số phần bằng nhau. Lấy tổng chia cho tổng số phần để được giá trị một phần, rồi nhân với số phần của mỗi số.' },
  'hieu-ti': { ten: 'Tìm hai số khi biết hiệu và tỉ số', cach: 'Vẽ sơ đồ đoạn thẳng. Tìm hiệu số phần bằng nhau. Lấy hiệu chia cho hiệu số phần để được giá trị một phần, rồi nhân với số phần của mỗi số.' },
  'rut-don-vi': { ten: 'Bài toán rút về đơn vị', cach: 'Bước 1: tìm giá trị của 1 đơn vị bằng phép chia.\nBước 2: lấy giá trị đó nhân với số đơn vị cần tính.' },
  'thu-hoach': { ten: 'Tính sản lượng theo diện tích', cach: 'Tính diện tích cả mảnh đất. Lấy diện tích đó chia cho phần diện tích mẫu (10 m², 100 m²) để biết gấp mấy lần, rồi nhân với sản lượng của phần mẫu.' },
  'trung-binh': { ten: 'Tìm số trung bình cộng', cach: 'Trung bình cộng = tổng các số : số các số hạng.\nNgược lại, tổng = trung bình cộng × số các số hạng.' },
  'mua-ban': { ten: 'Bài toán mua bán', cach: 'Số tiền = giá một đơn vị × số lượng. Tiền trả lại = tiền đưa − tiền mua. Tiền lãi = tiền bán − tiền vốn.' },
  'nhieu-buoc': { ten: 'Bài toán giải bằng nhiều bước', cach: 'Đọc xem đề hỏi gì, muốn biết điều đó cần biết thêm gì, rồi giải từng bước. Đổi các số đo về cùng đơn vị trước khi tính.' },
  'chia-du': { ten: 'Chia thành các phần bằng nhau', cach: 'Số phần = tổng số lượng : số lượng của một phần. Nếu hỏi "nhiều nhất bao nhiêu" thì chỉ lấy phần nguyên của thương.' },
} satisfies Record<string, Method>;

export type MethodId = keyof typeof METHODS;
