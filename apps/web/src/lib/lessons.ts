/**
 * Danh sách lớp → môn → chủ đề → bài: nguồn duy nhất cho trang mục lục, thanh chuyển bài,
 * đường dẫn ngược (breadcrumb) và tiêu đề trang.
 * Đường dẫn theo mẫu /lop/<số>/<môn>/<bài>: / (chọn lớp) → /lop/9 (các môn) → /lop/9/vat-ly (các chủ đề và bài)
 * → /lop/9/vat-ly/thau-kinh (bài) → /lop/9/vat-ly/thau-kinh/mo-phong (mô phỏng của bài có lý thuyết).
 * Trang chủ đề có thêm đoạn chu-de vì chủ đề và bài có thể trùng tên: /lop/9/vat-ly/chu-de/quang-hoc.
 * Mã nguồn xếp theo lớp → môn → chủ đề (dùng GRADES[].id, SUBJECTS[].slug, TOPICS[].id):
 *   src/lessons/<lop>/<mon>/<chu-de>/<slug>/   Lesson.tsx, sketch.ts, exercises.ts (5 bài tập)
 *   src/app/lop/<số>/<mon>/(<chu-de>)/<slug>/page.tsx   (chủ đề là route group, không có trong URL)
 * Thêm bài mới: thêm một mục vào LESSONS, tạo hai thư mục trên đúng lớp/môn/chủ đề,
 * và thêm hình thu nhỏ trong components/LessonThumbs.tsx.
 */
export const GRADES = [
  { id: 'lop-5', no: '5', title: 'Lớp 5', level: 'Tiểu học' },
  { id: 'lop-9', no: '9', title: 'Lớp 9', level: 'Trung học cơ sở' },
] as const;

export type GradeId = (typeof GRADES)[number]['id'];

export const SUBJECTS = [
  {
    id: 'toan-5', slug: 'toan', grade: 'lop-5', title: 'Toán',
    note: 'Theo mục lục SGK Toán 5, bộ Kết nối tri thức với cuộc sống. Mỗi bài ghi số bài tương ứng trong sách. Chủ đề 6 và 12 là phần ôn tập, chưa có mô phỏng.',
    calculator: false, periodicTable: false,
  },
  {
    id: 'toan-9', slug: 'toan', grade: 'lop-9', title: 'Toán',
    note: 'Theo mục lục SGK Toán 9, bộ Kết nối tri thức với cuộc sống. Mỗi bài ghi số bài tương ứng trong sách.',
    calculator: true, periodicTable: false,
  },
  {
    id: 'vat-ly-9', slug: 'vat-ly', grade: 'lop-9', title: 'Vật lý',
    note: 'Phần Vật lý trong SGK Khoa học tự nhiên 9, bộ Kết nối tri thức với cuộc sống (chương 1 đến 5). Mỗi bài ghi số bài tương ứng trong sách.',
    /** Hiện nút "Máy tính" (máy tính khoa học nổi) trong mọi bài của môn */
    calculator: true,
    periodicTable: false,
  },
  {
    id: 'hoa-hoc-9', slug: 'hoa-hoc', grade: 'lop-9', title: 'Hóa học',
    note: 'Phần Hóa học trong SGK Khoa học tự nhiên 9, bộ Kết nối tri thức với cuộc sống (chương 6 đến 10). Mỗi bài ghi số bài tương ứng trong sách.',
    calculator: true,
    /** Hiện nút "Bảng tuần hoàn" (tra cứu nguyên tố, tính khối lượng mol) */
    periodicTable: true,
  },
  {
    id: 'sinh-hoc-9', slug: 'sinh-hoc', grade: 'lop-9', title: 'Sinh học',
    note: 'Phần Sinh học trong SGK Khoa học tự nhiên 9, bộ Kết nối tri thức với cuộc sống (chương 11 đến 14). Mỗi bài ghi số bài tương ứng trong sách.',
    calculator: true, periodicTable: false,
  },
  {
    id: 'tieng-anh-9', slug: 'tieng-anh', grade: 'lop-9', title: 'Tiếng Anh',
    note: 'Theo 12 Unit của SGK Tiếng Anh 9 Global Success, bộ Kết nối tri thức với cuộc sống. Mỗi Unit có ba bài: từ vựng, phát âm và ngữ pháp. Câu ví dụ và bài tập do SimBook tự soạn.',
    calculator: false, periodicTable: false,
  },
] as const satisfies readonly {
  id: string; slug: string; grade: GradeId; title: string; note: string; calculator: boolean; periodicTable: boolean;
}[];

export type SubjectId = (typeof SUBJECTS)[number]['id'];

export const TOPICS = [
  {
    id: 'on-tap-bo-sung',
    subject: 'toan-5',
    title: 'Ôn tập và bổ sung',
    intro: 'Chia hình thành các phần bằng nhau để hiểu phân số thập phân, quy đồng mẫu số và hỗn số.',
  },
  {
    id: 'so-thap-phan',
    subject: 'toan-5',
    title: 'Số thập phân',
    intro: 'Tô lưới 100 ô, đặt số vào bảng hàng và tia số để đọc, viết, so sánh và làm tròn số thập phân.',
  },
  {
    id: 'don-vi-dien-tich',
    subject: 'toan-5',
    title: 'Một số đơn vị đo diện tích',
    intro: 'Dời dấu phẩy trong bảng đơn vị để đổi số đo, từ ki-lô-mét vuông, héc-ta đến mi-li-mét vuông.',
  },
  {
    id: 'phep-tinh-so-thap-phan',
    subject: 'toan-5',
    title: 'Các phép tính với số thập phân',
    intro: 'Đặt tính từng cột, đếm ô vuông, dời dấu phẩy rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'hinh-phang',
    subject: 'toan-5',
    title: 'Một số hình phẳng. Chu vi và diện tích',
    intro: 'Cắt, xoay, lăn và ghép hình để thấy công thức tính chu vi, diện tích từ đâu mà có.',
  },
  {
    id: 'ti-so',
    subject: 'toan-5',
    title: 'Tỉ số và các bài toán liên quan',
    intro: 'Vẽ sơ đồ đoạn thẳng, tô lưới phần trăm, đo trên bản đồ rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'the-tich',
    subject: 'toan-5',
    title: 'Thể tích. Đơn vị đo thể tích',
    intro: 'Đếm và xếp các hình lập phương để hiểu thể tích, xăng-ti-mét khối, đề-xi-mét khối và mét khối.',
  },
  {
    id: 'dien-tich-the-tich-hinh-khoi',
    subject: 'toan-5',
    title: 'Diện tích và thể tích của một số hình khối',
    intro: 'Mở hộp ra thành hình khai triển, xếp đầy hộp bằng các hình lập phương nhỏ để tính diện tích và thể tích.',
  },
  {
    id: 'chuyen-dong',
    subject: 'toan-5',
    title: 'Số đo thời gian. Vận tốc, quãng đường, thời gian',
    intro: 'Tính với số đo thời gian, cho xe chạy rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'thong-ke-xac-suat',
    subject: 'toan-5',
    title: 'Một số yếu tố thống kê và xác suất',
    intro: 'Đọc biểu đồ hình quạt tròn, làm thí nghiệm nhiều lần rồi ghi lại kết quả.',
  },
  {
    id: 'phuong-trinh-bac-nhat-hai-an',
    subject: 'toan-9',
    title: 'Phương trình và hệ hai phương trình bậc nhất hai ẩn',
    intro: 'Vẽ các đường thẳng nghiệm, tìm điểm chung của chúng rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'phuong-trinh-bat-phuong-trinh',
    subject: 'toan-9',
    title: 'Phương trình và bất phương trình bậc nhất một ẩn',
    intro: 'Thử các số trên trục số, xem đồ thị cắt nhau ở đâu rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'can-bac-hai-can-bac-ba',
    subject: 'toan-9',
    title: 'Căn bậc hai và căn bậc ba',
    intro: 'Tìm cạnh hình vuông từ diện tích, cạnh hình lập phương từ thể tích và biến đổi biểu thức chứa căn bằng hình.',
  },
  {
    id: 'he-thuc-luong',
    subject: 'toan-9',
    title: 'Hệ thức lượng trong tam giác vuông',
    intro: 'Đổi cạnh và góc của tam giác vuông, đo chiều cao gián tiếp rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'duong-tron',
    subject: 'toan-9',
    title: 'Đường tròn',
    intro: 'Di chuyển điểm, đường thẳng và đường tròn để thấy vị trí tương đối; tính độ dài cung và diện tích hình quạt.',
  },
  {
    id: 'ham-so-phuong-trinh-bac-hai',
    subject: 'toan-9',
    title: 'Hàm số y = ax² (a ≠ 0). Phương trình bậc hai một ẩn',
    intro: 'Vẽ parabol, tìm chỗ parabol cắt trục Ox rồi đối chiếu với cách giải bằng công thức nghiệm.',
  },
  {
    id: 'tan-so',
    subject: 'toan-9',
    title: 'Tần số và tần số tương đối',
    intro: 'Đếm từng số liệu, dựng bảng và biểu đồ rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'xac-suat',
    subject: 'toan-9',
    title: 'Xác suất của biến cố trong một số mô hình xác suất đơn giản',
    intro: 'Liệt kê mọi kết quả có thể của phép thử, đếm kết quả thuận lợi rồi tính xác suất.',
  },
  {
    id: 'ngoai-tiep-noi-tiep',
    subject: 'toan-9',
    title: 'Đường tròn ngoại tiếp và đường tròn nội tiếp',
    intro: 'Di chuyển đỉnh trên đường tròn, dựng đường tròn ngoại tiếp, nội tiếp và quay đa giác đều.',
  },
  {
    id: 'hinh-khoi',
    subject: 'toan-9',
    title: 'Một số hình khối trong thực tiễn',
    intro: 'Xoay hình 3D, đổi kích thước, xem mặt xung quanh trải phẳng hoặc đổ nước rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'nang-luong-co-hoc',
    subject: 'vat-ly-9',
    title: 'Năng lượng cơ học',
    intro: 'Đổi khối lượng, độ cao, thời gian; xem năng lượng chuyển hóa rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'quang-hoc',
    subject: 'vat-ly-9',
    title: 'Ánh sáng',
    intro: 'Đổi góc tới, môi trường, vị trí vật; xem đường truyền tia sáng rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'dien-hoc',
    subject: 'vat-ly-9',
    title: 'Điện',
    intro: 'Đổi hiệu điện thế, điện trở, cách mắc; quan sát dòng điện trong mạch rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'dien-tu',
    subject: 'vat-ly-9',
    title: 'Điện từ',
    intro: 'Di chuyển nam châm, quay khung dây, đổi tần số; quan sát dòng điện xoay chiều rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'nang-luong-cuoc-song',
    subject: 'vat-ly-9',
    title: 'Năng lượng với cuộc sống',
    intro: 'Theo dõi năng lượng từ Mặt Trời, nhiên liệu hóa thạch, gió và nước chuyển thành điện năng rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'kim-loai',
    subject: 'hoa-hoc-9',
    title: 'Kim loại. Sự khác nhau cơ bản giữa phi kim và kim loại',
    intro: 'Chọn kim loại, dung dịch, khối lượng; quan sát phản ứng trong ống nghiệm rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'hydrocarbon',
    subject: 'hoa-hoc-9',
    title: 'Chất hữu cơ. Hydrocarbon và nguồn nhiên liệu',
    intro: 'Quan sát mô hình phân tử và phương trình hóa học động, đổi lượng chất rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'ruou-axit',
    subject: 'hoa-hoc-9',
    title: 'Ethylic alcohol và acetic acid',
    intro: 'Đổi lượng chất, dạng phản ứng; xem phương trình hóa học bằng mô hình phân tử rồi đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'hop-chat-thien-nhien',
    subject: 'hoa-hoc-9',
    title: 'Lipid, carbohydrate, protein, polymer',
    intro: 'Các hợp chất hữu cơ trong đời sống: đổi khối lượng nguyên liệu, hiệu suất và đối chiếu với bài giải bên dưới.',
  },
  {
    id: 'vo-trai-dat',
    subject: 'hoa-hoc-9',
    title: 'Khai thác tài nguyên từ vỏ Trái Đất',
    intro: 'Khoáng vật, đá vôi, silicate và nhiên liệu hóa thạch: tính lượng kim loại, sản phẩm và khí CO₂ thải ra.',
  },
  {
    id: 'di-truyen-mendel',
    subject: 'sinh-hoc-9',
    title: 'Di truyền học Mendel. Cơ sở phân tử của hiện tượng di truyền',
    intro: 'Cho đậu Hà Lan lai với nhau, ghép cặp base, phiên mã và dịch mã để thấy gene quy định tính trạng như thế nào.',
  },
  {
    id: 'di-truyen-nhiem-sac-the',
    subject: 'sinh-hoc-9',
    title: 'Di truyền nhiễm sắc thể',
    intro: 'Xếp bộ nhiễm sắc thể, theo dõi từng kì phân bào rồi đối chiếu số nhiễm sắc thể với bài giải bên dưới.',
  },
  {
    id: 'di-truyen-doi-song',
    subject: 'sinh-hoc-9',
    title: 'Di truyền học với con người và đời sống',
    intro: 'Tính khả năng con mắc bệnh di truyền, chuyển gene vào vi khuẩn và so sánh các mẫu DNA.',
  },
  {
    id: 'tien-hoa',
    subject: 'sinh-hoc-9',
    title: 'Tiến hóa',
    intro: 'Theo dõi quần thể thay đổi qua các thế hệ và quay ngược thời gian về lúc sự sống bắt đầu.',
  },
  // Tiếng Anh 9: mỗi Unit của SGK Global Success là một chủ đề
  {
    id: 'unit-1',
    subject: 'tieng-anh-9',
    title: 'Local community',
    intro: 'Cộng đồng địa phương: người giúp đỡ cộng đồng, nghề thủ công và đặc sản quê em.',
  },
  {
    id: 'unit-2',
    subject: 'tieng-anh-9',
    title: 'City life',
    intro: 'Cuộc sống thành thị: giao thông, tiện ích và những vấn đề của thành phố.',
  },
  {
    id: 'unit-3',
    subject: 'tieng-anh-9',
    title: 'Healthy living for teens',
    intro: 'Lối sống lành mạnh: sức khỏe thể chất, tinh thần và cách sắp xếp thời gian.',
  },
  {
    id: 'unit-4',
    subject: 'tieng-anh-9',
    title: 'Remembering the past',
    intro: 'Nhớ về quá khứ: di sản, phong tục và cuộc sống ngày xưa.',
  },
  {
    id: 'unit-5',
    subject: 'tieng-anh-9',
    title: 'Our experiences',
    intro: 'Những trải nghiệm: các chuyến đi, khóa học và cảm xúc khi trải nghiệm.',
  },
  {
    id: 'unit-6',
    subject: 'tieng-anh-9',
    title: 'Vietnamese lifestyle: Then and now',
    intro: 'Lối sống người Việt xưa và nay: thay đổi trong gia đình, cách học và cách sống.',
  },
  {
    id: 'unit-7',
    subject: 'tieng-anh-9',
    title: 'Natural wonders of the world',
    intro: 'Kì quan thiên nhiên thế giới: cảnh đẹp thiên nhiên và việc giữ gìn chúng.',
  },
  {
    id: 'unit-8',
    subject: 'tieng-anh-9',
    title: 'Tourism',
    intro: 'Du lịch: các loại hình du lịch và việc chuẩn bị chuyến đi.',
  },
  {
    id: 'unit-9',
    subject: 'tieng-anh-9',
    title: 'World Englishes',
    intro: 'Tiếng Anh trên thế giới: các biến thể tiếng Anh, từ mượn và cách học ngoại ngữ.',
  },
  {
    id: 'unit-10',
    subject: 'tieng-anh-9',
    title: 'Planet Earth',
    intro: 'Hành tinh Trái Đất: môi trường sống, chuỗi thức ăn và mối đe dọa với Trái Đất.',
  },
  {
    id: 'unit-11',
    subject: 'tieng-anh-9',
    title: 'Electronic devices',
    intro: 'Thiết bị điện tử: thiết bị, chất liệu và tính năng.',
  },
  {
    id: 'unit-12',
    subject: 'tieng-anh-9',
    title: 'Career choices',
    intro: 'Chọn nghề: nghề nghiệp, tính chất công việc và con đường học nghề.',
  },
] as const satisfies readonly { id: string; subject: SubjectId; title: string; intro: string }[];

export type TopicId = (typeof TOPICS)[number]['id'];

export const LESSONS = [
  // ---------------- Toán 5: theo mục lục SGK Kết nối tri thức (sgk = bài tương ứng trong sách) ----------------
  {
    slug: 'phan-so-thap-phan',
    topic: 'on-tap-bo-sung',
    sgk: 'Bài 4',
    nav: 'Phân số thập phân',
    title: 'Phân số thập phân',
    summary:
      'Kẻ thêm các đường chia đều một hình để đổi phân số thành phân số có mẫu số 10 hoặc 100 mà phần tô màu không đổi.',
    rule: { term: 'Phân số thập phân', text: 'phân số có mẫu số là 10; 100; 1 000;…' },
  },
  {
    slug: 'cong-tru-phan-so',
    topic: 'on-tap-bo-sung',
    sgk: 'Bài 6',
    nav: 'Cộng, trừ phân số',
    title: 'Cộng, trừ hai phân số khác mẫu số',
    summary:
      'Chia hai hình thành các ô bằng nhau để quy đồng mẫu số, rồi gộp vào hoặc bớt đi các ô đã tô màu.',
    rule: { term: 'Cộng, trừ hai phân số khác mẫu số', text: 'quy đồng mẫu số, rồi cộng, trừ hai tử số' },
  },
  {
    slug: 'hon-so',
    topic: 'on-tap-bo-sung',
    sgk: 'Bài 7',
    nav: 'Hỗn số',
    title: 'Hỗn số',
    summary:
      'Tô màu từng hình tròn cho đến hết để thấy hỗn số gồm phần nguyên và phần phân số, và viết phân số thập phân thành hỗn số.',
    rule: { term: 'Hỗn số', text: 'phần nguyên và phần phân số (phần phân số bé hơn 1)' },
  },
  {
    slug: 'khai-niem-so-thap-phan',
    topic: 'so-thap-phan',
    sgk: 'Bài 10',
    nav: 'Số thập phân',
    title: 'Khái niệm số thập phân',
    summary:
      'Tô từng cột, từng ô của hình vuông chia 100 phần để thấy giá trị của chữ số ở hàng phần mười, phần trăm, phần nghìn.',
    rule: { term: 'Số thập phân', text: 'phần nguyên và phần thập phân, phân cách bằng dấu phẩy' },
  },
  {
    slug: 'so-sanh-so-thap-phan',
    topic: 'so-thap-phan',
    sgk: 'Bài 11',
    nav: 'So sánh',
    title: 'So sánh các số thập phân',
    summary:
      'Đặt hai số thẳng cột rồi so sánh lần lượt từ hàng cao đến hàng thấp, sau đó kiểm tra lại trên tia số.',
    rule: { term: 'So sánh', text: 'phần nguyên trước, rồi lần lượt hàng phần mười, phần trăm,…' },
  },
  {
    slug: 'lam-tron-so-thap-phan',
    topic: 'so-thap-phan',
    sgk: 'Bài 13',
    nav: 'Làm tròn',
    title: 'Làm tròn số thập phân',
    summary:
      'Xem số nằm gần mốc nào hơn trên tia số để làm tròn đến số tự nhiên gần nhất, đến hàng phần mười hoặc hàng phần trăm.',
    rule: { term: 'Làm tròn', text: 'chữ số bên phải hàng làm tròn bé hơn 5 thì làm tròn xuống, còn lại làm tròn lên' },
  },
  {
    slug: 'doi-don-vi-do',
    topic: 'don-vi-dien-tich',
    sgk: 'Bài 12, 15, 16',
    nav: 'Đổi đơn vị',
    title: 'Đổi đơn vị đo',
    summary:
      'Đổi số đo độ dài, khối lượng, diện tích, thể tích bằng bảng đơn vị. Dấu phẩy chuyển qua từng cột, mỗi cột có số chữ số đúng bằng quan hệ giữa hai đơn vị.',
    rule: { term: 'Đơn vị đo diện tích', text: '$1\\,\\text{km}^2 = 100\\,\\text{ha}$; $1\\,\\text{ha} = 10\\,000\\,\\text{m}^2$' },
  },
  {
    slug: 'cong-tru-so-thap-phan',
    topic: 'phep-tinh-so-thap-phan',
    sgk: 'Bài 19, 20',
    nav: 'Cộng, trừ',
    title: 'Phép cộng, phép trừ số thập phân',
    summary:
      'Đặt tính thẳng cột dấu phẩy, tính từng cột từ phải sang trái và xem chữ số nhớ được chuyển sang cột bên cạnh.',
    rule: { term: 'Đặt tính', text: 'các chữ số cùng hàng thẳng cột, dấu phẩy thẳng cột dấu phẩy' },
  },
  {
    slug: 'nhan-so-thap-phan',
    topic: 'phep-tinh-so-thap-phan',
    sgk: 'Bài 21',
    nav: 'Nhân',
    title: 'Phép nhân số thập phân',
    summary:
      'Đếm ô vuông 1 dm² trong hình chữ nhật có cạnh là số thập phân để thấy vì sao phải tách chữ số ở phần thập phân của tích.',
    rule: { term: 'Số chữ số ở phần thập phân của tích', text: 'tổng số chữ số ở phần thập phân của hai thừa số' },
  },
  {
    slug: 'chia-so-thap-phan',
    topic: 'phep-tinh-so-thap-phan',
    sgk: 'Bài 22',
    nav: 'Chia',
    title: 'Phép chia số thập phân',
    summary:
      'Đặt tính chia từng bước: lấy từng chữ số xuống, viết dấu phẩy vào thương đúng lúc, chuyển dấu phẩy khi số chia là số thập phân.',
    rule: { term: 'Chia cho số thập phân', text: 'chuyển dấu phẩy ở hai số sang phải như nhau để số chia là số tự nhiên, rồi chia' },
  },
  {
    slug: 'nhan-chia-10-100-1000',
    topic: 'phep-tinh-so-thap-phan',
    sgk: 'Bài 23',
    nav: 'Nhân, chia với 10; 0,1',
    title: 'Nhân, chia số thập phân với 10; 100; 1 000; … hoặc với 0,1; 0,01; 0,001; …',
    summary:
      'Dấu phẩy nhảy qua từng chữ số sang phải hoặc sang trái, tự thêm chữ số 0 khi thiếu.',
    rule: { term: 'Nhân với 10; 100; 1 000', text: 'chuyển dấu phẩy sang bên phải một, hai, ba chữ số' },
  },
  {
    slug: 'dien-tich-tam-giac-hinh-thang',
    topic: 'hinh-phang',
    sgk: 'Bài 25, 26',
    nav: 'Tam giác, hình thang',
    title: 'Diện tích hình tam giác, hình thang',
    summary:
      'Cắt và xoay các mảnh hình để thấy vì sao phải chia 2: tam giác ghép thành hình chữ nhật, hình thang ghép thành tam giác có đáy bằng tổng hai đáy.',
    rule: { term: 'Diện tích hình thang', text: '(đáy lớn + đáy bé) × chiều cao : 2' },
  },
  {
    slug: 'hinh-tron',
    topic: 'hinh-phang',
    sgk: 'Bài 27',
    nav: 'Hình tròn',
    title: 'Chu vi và diện tích hình tròn',
    summary:
      'Lăn hình tròn để trải chu vi ra thành đoạn thẳng dài hơn 3 lần đường kính. Cắt hình tròn thành 16 hình quạt rồi xếp lại thành gần một hình chữ nhật.',
    rule: { term: 'Diện tích hình tròn', text: 'bán kính × bán kính × 3,14' },
  },
  {
    slug: 'ti-so-phan-tram',
    topic: 'ti-so',
    sgk: 'Bài 36, 40',
    nav: 'Tỉ số phần trăm',
    title: 'Tỉ số. Tỉ số phần trăm',
    summary:
      'So sánh hai số bằng tỉ số, rồi tô lưới 100 ô để thấy tỉ số phần trăm của hai số.',
    rule: { term: 'Tỉ số phần trăm của a và b', text: 'thương của a và b nhân nhẩm với 100, viết thêm kí hiệu %' },
  },
  {
    slug: 'ti-le-ban-do',
    topic: 'ti-so',
    sgk: 'Bài 37',
    nav: 'Tỉ lệ bản đồ',
    title: 'Tỉ lệ bản đồ và ứng dụng',
    summary:
      'Đo từng xăng-ti-mét trên bản đồ, mỗi xăng-ti-mét ứng với một độ dài thật ngoài thực tế.',
    rule: { term: 'Độ dài thật', text: 'độ dài trên bản đồ × số lần thu nhỏ' },
  },
  {
    slug: 'tim-hai-so-tong-hieu-ti',
    topic: 'ti-so',
    sgk: 'Bài 38, 39',
    nav: 'Tổng – tỉ, hiệu – tỉ',
    title: 'Tìm hai số khi biết tổng (hiệu) và tỉ số của hai số đó',
    summary:
      'Vẽ sơ đồ đoạn thẳng gồm các phần bằng nhau, tìm giá trị một phần rồi tìm từng số.',
    rule: { term: 'Tổng và tỉ số', text: 'tổng : tổng số phần bằng nhau × số phần của mỗi số' },
  },
  {
    slug: 'gia-tri-phan-tram',
    topic: 'ti-so',
    sgk: 'Bài 41',
    nav: 'Giá trị phần trăm',
    title: 'Tìm giá trị phần trăm của một số',
    summary:
      'Chia một số thành 100 phần bằng nhau rồi lấy số phần cần tìm, áp dụng vào bài toán giảm giá.',
    rule: { term: 'Tìm 30% của một số', text: 'số đó × 30 : 100' },
  },
  {
    slug: 'don-vi-do-the-tich',
    topic: 'the-tich',
    sgk: 'Bài 45, 46, 47',
    nav: 'cm³, dm³, m³',
    title: 'Thể tích của một hình. Xăng-ti-mét khối, đề-xi-mét khối, mét khối',
    summary:
      'Đếm hình lập phương 1 cm³ để biết thể tích của một hình; xếp từng hàng, từng lớp để thấy 1 dm³ bằng 1 000 cm³.',
    rule: { term: 'Đề-xi-mét khối', text: '$1\\,\\text{dm}^3 = 1\\,000\\,\\text{cm}^3$' },
  },
  {
    slug: 'dien-tich-xung-quanh-toan-phan',
    topic: 'dien-tich-the-tich-hinh-khoi',
    sgk: 'Bài 49, 50, 51',
    nav: 'Diện tích xung quanh',
    title: 'Diện tích xung quanh, diện tích toàn phần của hình hộp chữ nhật, hình lập phương',
    summary:
      'Mở hộp 3D ra thành hình khai triển: bốn mặt bên ghép thành một hình chữ nhật dài bằng chu vi đáy.',
    rule: { term: 'Diện tích xung quanh', text: 'chu vi mặt đáy × chiều cao' },
  },
  {
    slug: 'the-tich-hinh-hop',
    topic: 'dien-tich-the-tich-hinh-khoi',
    sgk: 'Bài 52, 53',
    nav: 'Thể tích',
    title: 'Thể tích hình hộp chữ nhật, hình lập phương',
    summary:
      'Xếp từng hình lập phương 1 cm³ vào trong hộp, từng hàng, từng lớp, để thấy thể tích là chiều dài × chiều rộng × chiều cao.',
    rule: { term: 'Thể tích hình hộp chữ nhật', text: 'chiều dài × chiều rộng × chiều cao' },
  },
  {
    slug: 'so-do-thoi-gian',
    topic: 'chuyen-dong',
    sgk: 'Bài 56, 57, 58',
    nav: 'Số đo thời gian',
    title: 'Cộng, trừ, nhân, chia số đo thời gian',
    summary:
      'Đặt tính theo cột giờ và cột phút. Đủ 60 phút thì đổi thành 1 giờ, thiếu phút thì đổi 1 giờ thành 60 phút.',
    rule: { term: 'Đổi đơn vị', text: '1 giờ = 60 phút, 1 phút = 60 giây' },
  },
  {
    slug: 'van-toc-quang-duong-thoi-gian',
    topic: 'chuyen-dong',
    sgk: 'Bài 59, 60',
    nav: 'Vận tốc',
    title: 'Vận tốc, quãng đường, thời gian',
    summary:
      'Một ô tô đi từ A đến B. Biết hai trong ba đại lượng, tìm đại lượng còn lại. Sơ đồ chia quãng đường theo từng giờ để thấy vận tốc là số ki-lô-mét đi được trong một giờ.',
    rule: { term: 'Vận tốc', text: 'quãng đường : thời gian' },
  },
  {
    slug: 'gio-den-noi',
    topic: 'chuyen-dong',
    sgk: 'Bài 57, 60',
    nav: 'Giờ đến nơi',
    title: 'Giờ khởi hành, giờ đến nơi',
    summary:
      'Ô tô khởi hành lúc mấy giờ, đi bao lâu, nghỉ dọc đường bao lâu, và đến nơi lúc mấy giờ. Đồng hồ kim chạy theo xe để học sinh không quên cộng thời gian nghỉ.',
    rule: { term: 'Giờ đến', text: 'giờ khởi hành + thời gian đi + thời gian nghỉ' },
  },
  {
    slug: 'hai-xe-chuyen-dong-nguoc-chieu',
    topic: 'chuyen-dong',
    sgk: 'Mở rộng',
    nav: 'Ngược chiều',
    title: 'Hai xe chuyển động ngược chiều',
    summary:
      'Hai ô tô đi từ hai đầu quãng đường và chạy về phía nhau, xuất phát cùng lúc hoặc một xe đi trước. Sau bao lâu thì gặp nhau, chỗ gặp cách mỗi đầu bao xa?',
    rule: { term: 'Thời gian gặp nhau', text: 'quãng đường : tổng vận tốc' },
  },
  {
    slug: 'hai-xe-chuyen-dong-cung-chieu',
    topic: 'chuyen-dong',
    sgk: 'Mở rộng',
    nav: 'Cùng chiều',
    title: 'Hai xe chuyển động cùng chiều',
    summary:
      'Ô tô đuổi theo xe máy: xe máy đi trước một khoảng thời gian, hoặc hai xe cùng xuất phát nhưng cách nhau một quãng. Sau bao lâu ô tô đuổi kịp, chỗ gặp cách A bao xa?',
    rule: { term: 'Thời gian đuổi kịp', text: 'khoảng cách : hiệu vận tốc' },
  },
  {
    slug: 'bieu-do-hinh-quat-tron',
    topic: 'thong-ke-xac-suat',
    sgk: 'Bài 64',
    nav: 'Biểu đồ quạt tròn',
    title: 'Biểu đồ hình quạt tròn',
    summary:
      'Đọc tỉ số phần trăm của từng phần trên biểu đồ rồi tính số học sinh ứng với mỗi phần.',
    rule: { term: 'Cả hình tròn', text: '100%' },
  },
  {
    slug: 'ti-so-lan-lap-lai',
    topic: 'thong-ke-xac-suat',
    sgk: 'Bài 65',
    nav: 'Số lần lặp lại',
    title: 'Tỉ số của số lần lặp lại một sự kiện so với tổng số lần thực hiện',
    summary:
      'Tung đồng xu hoặc lấy bóng nhiều lần, kiểm đếm bằng vạch rồi viết tỉ số mô tả số lần lặp lại của một khả năng.',
    rule: { term: 'Tỉ số', text: 'số lần lặp lại của sự kiện : tổng số lần thực hiện' },
  },

  // ---------------- Toán 9: theo mục lục SGK Kết nối tri thức (sgk = bài tương ứng trong sách) ----------------
  {
    slug: 'khai-niem-he-phuong-trinh',
    topic: 'phuong-trinh-bac-nhat-hai-an',
    sgk: 'Bài 1',
    nav: 'Khái niệm hệ phương trình',
    title: 'Khái niệm phương trình và hệ hai phương trình bậc nhất hai ẩn',
    summary:
      'Vẽ đường thẳng biểu diễn các nghiệm, đặt cặp số đã cho lên mặt phẳng tọa độ để xem cặp số đó có là nghiệm hay không.',
    rule: { term: 'Nghiệm của hệ', text: 'cặp số là nghiệm chung của cả hai phương trình' },
  },
  {
    slug: 'giai-he-phuong-trinh',
    topic: 'phuong-trinh-bac-nhat-hai-an',
    sgk: 'Bài 2',
    nav: 'Giải hệ phương trình',
    title: 'Giải hệ hai phương trình bậc nhất hai ẩn',
    summary:
      'Giải bằng phương pháp thế hoặc cộng đại số, so nghiệm với giao điểm của hai đường thẳng.',
    rule: { term: 'Cộng đại số', text: 'cộng hoặc trừ từng vế để khử một ẩn' },
  },
  {
    slug: 'lap-he-phuong-trinh',
    topic: 'phuong-trinh-bac-nhat-hai-an',
    sgk: 'Bài 3',
    nav: 'Lập hệ phương trình',
    title: 'Giải bài toán bằng cách lập hệ phương trình',
    summary:
      'Lập bảng tóm tắt theo hai ẩn, đọc từng hàng thành một phương trình rồi giải hệ.',
    rule: { term: 'Lập hệ', text: 'chọn hai ẩn, mỗi điều kiện của đề cho một phương trình' },
  },
  {
    slug: 'phuong-trinh-quy-ve-bac-nhat',
    topic: 'phuong-trinh-bat-phuong-trinh',
    sgk: 'Bài 4',
    nav: 'Phương trình quy về bậc nhất',
    title: 'Phương trình quy về phương trình bậc nhất một ẩn',
    summary:
      'Giải phương trình tích và phương trình chứa ẩn ở mẫu, xem nghiệm trên đồ thị và các giá trị phải loại.',
    rule: { term: 'Phương trình tích', text: '$A \\times B = 0$ khi $A = 0$ hoặc $B = 0$' },
  },
  {
    slug: 'bat-dang-thuc',
    topic: 'phuong-trinh-bat-phuong-trinh',
    sgk: 'Bài 5',
    nav: 'Bất đẳng thức',
    title: 'Bất đẳng thức và tính chất',
    summary:
      'Cộng hoặc nhân hai số trên trục số với cùng một số để thấy khi nào thứ tự giữ nguyên, khi nào đảo lại.',
    rule: { term: 'Nhân với số âm', text: 'bất đẳng thức đổi chiều' },
  },
  {
    slug: 'bat-phuong-trinh-bac-nhat',
    topic: 'phuong-trinh-bat-phuong-trinh',
    sgk: 'Bài 6',
    nav: 'Bất phương trình',
    title: 'Bất phương trình bậc nhất một ẩn',
    summary:
      'Thử từng số nguyên trên trục số để thấy tập nghiệm, rồi giải bằng quy tắc chuyển vế và quy tắc nhân.',
    rule: { term: 'Nhân với số âm', text: 'đổi chiều của bất phương trình' },
  },
  {
    slug: 'can-bac-hai',
    topic: 'can-bac-hai-can-bac-ba',
    sgk: 'Bài 7',
    nav: 'Căn bậc hai',
    title: 'Căn bậc hai và căn thức bậc hai',
    summary:
      'Tìm cạnh của hình vuông khi biết diện tích; tìm điều kiện xác định và tính giá trị của căn thức bậc hai.',
    rule: { term: 'Căn bậc hai của a', text: 'số $x$ sao cho $x^2 = a$ (với $a \\ge 0$)' },
  },
  {
    slug: 'khai-can-nhan-chia',
    topic: 'can-bac-hai-can-bac-ba',
    sgk: 'Bài 8',
    nav: 'Khai căn với nhân, chia',
    title: 'Khai căn bậc hai với phép nhân và phép chia',
    summary:
      'Xếp các hình vuông có cạnh là căn bậc hai để thấy quy tắc khai căn của một tích, một thương.',
    rule: { term: 'Khai căn một tích', text: '$\\sqrt{a \\times b} = \\sqrt{a} \\times \\sqrt{b}$ với $a, b \\ge 0$' },
  },
  {
    slug: 'bien-doi-can-thuc',
    topic: 'can-bac-hai-can-bac-ba',
    sgk: 'Bài 9',
    nav: 'Biến đổi, rút gọn',
    title: 'Biến đổi đơn giản và rút gọn biểu thức chứa căn thức bậc hai',
    summary:
      'Đưa thừa số ra ngoài dấu căn, trục căn thức ở mẫu và rút gọn bằng cách ghép các đoạn bằng nhau.',
    rule: { term: 'Đưa thừa số ra ngoài dấu căn', text: '$\\sqrt{a^2 \\times b} = a\\sqrt{b}$ với $a, b \\ge 0$' },
  },
  {
    slug: 'can-bac-ba',
    topic: 'can-bac-hai-can-bac-ba',
    sgk: 'Bài 10',
    nav: 'Căn bậc ba',
    title: 'Căn bậc ba và căn thức bậc ba',
    summary:
      'Xếp hình lập phương theo từng lớp để tìm cạnh từ thể tích; tính giá trị của căn thức bậc ba.',
    rule: { term: 'Căn bậc ba của a', text: 'số $x$ sao cho $x^3 = a$' },
  },
  {
    slug: 'ti-so-luong-giac',
    topic: 'he-thuc-luong',
    sgk: 'Bài 11',
    nav: 'Tỉ số lượng giác',
    title: 'Tỉ số lượng giác của góc nhọn',
    summary:
      'Đổi hai cạnh góc vuông, đọc sin, côsin, tang, côtang và tìm số đo góc nhọn.',
    rule: { term: 'Tang của góc nhọn', text: '$\\tan\\alpha$ là tỉ số của cạnh đối và cạnh kề' },
  },
  {
    slug: 'he-thuc-canh-goc',
    topic: 'he-thuc-luong',
    sgk: 'Bài 12',
    nav: 'Hệ thức cạnh và góc',
    title: 'Một số hệ thức giữa cạnh, góc trong tam giác vuông và ứng dụng',
    summary:
      'Tính chiều cao của tháp từ góc nhìn, tính độ cao mà chiếc thang chạm tới trên tường.',
    rule: { term: 'Cạnh góc vuông', text: 'cạnh huyền nhân sin góc đối, hoặc cạnh góc vuông kia nhân tang góc đối' },
  },
  {
    slug: 'mo-dau-duong-tron',
    topic: 'duong-tron',
    sgk: 'Bài 13',
    nav: 'Mở đầu về đường tròn',
    title: 'Mở đầu về đường tròn',
    summary:
      'Xét một điểm nằm trong, nằm trên hay nằm ngoài đường tròn và tìm các điểm đối xứng trên đường tròn.',
    rule: { term: 'Điểm nằm trên đường tròn', text: 'khoảng cách từ điểm đó đến tâm bằng bán kính' },
  },
  {
    slug: 'cung-va-day',
    topic: 'duong-tron',
    sgk: 'Bài 14',
    nav: 'Cung và dây',
    title: 'Cung và dây của một đường tròn',
    summary:
      'Đổi góc ở tâm để đọc số đo cung nhỏ, cung lớn; tính độ dài dây từ khoảng cách đến tâm.',
    rule: { term: 'Số đo cung nhỏ', text: 'bằng số đo góc ở tâm chắn cung đó' },
  },
  {
    slug: 'do-dai-cung-hinh-quat',
    topic: 'duong-tron',
    sgk: 'Bài 15',
    nav: 'Cung, hình quạt, vành khuyên',
    title: 'Độ dài của cung tròn. Diện tích hình quạt tròn và hình vành khuyên',
    summary:
      'Quét bán kính theo góc ở tâm để thấy cung và hình quạt là một phần của đường tròn, hình tròn.',
    rule: { term: 'Độ dài cung n°', text: '$l = \\frac{n}{180} \\times \\pi \\times R$' },
  },
  {
    slug: 'duong-thang-duong-tron',
    topic: 'duong-tron',
    sgk: 'Bài 16',
    nav: 'Đường thẳng và đường tròn',
    title: 'Vị trí tương đối của đường thẳng và đường tròn',
    summary:
      'Đưa đường thẳng lại gần tâm để thấy lúc nào đường thẳng cắt, tiếp xúc hay không giao nhau với đường tròn; tính độ dài tiếp tuyến.',
    rule: { term: 'Đường thẳng tiếp xúc với đường tròn', text: '$d = R$' },
  },
  {
    slug: 'hai-duong-tron',
    topic: 'duong-tron',
    sgk: 'Bài 17',
    nav: 'Hai đường tròn',
    title: 'Vị trí tương đối của hai đường tròn',
    summary:
      'Kéo hai tâm lại gần nhau và so sánh khoảng cách hai tâm với tổng, hiệu hai bán kính.',
    rule: { term: 'Hai đường tròn cắt nhau', text: '$R - r < OO\' < R + r$' },
  },
  {
    slug: 'ham-so-bac-hai',
    topic: 'ham-so-phuong-trinh-bac-hai',
    sgk: 'Bài 18',
    nav: 'Hàm số y = ax²',
    title: 'Hàm số y = ax² (a ≠ 0)',
    summary:
      'Đánh dấu từng điểm rồi nối thành parabol; tìm hệ số a khi biết một điểm của đồ thị.',
    rule: { term: 'Đồ thị y = ax²', text: 'parabol có đỉnh $O$, trục đối xứng $Oy$' },
  },
  {
    slug: 'phuong-trinh-bac-hai',
    topic: 'ham-so-phuong-trinh-bac-hai',
    sgk: 'Bài 19',
    nav: 'Phương trình bậc hai',
    title: 'Phương trình bậc hai một ẩn',
    summary:
      'Tính biệt thức để biết số nghiệm, so nghiệm với các điểm parabol cắt trục Ox.',
    rule: { term: 'Biệt thức', text: '$\\Delta = b^2 - 4ac$' },
  },
  {
    slug: 'dinh-li-viete',
    topic: 'ham-so-phuong-trinh-bac-hai',
    sgk: 'Bài 20',
    nav: 'Định lí Viète',
    title: 'Định lí Viète và ứng dụng',
    summary:
      'Tính tổng và tích hai nghiệm mà không cần giải phương trình; tìm hai số khi biết tổng và tích.',
    rule: { term: 'Định lí Viète', text: '$x_1 + x_2 = -\\frac{b}{a}$; $x_1x_2 = \\frac{c}{a}$' },
  },
  {
    slug: 'lap-phuong-trinh',
    topic: 'ham-so-phuong-trinh-bac-hai',
    sgk: 'Bài 21',
    nav: 'Lập phương trình',
    title: 'Giải bài toán bằng cách lập phương trình',
    summary:
      'Đặt ẩn trên hình vẽ, lập phương trình bậc hai từ diện tích rồi chọn nghiệm phù hợp.',
    rule: { term: 'Trả lời bài toán', text: 'chỉ nhận nghiệm thỏa mãn điều kiện của ẩn' },
  },
  {
    slug: 'tan-so-tuong-doi',
    topic: 'tan-so',
    sgk: 'Bài 22, 23',
    nav: 'Tần số, tần số tương đối',
    title: 'Tần số và tần số tương đối. Bảng và biểu đồ',
    summary:
      'Đếm từng số liệu để lập bảng tần số, tính tần số tương đối và dựng biểu đồ cột.',
    rule: { term: 'Tần số tương đối', text: '$f = \\frac{m}{n} \\times 100\\%$' },
  },
  {
    slug: 'tan-so-ghep-nhom',
    topic: 'tan-so',
    sgk: 'Bài 24',
    nav: 'Ghép nhóm',
    title: 'Tần số, tần số tương đối ghép nhóm',
    summary:
      'Xếp số liệu vào từng nhóm, dựng biểu đồ cột và biểu đồ đoạn thẳng của số liệu ghép nhóm.',
    rule: { term: 'Nhóm [a; b)', text: 'gồm các giá trị $x$ với $a \\le x < b$' },
  },
  {
    slug: 'khong-gian-mau',
    topic: 'xac-suat',
    sgk: 'Bài 25',
    nav: 'Không gian mẫu',
    title: 'Phép thử ngẫu nhiên và không gian mẫu',
    summary:
      'Lập bảng để liệt kê mọi kết quả có thể của một phép thử gồm hai bước.',
    rule: { term: 'Không gian mẫu', text: 'tập hợp tất cả các kết quả có thể của phép thử' },
  },
  {
    slug: 'xac-suat-bien-co',
    topic: 'xac-suat',
    sgk: 'Bài 26',
    nav: 'Xác suất của biến cố',
    title: 'Xác suất của biến cố liên quan tới phép thử',
    summary:
      'Tô các kết quả thuận lợi trong bảng kết quả của hai con xúc xắc hoặc trong hộp thẻ rồi tính xác suất.',
    rule: { term: 'Xác suất của biến cố E', text: '$P(E) = \\frac{n(E)}{n(\\Omega)}$' },
  },
  {
    slug: 'goc-noi-tiep',
    topic: 'ngoai-tiep-noi-tiep',
    sgk: 'Bài 27',
    nav: 'Góc nội tiếp',
    title: 'Góc nội tiếp',
    summary:
      'Cho đỉnh chạy trên cung lớn để thấy góc nội tiếp không đổi và luôn bằng nửa góc ở tâm.',
    rule: { term: 'Góc nội tiếp', text: 'bằng nửa số đo của cung bị chắn' },
  },
  {
    slug: 'duong-tron-tam-giac',
    topic: 'ngoai-tiep-noi-tiep',
    sgk: 'Bài 28',
    nav: 'Tam giác',
    title: 'Đường tròn ngoại tiếp và đường tròn nội tiếp của một tam giác',
    summary:
      'Dựng hai đường tròn của tam giác vuông, tam giác đều và tính bán kính của chúng.',
    rule: { term: 'Tam giác vuông', text: 'tâm đường tròn ngoại tiếp là trung điểm của cạnh huyền' },
  },
  {
    slug: 'tu-giac-noi-tiep',
    topic: 'ngoai-tiep-noi-tiep',
    sgk: 'Bài 29',
    nav: 'Tứ giác nội tiếp',
    title: 'Tứ giác nội tiếp',
    summary:
      'Đổi hai góc của tứ giác nội tiếp để thấy tổng hai góc đối luôn bằng 180°; tính bán kính đường tròn ngoại tiếp hình chữ nhật.',
    rule: { term: 'Tứ giác nội tiếp', text: 'tổng hai góc đối nhau bằng $180^\\circ$' },
  },
  {
    slug: 'da-giac-deu',
    topic: 'ngoai-tiep-noi-tiep',
    sgk: 'Bài 30',
    nav: 'Đa giác đều',
    title: 'Đa giác đều',
    summary:
      'Tính góc của đa giác đều và quay đa giác quanh tâm để xem khi nào hình trùng với chính nó.',
    rule: { term: 'Phép quay giữ nguyên đa giác đều n cạnh', text: 'góc quay là bội của $\\frac{360^\\circ}{n}$' },
  },
  {
    slug: 'hinh-tru',
    topic: 'hinh-khoi',
    sgk: 'Bài 31',
    nav: 'Hình trụ',
    title: 'Hình trụ',
    summary:
      'Cắt dọc mặt xung quanh của hình trụ rồi trải phẳng thành hình chữ nhật. Tính diện tích xung quanh, diện tích toàn phần, thể tích và chiều cao mực nước trong bình.',
    rule: { term: 'Thể tích hình trụ', text: '$V = \\pi \\times r^2 \\times h$' },
  },
  {
    slug: 'hinh-non',
    topic: 'hinh-khoi',
    sgk: 'Bài 31',
    nav: 'Hình nón',
    title: 'Hình nón',
    summary:
      'Quay tam giác vuông một vòng để tạo hình nón, trải mặt xung quanh thành hình quạt tròn, đổ ba lần nước từ hình nón cho đầy hình trụ cùng đáy, cùng chiều cao.',
    rule: { term: 'Thể tích hình nón', text: '$V = \\frac{1}{3} \\times \\pi \\times r^2 \\times h$' },
  },
  {
    slug: 'hinh-cau',
    topic: 'hinh-khoi',
    sgk: 'Bài 32',
    nav: 'Hình cầu',
    title: 'Hình cầu',
    summary:
      'So mặt cầu với bốn hình tròn lớn và so hình cầu với hình trụ vừa khít để thấy công thức tính diện tích, thể tích.',
    rule: { term: 'Thể tích hình cầu', text: '$V = \\frac{4}{3} \\times \\pi \\times R^3$' },
  },

  // ---------------- Vật lý 9: Năng lượng cơ học ----------------
  {
    slug: 'dong-nang',
    topic: 'nang-luong-co-hoc',
    sgk: 'Bài 2',
    nav: 'Động năng',
    title: 'Động năng',
    summary:
      'Quả bóng, quả cầu, xe máy, ô tô lao vào khúc gỗ: vật có động năng càng lớn thì đẩy khúc gỗ đi càng xa. Tính động năng, vận tốc hoặc khối lượng.',
    rule: { term: 'Động năng', text: '$W_\\text{đ} = \\frac{1}{2} \\times m \\times v^2$' },
  },
  {
    slug: 'the-nang',
    topic: 'nang-luong-co-hoc',
    sgk: 'Bài 2',
    nav: 'Thế năng',
    title: 'Thế năng trọng trường',
    summary:
      'Ròng rọc nâng vật lên cao, cột thế năng tăng theo độ cao. Tính thế năng, độ cao, khối lượng và so sánh thế năng khi đổi mốc thế năng.',
    rule: { term: 'Thế năng trọng trường', text: '$W_\\text{t} = P \\times h$' },
  },
  {
    slug: 'co-nang',
    topic: 'nang-luong-co-hoc',
    sgk: 'Bài 3',
    nav: 'Cơ năng',
    title: 'Cơ năng, bảo toàn cơ năng',
    summary:
      'Thả một vật rơi từ độ cao h. Cột năng lượng cho thấy thế năng giảm bao nhiêu thì động năng tăng bấy nhiêu, còn cơ năng không đổi khi bỏ qua sức cản.',
    rule: { term: 'Cơ năng', text: '$W_\\text{c} = W_\\text{đ} + W_\\text{t}$' },
  },
  {
    slug: 'cong-co-hoc',
    topic: 'nang-luong-co-hoc',
    sgk: 'Bài 4',
    nav: 'Công',
    title: 'Công cơ học',
    summary:
      'Lực kéo vật trên mặt ngang hoặc nâng vật lên cao: lực chỉ thực hiện công khi vật dịch chuyển theo phương của lực. Tính công hoặc lực kéo.',
    rule: { term: 'Công cơ học', text: '$A = F \\times s$' },
  },
  {
    slug: 'cong-suat',
    topic: 'nang-luong-co-hoc',
    sgk: 'Bài 4',
    nav: 'Công suất',
    title: 'Công suất',
    summary:
      'Hai cần cẩu nâng hai kiện hàng cùng lúc. Máy nào thực hiện công nhiều hơn chưa chắc đã khỏe hơn: phải so sánh công thực hiện trong 1 giây.',
    rule: { term: 'Công suất', text: '$\\mathscr{P} = A \\chia t$' },
  },

  // ---------------- Vật lý 9: Ánh sáng ----------------
  {
    slug: 'khuc-xa-anh-sang',
    topic: 'quang-hoc',
    sgk: 'Bài 5',
    nav: 'Khúc xạ',
    title: 'Khúc xạ ánh sáng',
    summary:
      'Chiếu tia sáng qua mặt phân cách giữa không khí và nước, thủy tinh hay kim cương. Đổi góc tới, đo góc khúc xạ và kiểm tra định luật khúc xạ.',
    rule: { term: 'Định luật khúc xạ', text: '$\\sin i \\chia \\sin r = n_2 \\chia n_1$' },
  },
  {
    slug: 'phan-xa-toan-phan',
    topic: 'quang-hoc',
    sgk: 'Bài 6',
    nav: 'Phản xạ toàn phần',
    title: 'Phản xạ toàn phần',
    summary:
      'Ánh sáng đi từ thủy tinh ra không khí: tăng góc tới đến quá góc tới hạn thì tia khúc xạ biến mất. Ứng dụng trong sợi quang của cáp internet.',
    rule: { term: 'Góc tới hạn', text: '$\\sin i_\\text{th} = n_2 \\chia n_1$' },
  },
  {
    slug: 'lang-kinh',
    topic: 'quang-hoc',
    sgk: 'Bài 7',
    nav: 'Lăng kính',
    title: 'Lăng kính',
    summary:
      'Tia sáng qua lăng kính bị lệch về phía đáy. Chiếu ánh sáng trắng thì lăng kính tách ra dải màu từ đỏ đến tím, giống cầu vồng.',
    rule: { term: 'Tia ló qua lăng kính', text: 'lệch về phía đáy lăng kính' },
  },
  {
    slug: 'thau-kinh',
    topic: 'quang-hoc',
    sgk: 'Bài 8',
    nav: 'Thấu kính',
    title: 'Thấu kính hội tụ, thấu kính phân kỳ',
    summary:
      'Dựng ảnh của vật qua thấu kính bằng các tia sáng đặc biệt. Kéo vật lại gần, ra xa để thấy ảnh đổi từ thật sang ảo, rồi tính vị trí và độ cao ảnh.',
    rule: { term: 'Tia qua quang tâm', text: 'truyền thẳng' },
  },
  {
    slug: 'do-tieu-cu',
    topic: 'quang-hoc',
    sgk: 'Bài 9',
    nav: 'Đo tiêu cự',
    title: 'Thực hành đo tiêu cự của thấu kính hội tụ',
    summary:
      'Trên băng quang học, dịch thấu kính và màn để ảnh rõ nét, cao bằng vật, rồi tính tiêu cự. Đo ba lần và lấy giá trị trung bình.',
    rule: { term: 'Tiêu cự', text: '$f = (d + d\') \\chia 4$' },
  },
  {
    slug: 'kinh-lup',
    topic: 'quang-hoc',
    sgk: 'Bài 10',
    nav: 'Kính lúp',
    title: 'Kính lúp. Bài tập thấu kính',
    summary:
      'Đặt vật trong khoảng tiêu cự của kính lúp để có ảnh ảo lớn hơn vật, tính số bội giác; tìm tiêu cự của thấu kính khi biết ảnh thật cao gấp mấy lần vật.',
    rule: { term: 'Số bội giác kính lúp', text: '$G = 25 \\chia f$ ($f$ tính bằng cm)' },
  },

  // ---------------- Vật lý 9: Điện ----------------
  {
    slug: 'dien-tro-dinh-luat-om',
    topic: 'dien-hoc',
    sgk: 'Bài 11',
    nav: 'Định luật Ohm',
    title: 'Điện trở, định luật Ohm',
    summary:
      'Đóng khóa K, ampe kế và vôn kế cho biết cường độ dòng điện và hiệu điện thế. Đồ thị I theo U là đường thẳng qua gốc tọa độ; điện trở dây dẫn phụ thuộc chiều dài, tiết diện và vật liệu.',
    rule: { term: 'Định luật Ohm', text: '$I = U \\chia R$' },
  },
  {
    slug: 'mach-noi-tiep-song-song',
    topic: 'dien-hoc',
    sgk: 'Bài 12',
    nav: 'Nối tiếp, song song',
    title: 'Đoạn mạch nối tiếp, đoạn mạch song song',
    summary:
      'Hai điện trở mắc nối tiếp có cùng cường độ dòng điện; mắc song song thì dòng điện mạch chính chia thành hai nhánh. Tính điện trở tương đương, cường độ dòng điện và hiệu điện thế.',
    rule: { term: 'Nối tiếp', text: '$R_\\text{tđ} = R_1 + R_2$' },
  },
  {
    slug: 'cong-suat-dien',
    topic: 'dien-hoc',
    sgk: 'Bài 13',
    nav: 'Công suất điện',
    title: 'Công suất điện',
    summary:
      'Số oát ghi trên bóng đèn là công suất định mức. Đóng khóa K, đọc ampe kế để tính cường độ dòng điện, điện trở hoặc công suất của đèn.',
    rule: { term: 'Công suất điện', text: '$\\mathscr{P} = U \\times I$' },
  },
  {
    slug: 'dien-nang',
    topic: 'dien-hoc',
    sgk: 'Bài 13',
    nav: 'Điện năng',
    title: 'Điện năng, tiền điện',
    summary:
      'Ấm điện, nồi cơm điện, quạt, máy điều hòa dùng mỗi ngày. Công tơ điện đếm điện năng tiêu thụ theo kWh để tính tiền điện.',
    rule: { term: 'Điện năng', text: '$A = \\mathscr{P} \\times t$' },
  },

  // ---------------- Vật lý 9: Điện từ ----------------
  {
    slug: 'cam-ung-dien-tu',
    topic: 'dien-tu',
    sgk: 'Bài 14',
    nav: 'Cảm ứng điện từ',
    title: 'Cảm ứng điện từ, dòng điện xoay chiều',
    summary:
      'Đưa nam châm vào, giữ yên rồi kéo ra khỏi cuộn dây để thấy khi nào có dòng điện cảm ứng. Khung dây quay trong từ trường tạo ra dòng điện xoay chiều đổi chiều 2 lần mỗi vòng.',
    rule: { term: 'Tần số dòng điện', text: '$f = n$ (số vòng quay mỗi giây)' },
  },
  {
    slug: 'tac-dung-dong-dien-xoay-chieu',
    topic: 'dien-tu',
    sgk: 'Bài 15',
    nav: 'Tác dụng của dòng xoay chiều',
    title: 'Tác dụng của dòng điện xoay chiều',
    summary:
      'Đun nước bằng ấm điện để thấy tác dụng nhiệt; mắc hai đèn LED ngược chiều nhau để thấy dòng điện đổi chiều liên tục.',
    rule: { term: 'Dòng điện xoay chiều', text: 'có tác dụng nhiệt, phát sáng, từ và sinh lí' },
  },

  // ---------------- Vật lý 9: Năng lượng với cuộc sống ----------------
  {
    slug: 'vong-nang-luong',
    topic: 'nang-luong-cuoc-song',
    sgk: 'Bài 16',
    nav: 'Vòng năng lượng',
    title: 'Vòng năng lượng trên Trái Đất. Năng lượng hóa thạch',
    summary:
      'Năng lượng Mặt Trời làm nước bay hơi, tạo gió, nuôi cây xanh và tích trữ trong than, dầu. Tính năng lượng cây nhận được và điện năng khi đốt nhiên liệu hóa thạch.',
    rule: { term: 'Năng lượng hóa thạch', text: 'có nguồn gốc từ năng lượng Mặt Trời' },
  },
  {
    slug: 'nang-luong-tai-tao',
    topic: 'nang-luong-cuoc-song',
    sgk: 'Bài 17',
    nav: 'Pin mặt trời, tuabin gió',
    title: 'Năng lượng tái tạo: năng lượng mặt trời, năng lượng gió',
    summary:
      'Lắp pin mặt trời trên mái nhà, cho gió thổi qua tuabin; tính công suất điện và điện năng sản xuất được.',
    rule: { term: 'Năng lượng tái tạo', text: 'có sẵn trong thiên nhiên và được bổ sung liên tục' },
  },
  {
    slug: 'nha-may-thuy-dien',
    topic: 'nang-luong-cuoc-song',
    sgk: 'Bài 17',
    nav: 'Thủy điện',
    title: 'Năng lượng tái tạo: nhà máy thủy điện',
    summary:
      'Nước từ hồ chứa trên cao chảy xuống làm quay tuabin. Theo dõi thế năng của nước chuyển thành động năng rồi thành điện năng, và tính công suất điện.',
    rule: { term: 'Hiệu suất', text: '$H = \\mathscr{P}_\\text{có ích} \\chia \\mathscr{P}_\\text{toàn phần}$' },
  },

  // ---------------- Hóa học 9: Kim loại và phi kim ----------------
  {
    slug: 'tinh-chat-kim-loai',
    topic: 'kim-loai',
    sgk: 'Bài 18',
    nav: 'Tính chất kim loại',
    title: 'Tính chất hóa học chung của kim loại',
    summary:
      'Kim loại cháy trong oxygen, chlorine và tác dụng với dung dịch acid giải phóng khí hydrogen. Tính khối lượng sản phẩm và thể tích khí ở điều kiện chuẩn.',
    rule: { term: 'Kim loại + acid', text: 'muối + khí hydrogen' },
  },
  {
    slug: 'day-hoat-dong-hoa-hoc',
    topic: 'kim-loai',
    sgk: 'Bài 19',
    nav: 'Dãy hoạt động',
    title: 'Dãy hoạt động hóa học của kim loại',
    summary:
      'Nhúng thanh kim loại vào dung dịch acid hoặc muối: kim loại đứng trước đẩy được kim loại đứng sau ra khỏi dung dịch muối, kim loại đứng trước H đẩy được hydrogen ra khỏi acid.',
    rule: { term: 'Dãy hoạt động', text: 'K Na Ca Mg Al Zn Fe Pb H Cu Ag Au' },
  },
  {
    slug: 'tach-kim-loai-hop-kim',
    topic: 'kim-loai',
    sgk: 'Bài 20',
    nav: 'Tách kim loại, hợp kim',
    title: 'Tách kim loại và việc sử dụng hợp kim',
    summary:
      'Luyện gang từ quặng hematite trong lò cao, điện phân nhôm oxide nóng chảy, và xác định thành phần đồng thau bằng dung dịch acid. Tính lượng kim loại thu được theo hiệu suất.',
    rule: { term: 'Lò cao', text: '$\\mathrm{Fe_2O_3} + 3\\mathrm{CO} \\rightarrow 2\\mathrm{Fe} + 3\\mathrm{CO_2}$' },
  },
  {
    slug: 'kim-loai-va-phi-kim',
    topic: 'kim-loai',
    sgk: 'Bài 21',
    nav: 'Kim loại và phi kim',
    title: 'Sự khác nhau cơ bản giữa kim loại và phi kim',
    summary:
      'Đốt lưu huỳnh, carbon, phosphorus, sodium, calcium trong oxygen rồi hòa oxide vào nước có giấy quỳ: oxide phi kim cho acid làm quỳ hóa đỏ, oxide kim loại cho base làm quỳ hóa xanh.',
    rule: { term: 'Oxide phi kim + nước', text: 'acid, quỳ tím hóa đỏ' },
  },

  // ---------------- Hóa học 9: Hydrocarbon và nhiên liệu ----------------
  {
    slug: 'hop-chat-huu-co',
    topic: 'hydrocarbon',
    sgk: 'Bài 22',
    nav: 'Hợp chất hữu cơ',
    title: 'Giới thiệu về hợp chất hữu cơ',
    summary:
      'Lắp mô hình phân tử methane, ethanol, acetic acid… từng nguyên tử. Tính phần trăm khối lượng các nguyên tố, hoặc tìm công thức phân tử từ phần trăm và khối lượng mol.',
    rule: { term: '% khối lượng C', text: '$\\%\\mathrm{C} = 12 \\times x \\times 100 \\chia M$' },
  },
  {
    slug: 'alkane',
    topic: 'hydrocarbon',
    sgk: 'Bài 23',
    nav: 'Alkane',
    title: 'Alkane',
    summary:
      'Methane, ethane, propane, butane cháy tạo carbon dioxide và nước, tham gia phản ứng thế với chlorine khi có ánh sáng. Tính lượng oxygen cần dùng và sản phẩm tạo thành.',
    rule: { term: 'Alkane', text: '$\\mathrm{C_nH_{2n+2}}$, chỉ có liên kết đơn' },
  },
  {
    slug: 'alkene',
    topic: 'hydrocarbon',
    sgk: 'Bài 24',
    nav: 'Alkene',
    title: 'Alkene',
    summary:
      'Dẫn ethylene vào nước bromine: màu da cam nhạt dần vì phản ứng cộng. Tách ethylene khỏi methane, đốt cháy ethylene và trùng hợp thành polyethylene.',
    rule: { term: 'Alkene', text: '$\\mathrm{C_nH_{2n}}$, có một liên kết đôi' },
  },
  {
    slug: 'nguon-nhien-lieu',
    topic: 'hydrocarbon',
    sgk: 'Bài 25',
    nav: 'Nguồn nhiên liệu',
    title: 'Nguồn nhiên liệu',
    summary:
      'Đốt khí methane, khí gas (butane) hay than để đun nước: tính nhiệt lượng tỏa ra, lượng nhiên liệu cần dùng theo hiệu suất và lượng khí carbon dioxide thải vào không khí.',
    rule: { term: 'Nhiệt lượng tỏa ra', text: '$Q = n \\times Q_\\text{1 mol}$' },
  },

  // ---------------- Hóa học 9: Ethylic alcohol và acetic acid ----------------
  {
    slug: 'ethylic-alcohol',
    topic: 'ruou-axit',
    sgk: 'Bài 26',
    nav: 'Ethylic alcohol',
    title: 'Ethylic alcohol',
    summary:
      'Ethylic alcohol cháy với ngọn lửa xanh, tác dụng với sodium giải phóng hydrogen, được điều chế bằng cách lên men glucose. Tính độ cồn, lượng chất tham gia và sản phẩm.',
    rule: { term: 'Độ cồn', text: '$V_\\text{rượu} \\times 100 \\chia V_\\text{dung dịch}$' },
  },
  {
    slug: 'acetic-acid',
    topic: 'ruou-axit',
    sgk: 'Bài 27',
    nav: 'Acetic acid',
    title: 'Acetic acid',
    summary:
      'Acetic acid (có trong giấm ăn) tác dụng với base, kim loại, muối carbonate và với ethylic alcohol tạo ester. Tính lượng chất theo phương trình và hiệu suất.',
    rule: { term: 'Ester hóa', text: '$\\mathrm{CH_3COOH} + \\mathrm{C_2H_5OH} \\rightleftharpoons \\mathrm{CH_3COOC_2H_5} + \\mathrm{H_2O}$' },
  },

  // ---------------- Hóa học 9: Lipid, carbohydrate, protein, polymer ----------------
  {
    slug: 'lipid',
    topic: 'hop-chat-thien-nhien',
    sgk: 'Bài 28',
    nav: 'Lipid',
    title: 'Lipid',
    summary:
      'Chất béo là ester của glycerol và acid béo. Đun chất béo với dung dịch kiềm (phản ứng xà phòng hóa) thu được xà phòng và glycerol. Tính lượng xà phòng, áp dụng bảo toàn khối lượng.',
    rule: { term: 'Xà phòng hóa', text: 'chất béo + kiềm → muối của acid béo (xà phòng) + glycerol' },
  },
  {
    slug: 'glucose-saccharose',
    topic: 'hop-chat-thien-nhien',
    sgk: 'Bài 29',
    nav: 'Glucose, saccharose',
    title: 'Glucose và saccharose',
    summary:
      'Glucose tham gia phản ứng tráng bạc, lên men tạo ethylic alcohol; saccharose thủy phân tạo glucose và fructose; cây xanh tạo glucose nhờ quang hợp.',
    rule: { term: 'Glucose', text: '$\\mathrm{C_6H_{12}O_6}$, có trong quả chín, mật ong' },
  },
  {
    slug: 'tinh-bot-cellulose',
    topic: 'hop-chat-thien-nhien',
    sgk: 'Bài 30',
    nav: 'Tinh bột, cellulose',
    title: 'Tinh bột và cellulose',
    summary:
      'Thủy phân tinh bột, cellulose tạo glucose; sản xuất ethylic alcohol từ gạo, ngô, sắn; cây xanh tạo tinh bột từ carbon dioxide và nước. Tính theo hàm lượng và hiệu suất.',
    rule: { term: 'Thủy phân', text: '$(\\mathrm{C_6H_{10}O_5})_n + n\\mathrm{H_2O} \\rightarrow n\\mathrm{C_6H_{12}O_6}$' },
  },
  {
    slug: 'protein',
    topic: 'hop-chat-thien-nhien',
    sgk: 'Bài 31',
    nav: 'Protein',
    title: 'Protein',
    summary:
      'Protein tạo bởi các amino acid. Tính phần trăm nitrogen trong amino acid, khối lượng amino acid khi thủy phân peptide, và lượng thực phẩm cần ăn để đủ protein mỗi ngày.',
    rule: { term: 'Thủy phân protein', text: 'protein + nước → hỗn hợp amino acid' },
  },
  {
    slug: 'polymer',
    topic: 'hop-chat-thien-nhien',
    sgk: 'Bài 32',
    nav: 'Polymer',
    title: 'Polymer',
    summary:
      'Nhiều phân tử monomer nối với nhau thành polymer: PE, PVC, polystyrene. Tính hệ số polymer hóa, khối lượng polymer theo hiệu suất và phần trăm chlorine trong PVC.',
    rule: { term: 'Hệ số polymer hóa', text: '$n = M_\\text{polymer} \\chia M_\\text{mắt xích}$' },
  },

  // ---------------- Hóa học 9: Tài nguyên từ vỏ Trái Đất ----------------
  {
    slug: 'vo-trai-dat',
    topic: 'vo-trai-dat',
    sgk: 'Bài 33',
    nav: 'Vỏ Trái Đất',
    title: 'Sơ lược về hóa học vỏ Trái Đất',
    summary:
      'Oxygen và silicon chiếm phần lớn vỏ Trái Đất; kim loại nằm trong các khoáng vật, quặng. Tính phần trăm kim loại trong khoáng vật và khối lượng kim loại có trong quặng.',
    rule: { term: '% kim loại trong khoáng vật', text: '$x \\times M_\\text{kim loại} \\times 100 \\chia M_\\text{khoáng vật}$' },
  },
  {
    slug: 'da-voi-silicate',
    topic: 'vo-trai-dat',
    sgk: 'Bài 34',
    nav: 'Đá vôi, silicate',
    title: 'Khai thác đá vôi. Công nghiệp silicate',
    summary:
      'Nung đá vôi trong lò nung vôi tạo vôi sống và khí carbon dioxide, tôi vôi tạo vôi tôi; nấu thủy tinh từ cát, soda và đá vôi. Tính khối lượng sản phẩm theo hàm lượng và hiệu suất.',
    rule: { term: 'Nung vôi', text: '$\\mathrm{CaCO_3} \\xrightarrow{t^\\circ} \\mathrm{CaO} + \\mathrm{CO_2}$' },
  },
  {
    slug: 'nhien-lieu-hoa-thach',
    topic: 'vo-trai-dat',
    sgk: 'Bài 35',
    nav: 'Chu trình carbon',
    title: 'Nhiên liệu hóa thạch. Chu trình carbon và sự ấm lên toàn cầu',
    summary:
      'Đốt xăng, than thải carbon dioxide vào khí quyển; cây xanh và đại dương hấp thụ lại một phần. Tính lượng CO₂ thải ra và số cây xanh cần trồng để bù lại.',
    rule: { term: 'Ấm lên toàn cầu', text: 'khí nhà kính (CO₂, CH₄…) tăng làm nhiệt độ Trái Đất tăng' },
  },

  // ---------------- Sinh học 9: Di truyền học Mendel. Cơ sở phân tử của hiện tượng di truyền ----------------
  {
    slug: 'khai-quat-di-truyen-hoc',
    topic: 'di-truyen-mendel',
    sgk: 'Bài 36',
    nav: 'Khái quát về di truyền học',
    title: 'Khái quát về di truyền học',
    summary:
      'Đọc cặp allele để biết kiểu gene, kiểu hình và các loại giao tử; phân biệt hiện tượng di truyền với hiện tượng biến dị ở đời con.',
    rule: { term: 'Kiểu gene', text: 'tổ hợp các gene (allele) quy định tính trạng' },
  },
  {
    slug: 'quy-luat-mendel',
    topic: 'di-truyen-mendel',
    sgk: 'Bài 37',
    nav: 'Quy luật Mendel',
    title: 'Các quy luật di truyền của Mendel',
    summary:
      'Lập bảng kết hợp giao tử cho phép lai một cặp, hai cặp tính trạng và lai phân tích ở đậu Hà Lan, đếm tỉ lệ kiểu hình của đời con.',
    rule: { term: 'Quy luật phân li', text: 'hai allele của một cặp phân li đồng đều về các giao tử' },
  },
  {
    slug: 'nucleic-acid-gene',
    topic: 'di-truyen-mendel',
    sgk: 'Bài 38',
    nav: 'Nucleic acid và gene',
    title: 'Nucleic acid và gene',
    summary:
      'Ghép cặp base để viết mạch DNA bổ sung; tính số nucleotide mỗi loại, tỉ lệ phần trăm và chiều dài của gene.',
    rule: { term: 'Nguyên tắc bổ sung', text: 'A liên kết với T, G liên kết với C' },
  },
  {
    slug: 'tai-ban-phien-ma',
    topic: 'di-truyen-mendel',
    sgk: 'Bài 39',
    nav: 'Tái bản DNA, phiên mã',
    title: 'Tái bản DNA và phiên mã tạo RNA',
    summary:
      'Xem DNA tách mạch và nhân đôi qua nhiều lần tái bản; tổng hợp mRNA từ mạch khuôn của gene.',
    rule: { term: 'Sau k lần tái bản', text: 'một phân tử DNA tạo ra $2^k$ phân tử DNA' },
  },
  {
    slug: 'dich-ma',
    topic: 'di-truyen-mendel',
    sgk: 'Bài 40',
    nav: 'Dịch mã',
    title: 'Dịch mã và mối quan hệ từ gene đến tính trạng',
    summary:
      'Ribosome đọc từng bộ ba trên mRNA, tRNA mang amino acid tới. Tra bảng mã di truyền để viết chuỗi polypeptide.',
    rule: { term: 'Mã bộ ba', text: 'ba nucleotide liền nhau trên mRNA quy định một amino acid' },
  },
  {
    slug: 'dot-bien-gene',
    topic: 'di-truyen-mendel',
    sgk: 'Bài 41',
    nav: 'Đột biến gene',
    title: 'Đột biến gene',
    summary:
      'Thay thế, làm mất hoặc thêm một cặp nucleotide rồi so sánh mRNA và chuỗi amino acid trước và sau đột biến.',
    rule: { term: 'Đột biến gene', text: 'biến đổi trong cấu trúc của gene, liên quan đến một hoặc một số cặp nucleotide' },
  },

  // ---------------- Sinh học 9: Di truyền nhiễm sắc thể ----------------
  {
    slug: 'nhiem-sac-the',
    topic: 'di-truyen-nhiem-sac-the',
    sgk: 'Bài 42',
    nav: 'Nhiễm sắc thể',
    title: 'Nhiễm sắc thể và bộ nhiễm sắc thể',
    summary:
      'Xếp bộ nhiễm sắc thể của người, ruồi giấm, ngô… thành các cặp tương đồng; quan sát nhiễm sắc thể kép, chromatid và tâm động.',
    rule: { term: 'Bộ NST lưỡng bội', text: 'các nhiễm sắc thể tồn tại thành từng cặp tương đồng, kí hiệu $2n$' },
  },
  {
    slug: 'nguyen-phan-giam-phan',
    topic: 'di-truyen-nhiem-sac-the',
    sgk: 'Bài 43',
    nav: 'Nguyên phân, giảm phân',
    title: 'Nguyên phân và giảm phân',
    summary:
      'Theo dõi nhiễm sắc thể qua từng kì của nguyên phân và giảm phân; tính số tế bào con, số giao tử và số nhiễm sắc thể.',
    rule: { term: 'Sau k lần nguyên phân', text: 'một tế bào tạo ra $2^k$ tế bào con' },
  },
  {
    slug: 'nst-gioi-tinh',
    topic: 'di-truyen-nhiem-sac-the',
    sgk: 'Bài 44',
    nav: 'NST giới tính',
    title: 'Nhiễm sắc thể giới tính và cơ chế xác định giới tính',
    summary:
      'Ghép giao tử X, Y ở người và Z, W ở gà; cho sinh con ngẫu nhiên để thấy tỉ lệ đực, cái gần 1 : 1.',
    rule: { term: 'Ở người', text: 'nữ có cặp XX, nam có cặp XY' },
  },
  {
    slug: 'di-truyen-lien-ket',
    topic: 'di-truyen-nhiem-sac-the',
    sgk: 'Bài 45',
    nav: 'Di truyền liên kết',
    title: 'Di truyền liên kết',
    summary:
      'Hai gene trên cùng một nhiễm sắc thể của ruồi giấm đi cùng nhau về giao tử; phân biệt liên kết với phân li độc lập từ số liệu đời con.',
    rule: { term: 'Di truyền liên kết', text: 'các gene trên cùng một nhiễm sắc thể có xu hướng di truyền cùng nhau' },
  },
  {
    slug: 'dot-bien-nst',
    topic: 'di-truyen-nhiem-sac-the',
    sgk: 'Bài 46',
    nav: 'Đột biến NST',
    title: 'Đột biến nhiễm sắc thể',
    summary:
      'So sánh các đoạn của nhiễm sắc thể để nhận ra mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn; đếm nhiễm sắc thể ở thể lệch bội, đa bội.',
    rule: { term: 'Lệch bội', text: 'số nhiễm sắc thể thay đổi ở một hoặc một số cặp' },
  },

  // ---------------- Sinh học 9: Di truyền học với con người và đời sống ----------------
  {
    slug: 'di-truyen-nguoi',
    topic: 'di-truyen-doi-song',
    sgk: 'Bài 47',
    nav: 'Di truyền người',
    title: 'Di truyền học với con người',
    summary:
      'Tính xác suất con mắc bệnh do allele lặn; đọc đồ thị tuổi mẹ và tỉ lệ sinh con mắc hội chứng Down.',
    rule: { term: 'Bệnh do allele lặn', text: 'chỉ biểu hiện ở người có kiểu gene $\\text{aa}$' },
  },
  {
    slug: 'cong-nghe-di-truyen',
    topic: 'di-truyen-doi-song',
    sgk: 'Bài 48',
    nav: 'Công nghệ di truyền',
    title: 'Ứng dụng công nghệ di truyền vào đời sống',
    summary:
      'Cắt, nối gene insulin vào plasmid rồi nhân lên trong vi khuẩn; so sánh các băng DNA để nhận dạng một người.',
    rule: { term: 'DNA tái tổ hợp', text: 'phân tử DNA tạo ra bằng cách nối các đoạn DNA từ những nguồn khác nhau' },
  },

  // ---------------- Sinh học 9: Tiến hóa ----------------
  {
    slug: 'chon-loc',
    topic: 'tien-hoa',
    sgk: 'Bài 49',
    nav: 'Tiến hóa và chọn lọc',
    title: 'Khái niệm tiến hóa và các hình thức chọn lọc',
    summary:
      'Chim ăn bọ trên nền đất nâu làm tỉ lệ bọ nâu tăng dần; người trồng chọn bắp ngô dài nhất để làm giống.',
    rule: { term: 'Chọn lọc tự nhiên', text: 'cá thể có biến dị thích nghi sống sót và sinh sản nhiều hơn' },
  },
  {
    slug: 'co-che-tien-hoa',
    topic: 'tien-hoa',
    sgk: 'Bài 50',
    nav: 'Cơ chế tiến hóa',
    title: 'Cơ chế tiến hóa',
    summary:
      'Tính tần số allele của một quần thể bướm trước và sau khi di nhập gene, gặp thiên tai hoặc chịu chọn lọc tự nhiên.',
    rule: { term: 'Nhân tố tiến hóa', text: 'nhân tố làm thay đổi tần số allele hoặc thành phần kiểu gene của quần thể' },
  },
  {
    slug: 'su-song-trai-dat',
    topic: 'tien-hoa',
    sgk: 'Bài 51',
    nav: 'Sự sống trên Trái Đất',
    title: 'Sự phát sinh và phát triển của sự sống trên Trái Đất',
    summary:
      'Nén lịch sử Trái Đất vào một ngày 24 giờ để thấy sinh vật nhân sơ, nhân thực, khủng long và loài người xuất hiện lúc nào.',
    rule: { term: 'Các giai đoạn', text: 'tiến hóa hóa học, tiến hóa tiền sinh học, tiến hóa sinh học' },
  },

  // ---------------- Tiếng Anh 9 ----------------
  {
    slug: 'unit-1-tu-vung',
    topic: 'unit-1',
    sgk: 'Unit 1, A Closer Look 1',
    nav: 'Từ vựng Unit 1',
    title: 'Từ vựng: Cộng đồng địa phương',
    summary:
      '15 từ của Unit 1 có phiên âm, nghĩa, ví dụ và nút nghe: artisan, handicraft, craft village, pottery… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Người làm việc cho cộng đồng', text: 'garbage collector, electrician, firefighter, police officer, delivery person' },
  },
  {
    slug: 'unit-1-phat-am',
    topic: 'unit-1',
    sgk: 'Unit 1, A Closer Look 1',
    nav: 'Phát âm Unit 1',
    title: 'Âm /æ/, /ɑː/ và /e/',
    summary:
      'Xếp từng từ vào đúng cột âm, nghe và tìm từ phát âm khác các từ còn lại.',
    rule: { term: '/æ/', text: 'miệng mở rộng sang hai bên, đọc ngắn: hand, map, traffic' },
  },
  {
    slug: 'unit-1-ngu-phap',
    topic: 'unit-1',
    sgk: 'Unit 1, A Closer Look 2',
    nav: 'Ngữ pháp Unit 1',
    title: 'Từ để hỏi trước to V, cụm động từ',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Từ để hỏi trước to V', text: 'S + V + what, where, when, how, who, whether + to V' },
  },
  {
    slug: 'unit-2-tu-vung',
    topic: 'unit-2',
    sgk: 'Unit 2, A Closer Look 1',
    nav: 'Từ vựng Unit 2',
    title: 'Từ vựng: Cuộc sống thành thị',
    summary:
      '15 từ của Unit 2 có phiên âm, nghĩa, ví dụ và nút nghe: bustling, congested, packed, liveable… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Từ tả thành phố', text: 'bustling (nhộn nhịp), packed (chật kín), congested (tắc nghẽn), liveable (đáng sống)' },
  },
  {
    slug: 'unit-2-phat-am',
    topic: 'unit-2',
    sgk: 'Unit 2, A Closer Look 1',
    nav: 'Phát âm Unit 2',
    title: 'Âm /aʊ/, /əʊ/ và /eə/',
    summary:
      'Xếp từng từ vào đúng cột âm, nghe và tìm từ phát âm khác các từ còn lại.',
    rule: { term: '/aʊ/', text: 'bắt đầu từ a rồi tròn môi: town, house, crowded' },
  },
  {
    slug: 'unit-2-ngu-phap',
    topic: 'unit-2',
    sgk: 'Unit 2, A Closer Look 2',
    nav: 'Ngữ pháp Unit 2',
    title: 'So sánh kép, cụm động từ',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'So sánh kép', text: 'The + so sánh hơn + S + V, the + so sánh hơn + S + V' },
  },
  {
    slug: 'unit-3-tu-vung',
    topic: 'unit-3',
    sgk: 'Unit 3, A Closer Look 1',
    nav: 'Từ vựng Unit 3',
    title: 'Từ vựng: Lối sống lành mạnh',
    summary:
      '15 từ của Unit 3 có phiên âm, nghĩa, ví dụ và nút nghe: physical, mental, well-balanced, priority… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Sức khỏe', text: 'physical health (thể chất), mental health (tinh thần), well-balanced (cân bằng)' },
  },
  {
    slug: 'unit-3-phat-am',
    topic: 'unit-3',
    sgk: 'Unit 3, A Closer Look 1',
    nav: 'Phát âm Unit 3',
    title: 'Âm /h/ và /r/',
    summary:
      'Xếp từng từ vào đúng cột âm, nghe và tìm từ phát âm khác các từ còn lại.',
    rule: { term: '/h/', text: 'đẩy hơi nhẹ từ cổ họng: health, habit, who' },
  },
  {
    slug: 'unit-3-ngu-phap',
    topic: 'unit-3',
    sgk: 'Unit 3, A Closer Look 2',
    nav: 'Ngữ pháp Unit 3',
    title: 'Động từ khuyết thiếu trong câu điều kiện loại 1',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Câu điều kiện loại 1', text: 'If + S + V (hiện tại đơn), S + can, must, may, might, should + V' },
  },
  {
    slug: 'unit-4-tu-vung',
    topic: 'unit-4',
    sgk: 'Unit 4, A Closer Look 1',
    nav: 'Từ vựng Unit 4',
    title: 'Từ vựng: Nhớ về quá khứ',
    summary:
      '15 từ của Unit 4 có phiên âm, nghĩa, ví dụ và nút nghe: ancient, heritage, monument, castle… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Di sản', text: 'heritage (di sản), monument (công trình tưởng niệm), castle (lâu đài), temple (đền)' },
  },
  {
    slug: 'unit-4-phat-am',
    topic: 'unit-4',
    sgk: 'Unit 4, A Closer Look 1',
    nav: 'Phát âm Unit 4',
    title: 'Âm /m/ và /l/',
    summary:
      'Xếp từng từ vào đúng cột âm, nghe và tìm từ phát âm khác các từ còn lại.',
    rule: { term: '/m/', text: 'hai môi khép, hơi ra đường mũi: milk, monument, calm' },
  },
  {
    slug: 'unit-4-ngu-phap',
    topic: 'unit-4',
    sgk: 'Unit 4, A Closer Look 2',
    nav: 'Ngữ pháp Unit 4',
    title: 'Quá khứ tiếp diễn, câu ước với wish',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Quá khứ tiếp diễn', text: 'S + was, were + V-ing' },
  },
  {
    slug: 'unit-5-tu-vung',
    topic: 'unit-5',
    sgk: 'Unit 5, A Closer Look 1',
    nav: 'Từ vựng Unit 5',
    title: 'Từ vựng: Những trải nghiệm',
    summary:
      '15 từ của Unit 5 có phiên âm, nghĩa, ví dụ và nút nghe: memorable, amazing, brilliant, exhilarating… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Tính từ khen', text: 'amazing, brilliant, exhilarating, thrilling, memorable' },
  },
  {
    slug: 'unit-5-phat-am',
    topic: 'unit-5',
    sgk: 'Unit 5, A Closer Look 1',
    nav: 'Phát âm Unit 5',
    title: 'Âm /j/ và /w/',
    summary:
      'Xếp từng từ vào đúng cột âm, nghe và tìm từ phát âm khác các từ còn lại.',
    rule: { term: '/j/', text: 'lưỡi nâng gần vòm miệng, giống âm d nhẹ của miền Nam: yes, use, music' },
  },
  {
    slug: 'unit-5-ngu-phap',
    topic: 'unit-5',
    sgk: 'Unit 5, A Closer Look 2',
    nav: 'Ngữ pháp Unit 5',
    title: 'Thì hiện tại hoàn thành',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Hiện tại hoàn thành', text: 'S + have, has + V3' },
  },
  {
    slug: 'unit-6-tu-vung',
    topic: 'unit-6',
    sgk: 'Unit 6, A Closer Look 1',
    nav: 'Từ vựng Unit 6',
    title: 'Từ vựng: Lối sống người Việt xưa và nay',
    summary:
      '15 từ của Unit 6 có phiên âm, nghĩa, ví dụ và nút nghe: extended family, nuclear family, generation gap, privacy… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Gia đình', text: 'nuclear family (gia đình hai thế hệ), extended family (gia đình nhiều thế hệ)' },
  },
  {
    slug: 'unit-6-phat-am',
    topic: 'unit-6',
    sgk: 'Unit 6, A Closer Look 1',
    nav: 'Phát âm Unit 6',
    title: 'Cụm âm /fl/ và /fr/',
    summary:
      'Xếp từng từ vào đúng cột âm, nghe và tìm từ phát âm khác các từ còn lại.',
    rule: { term: '/fl/', text: 'răng trên chạm môi dưới, rồi đưa đầu lưỡi lên chân răng: flower, fly' },
  },
  {
    slug: 'unit-6-ngu-phap',
    topic: 'unit-6',
    sgk: 'Unit 6, A Closer Look 2',
    nav: 'Ngữ pháp Unit 6',
    title: 'Động từ đi với to V và V-ing',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Động từ đi với to V', text: 'want, decide, plan, hope, promise, agree, learn, need, would like' },
  },
  {
    slug: 'unit-7-tu-vung',
    topic: 'unit-7',
    sgk: 'Unit 7, A Closer Look 1',
    nav: 'Từ vựng Unit 7',
    title: 'Từ vựng: Kì quan thiên nhiên thế giới',
    summary:
      '15 từ của Unit 7 có phiên âm, nghĩa, ví dụ và nút nghe: natural wonder, landscape, peak, majestic… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Tả cảnh đẹp', text: 'majestic (hùng vĩ), breathtaking, world-famous; paradise (thiên đường)' },
  },
  {
    slug: 'unit-7-phat-am',
    topic: 'unit-7',
    sgk: 'Unit 7, A Closer Look 1',
    nav: 'Phát âm Unit 7',
    title: 'Cụm âm /sl/ và /sn/',
    summary:
      'Xếp từng từ vào đúng cột âm, nghe và tìm từ phát âm khác các từ còn lại.',
    rule: { term: '/sl/', text: 'đọc s rồi đưa đầu lưỡi lên chân răng, hơi thoát hai bên: slow, sleep' },
  },
  {
    slug: 'unit-7-ngu-phap',
    topic: 'unit-7',
    sgk: 'Unit 7, A Closer Look 2',
    nav: 'Ngữ pháp Unit 7',
    title: 'Tường thuật câu hỏi Yes/No',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Tường thuật câu hỏi Yes/No', text: 'S + asked (somebody) + if, whether + S + V (lùi thì)' },
  },
  {
    slug: 'unit-8-tu-vung',
    topic: 'unit-8',
    sgk: 'Unit 8, A Closer Look 1',
    nav: 'Từ vựng Unit 8',
    title: 'Từ vựng: Du lịch',
    summary:
      '15 từ của Unit 8 có phiên âm, nghĩa, ví dụ và nút nghe: package holiday, self-guided tour, homestay, food tour… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Loại hình du lịch', text: 'package holiday (trọn gói), self-guided tour (tự đi theo hướng dẫn), food tour, homestay' },
  },
  {
    slug: 'unit-8-phat-am',
    topic: 'unit-8',
    sgk: 'Unit 8, A Closer Look 1',
    nav: 'Phát âm Unit 8',
    title: 'Trọng âm của từ có đuôi -ic và -ious',
    summary:
      'Bong bóng to dần trên âm tiết được nhấn; tìm từ có vị trí trọng âm khác.',
    rule: { term: 'Từ kết thúc bằng ic', text: 'trọng âm rơi vào âm tiết ngay trước ic: roMANtic, hisTOric' },
  },
  {
    slug: 'unit-8-ngu-phap',
    topic: 'unit-8',
    sgk: 'Unit 8, A Closer Look 2',
    nav: 'Ngữ pháp Unit 8',
    title: 'Đại từ quan hệ which, who, whose',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'who', text: 'thay cho người, làm chủ ngữ hoặc tân ngữ của mệnh đề' },
  },
  {
    slug: 'unit-9-tu-vung',
    topic: 'unit-9',
    sgk: 'Unit 9, A Closer Look 1',
    nav: 'Từ vựng Unit 9',
    title: 'Từ vựng: Tiếng Anh trên thế giới',
    summary:
      '15 từ của Unit 9 có phiên âm, nghĩa, ví dụ và nút nghe: variety, first language, official language, bilingual… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Các loại tiếng Anh', text: 'first language (tiếng mẹ đẻ), second language, official language (ngôn ngữ chính thức)' },
  },
  {
    slug: 'unit-9-phat-am',
    topic: 'unit-9',
    sgk: 'Unit 9, A Closer Look 1',
    nav: 'Phát âm Unit 9',
    title: 'Trọng âm của từ có đuôi -ion và -ity',
    summary:
      'Bong bóng to dần trên âm tiết được nhấn; tìm từ có vị trí trọng âm khác.',
    rule: { term: 'Từ kết thúc bằng ion', text: 'trọng âm rơi vào âm tiết ngay trước ion: traDItion, popuLAtion' },
  },
  {
    slug: 'unit-9-ngu-phap',
    topic: 'unit-9',
    sgk: 'Unit 9, A Closer Look 2',
    nav: 'Ngữ pháp Unit 9',
    title: 'Mệnh đề quan hệ xác định',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Mệnh đề quan hệ xác định', text: 'cho biết đang nói về ai, vật nào; bỏ đi thì câu không rõ nghĩa' },
  },
  {
    slug: 'unit-10-tu-vung',
    topic: 'unit-10',
    sgk: 'Unit 10, A Closer Look 1',
    nav: 'Từ vựng Unit 10',
    title: 'Từ vựng: Hành tinh Trái Đất',
    summary:
      '15 từ của Unit 10 có phiên âm, nghĩa, ví dụ và nút nghe: habitat, grassland, nature reserve, climate change… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Môi trường sống', text: 'habitat, grassland (đồng cỏ), nature reserve (khu bảo tồn), landform (địa hình)' },
  },
  {
    slug: 'unit-10-phat-am',
    topic: 'unit-10',
    sgk: 'Unit 10, A Closer Look 1',
    nav: 'Phát âm Unit 10',
    title: 'Nhịp của câu',
    summary:
      'Quả bóng nảy theo phách trên các âm tiết được nhấn của câu.',
    rule: { term: 'Nhịp câu', text: 'các âm tiết nhấn cách nhau những khoảng thời gian gần bằng nhau' },
  },
  {
    slug: 'unit-10-ngu-phap',
    topic: 'unit-10',
    sgk: 'Unit 10, A Closer Look 2',
    nav: 'Ngữ pháp Unit 10',
    title: 'Mệnh đề quan hệ không xác định',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Mệnh đề quan hệ không xác định', text: 'bổ sung thông tin cho danh từ đã rõ; bỏ đi câu vẫn đủ nghĩa' },
  },
  {
    slug: 'unit-11-tu-vung',
    topic: 'unit-11',
    sgk: 'Unit 11, A Closer Look 1',
    nav: 'Từ vựng Unit 11',
    title: 'Từ vựng: Thiết bị điện tử',
    summary:
      '15 từ của Unit 11 có phiên âm, nghĩa, ví dụ và nút nghe: smartwatch, e-reader, 3D printer, robotic vacuum cleaner… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Thiết bị', text: 'smartwatch, e-reader, 3D printer, robotic vacuum cleaner, camcorder' },
  },
  {
    slug: 'unit-11-phat-am',
    topic: 'unit-11',
    sgk: 'Unit 11, A Closer Look 1',
    nav: 'Phát âm Unit 11',
    title: 'Nhấn tất cả các từ trong câu',
    summary:
      'Quả bóng nảy theo phách trên các âm tiết được nhấn của câu.',
    rule: { term: 'Nhấn mọi từ', text: 'câu ngắn chỉ gồm các từ mang nội dung thì từ nào cũng được nhấn' },
  },
  {
    slug: 'unit-11-ngu-phap',
    topic: 'unit-11',
    sgk: 'Unit 11, A Closer Look 2',
    nav: 'Ngữ pháp Unit 11',
    title: 'suggest, advise, recommend',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'suggest, recommend', text: 'S + suggest, recommend + V-ing: đề nghị cùng làm hoặc khuyên làm' },
  },
  {
    slug: 'unit-12-tu-vung',
    topic: 'unit-12',
    sgk: 'Unit 12, A Closer Look 1',
    nav: 'Từ vựng Unit 12',
    title: 'Từ vựng: Chọn nghề',
    summary:
      '15 từ của Unit 12 có phiên âm, nghĩa, ví dụ và nút nghe: surgeon, mechanic, tailor, cashier… Tìm dấu hiệu trong câu để chọn đúng từ.',
    rule: { term: 'Nghề nghiệp', text: 'surgeon, mechanic, tailor, cashier, hairdresser, software engineer, garment worker' },
  },
  {
    slug: 'unit-12-phat-am',
    topic: 'unit-12',
    sgk: 'Unit 12, A Closer Look 1',
    nav: 'Phát âm Unit 12',
    title: 'Ngữ điệu của câu kể dùng để hỏi',
    summary:
      'Đường cao độ đi lên hay đi xuống ở cuối câu cho biết đang hỏi hay đang kể.',
    rule: { term: 'Câu kể bình thường', text: 'xuống giọng ở cuối câu: You are a chef.' },
  },
  {
    slug: 'unit-12-ngu-phap',
    topic: 'unit-12',
    sgk: 'Unit 12, A Closer Look 2',
    nav: 'Ngữ pháp Unit 12',
    title: 'Mệnh đề trạng ngữ chỉ nhượng bộ, kết quả, nguyên nhân',
    summary:
      'Câu biến đổi từng bước: các từ tự thêm, bớt, đổi dạng và đổi chỗ, kèm lời giải thích.',
    rule: { term: 'Nhượng bộ', text: 'although, though, even though + S + V: mặc dù. Không dùng cùng but' },
  },
] as const satisfies readonly {
  slug: string;
  topic: TopicId;
  sgk?: string;
  nav: string;
  title: string;
  summary: string;
  rule: { term: string; text: string };
}[];

export type LessonSlug = (typeof LESSONS)[number]['slug'];

export function getLesson(slug: LessonSlug) {
  const lesson = LESSONS.find((l) => l.slug === slug);
  if (!lesson) throw new Error(`Không tìm thấy bài: ${slug}`);
  return lesson;
}

/** Bài tương ứng trong SGK ("Bài 25, 26"), hoặc "Mở rộng" nếu không có trong mục lục sách */
export const sgkOf = (slug: LessonSlug) => (getLesson(slug) as { sgk?: string }).sgk;

export function getTopic(id: TopicId) {
  const topic = TOPICS.find((t) => t.id === id);
  if (!topic) throw new Error(`Không tìm thấy chủ đề: ${id}`);
  return topic;
}

export function getSubject(id: SubjectId) {
  const subject = SUBJECTS.find((s) => s.id === id);
  if (!subject) throw new Error(`Không tìm thấy môn: ${id}`);
  return subject;
}

export function getGrade(id: GradeId) {
  const grade = GRADES.find((g) => g.id === id);
  if (!grade) throw new Error(`Không tìm thấy lớp: ${id}`);
  return grade;
}

export const lessonsOf = (topic: TopicId) => LESSONS.filter((l) => l.topic === topic);
export const topicsOf = (subject: SubjectId) => TOPICS.filter((t) => t.subject === subject);

/** Số chủ đề, số chương trong SGK khi khác thứ tự 1, 2, 3… (Toán 5: chủ đề 6 và 12 là ôn tập, chưa có mô phỏng; Hóa học 9 và Sinh học 9: chương 6 đến 14 của sách KHTN 9) */
const SGK_TOPIC_NO: Partial<Record<TopicId, number>> = {
  'on-tap-bo-sung': 1,
  'so-thap-phan': 2,
  'don-vi-dien-tich': 3,
  'phep-tinh-so-thap-phan': 4,
  'hinh-phang': 5,
  'ti-so': 7,
  'the-tich': 8,
  'dien-tich-the-tich-hinh-khoi': 9,
  'chuyen-dong': 10,
  'thong-ke-xac-suat': 11,
  'kim-loai': 6,
  hydrocarbon: 7,
  'ruou-axit': 8,
  'hop-chat-thien-nhien': 9,
  'vo-trai-dat': 10,
  'di-truyen-mendel': 11,
  'di-truyen-nhiem-sac-the': 12,
  'di-truyen-doi-song': 13,
  'tien-hoa': 14,
};

/** Số thứ tự chủ đề trong môn: theo SGK nếu có, nếu không thì 1, 2, 3… */
export const topicNo = (id: TopicId) =>
  SGK_TOPIC_NO[id] ?? topicsOf(getTopic(id).subject).findIndex((t) => t.id === id) + 1;

export const subjectsOf = (grade: GradeId) => SUBJECTS.filter((s) => s.grade === grade);

/** Lớp, môn, chủ đề của một bài */
export function trailOf(slug: LessonSlug) {
  const lesson = getLesson(slug);
  const topic = getTopic(lesson.topic);
  const subject = getSubject(topic.subject);
  const grade = getGrade(subject.grade);
  return { lesson, topic, subject, grade };
}

/** Tra ngược từ đường dẫn; trả undefined nếu không khớp (trang gọi notFound) */
export const gradeByNo = (no: string) => GRADES.find((g) => g.no === no);
export const subjectBySlug = (grade: GradeId, slug: string) =>
  subjectsOf(grade).find((s) => s.slug === slug);
export const topicIn = (subject: SubjectId, id: string) => topicsOf(subject).find((t) => t.id === id);

/** Đường dẫn tới trang của lớp, môn, chủ đề, bài (dùng cho mọi liên kết, không tự ghép chuỗi) */
export const classHref = (grade: GradeId) => `/lop/${getGrade(grade).no}`;

export function subjectHref(id: SubjectId) {
  const s = getSubject(id);
  return `${classHref(s.grade)}/${s.slug}`;
}

export const topicHref = (id: TopicId) => `${subjectHref(getTopic(id).subject)}/chu-de/${id}`;

export const lessonHref = (slug: LessonSlug) => `${subjectHref(getTopic(getLesson(slug).topic).subject)}/${slug}`;

/** Trang mô phỏng của bài có lý thuyết (bài không có lý thuyết mở mô phỏng ngay ở lessonHref) */
export const simulationHref = (slug: LessonSlug) => `${lessonHref(slug)}/mo-phong`;

export const lessonCountOfSubject = (subject: SubjectId) =>
  topicsOf(subject).reduce((n, t) => n + lessonsOf(t.id).length, 0);
