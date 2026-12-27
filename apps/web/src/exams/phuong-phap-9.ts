import type { LessonSlug } from '@/lib/lessons';
import type { Method } from '@/lib/quiz';

const R = String.raw;

/**
 * Phương pháp giải lớp 9 (Toán, Vật lý, Hóa học, Sinh học), mỗi bài học một mục, dùng chung cho mọi đề.
 * Câu hỏi đã có `bai` (bài học để ôn lại) nên không phải ghi mã: `index.ts` lấy mục theo `bai` ở server.
 * Lời văn của dự án, không chép SGK.
 */
export const METHODS_9: Partial<Record<LessonSlug, Method>> = {
  // ---- Toán 9, học kì I ----
  'khai-niem-he-phuong-trinh': { ten: 'Nghiệm của phương trình, hệ phương trình bậc nhất hai ẩn', cach: R`Cặp số $(x_0; y_0)$ là nghiệm của $ax + by = c$ khi thay vào thì hai vế bằng nhau.
Là nghiệm của hệ khi thỏa mãn cả hai phương trình. Muốn kiểm tra, thay số vào từng phương trình.` },
  'giai-he-phuong-trinh': { ten: 'Giải hệ hai phương trình bậc nhất hai ẩn', cach: R`Phương pháp thế: rút một ẩn từ một phương trình rồi thế vào phương trình kia.
Phương pháp cộng đại số: nhân để hệ số của một ẩn bằng nhau hoặc đối nhau, rồi trừ hoặc cộng từng vế.
Tìm được một ẩn thì thay lại để tìm ẩn còn lại.` },
  'lap-he-phuong-trinh': { ten: 'Giải bài toán bằng cách lập hệ phương trình', cach: R`Chọn hai ẩn, ghi đơn vị và điều kiện.
Dùng hai dữ kiện của đề để lập hai phương trình.
Giải hệ, đối chiếu điều kiện rồi trả lời.` },
  'phuong-trinh-quy-ve-bac-nhat': { ten: 'Phương trình tích, phương trình chứa ẩn ở mẫu', cach: R`Phương trình tích $A \times B = 0$ tương đương $A = 0$ hoặc $B = 0$.
Phương trình chứa ẩn ở mẫu: tìm điều kiện xác định, quy đồng và khử mẫu, giải phương trình nhận được, rồi loại giá trị không thỏa mãn điều kiện.` },
  'bat-dang-thuc': { ten: 'Tính chất của bất đẳng thức', cach: R`Cộng cùng một số vào hai vế: bất đẳng thức giữ chiều.
Nhân hai vế với cùng một số dương: giữ chiều. Nhân với cùng một số âm: đổi chiều.
Nếu $a < b$ và $b < c$ thì $a < c$.` },
  'bat-phuong-trinh-bac-nhat': { ten: 'Giải bất phương trình bậc nhất một ẩn', cach: R`Chuyển các hạng tử chứa ẩn về một vế, số về vế kia (nhớ đổi dấu).
Chia hai vế cho hệ số của ẩn: hệ số dương thì giữ chiều, hệ số âm thì đổi chiều.
Tìm số nguyên lớn nhất hoặc bé nhất thì xét các số nguyên ở sát giá trị biên.` },
  'can-bac-hai': { ten: 'Căn bậc hai và điều kiện xác định', cach: R`Số $a > 0$ có hai căn bậc hai là $\sqrt{a}$ và $-\sqrt{a}$. Số âm không có căn bậc hai.
$\sqrt{A}$ xác định khi $A \ge 0$.
$\sqrt{A^2} = |A|$: bỏ dấu giá trị tuyệt đối theo dấu của $A$.` },
  'khai-can-nhan-chia': { ten: 'Khai căn bậc hai với phép nhân và phép chia', cach: R`Với $A \ge 0$, $B \ge 0$: $\sqrt{A} \times \sqrt{B} = \sqrt{A \times B}$.
Với $A \ge 0$, $B > 0$: $\frac{\sqrt{A}}{\sqrt{B}} = \sqrt{\frac{A}{B}}$.
Không được tách căn của một tổng thành tổng các căn.` },
  'bien-doi-can-thuc': { ten: 'Biến đổi và rút gọn biểu thức chứa căn', cach: R`Đưa thừa số ra ngoài dấu căn: $\sqrt{a^2 \times b} = a\sqrt{b}$ với $a \ge 0$, $b \ge 0$. Sau đó cộng, trừ các căn giống nhau.
Trục căn ở mẫu: nhân cả tử và mẫu với $\sqrt{b}$, hoặc với biểu thức liên hợp của mẫu ($\sqrt{a} + b$ và $\sqrt{a} - b$).` },
  'can-bac-ba': { ten: 'Căn bậc ba', cach: R`$\sqrt[3]{a} = x$ khi $x^3 = a$. Mọi số thực đều có đúng một căn bậc ba.
$\sqrt[3]{A^3} = A$, không cần dấu giá trị tuyệt đối.` },
  'ti-so-luong-giac': { ten: 'Tỉ số lượng giác của góc nhọn', cach: R`Trong tam giác vuông: sin = đối / huyền, cos = kề / huyền, tan = đối / kề, cot = kề / đối.
Hai góc phụ nhau: sin góc này bằng cos góc kia, tan góc này bằng cot góc kia.
Chưa biết đủ cạnh thì dùng định lí Pythagore trước.` },
  'he-thuc-canh-goc': { ten: 'Hệ thức giữa cạnh và góc trong tam giác vuông', cach: R`Cạnh góc vuông = cạnh huyền × sin góc đối = cạnh huyền × cos góc kề.
Cạnh góc vuông = cạnh góc vuông kia × tan góc đối = cạnh góc vuông kia × cot góc kề.
Bài toán thực tế: vẽ tam giác vuông, ghi cạnh và góc đã biết rồi chọn hệ thức.` },
  'mo-dau-duong-tron': { ten: 'Vị trí của điểm và tính đối xứng của đường tròn', cach: R`So sánh khoảng cách $OM$ với bán kính $R$: $OM = R$ thì $M$ nằm trên, $OM < R$ thì nằm trong, $OM > R$ thì nằm ngoài đường tròn.
Tâm là tâm đối xứng, mỗi đường thẳng đi qua tâm là một trục đối xứng.` },
  'cung-va-day': { ten: 'Cung, dây và góc ở tâm', cach: R`Số đo cung nhỏ bằng số đo góc ở tâm chắn cung đó; số đo cung lớn bằng $360^\circ$ trừ số đo cung nhỏ.
Đường kính là dây lớn nhất.
Khoảng cách từ tâm đến dây: kẻ đường vuông góc với dây tại trung điểm rồi dùng định lí Pythagore với bán kính và nửa dây.` },
  'do-dai-cung-hinh-quat': { ten: 'Độ dài cung, diện tích hình quạt tròn, hình vành khuyên', cach: R`Độ dài cung $n^\circ$: $l = \frac{n}{180} \times \pi \times R$.
Diện tích hình quạt: $S = \frac{n}{360} \times \pi \times R^2 = \frac{l \times R}{2}$.
Hình vành khuyên: $S = \pi \times (R^2 - r^2)$.
Để nguyên $\pi$ khi tính, làm tròn ở bước cuối.` },
  'duong-thang-duong-tron': { ten: 'Vị trí của đường thẳng và đường tròn, tiếp tuyến', cach: R`So sánh khoảng cách $d$ từ tâm đến đường thẳng với $R$: $d < R$ cắt nhau tại 2 điểm, $d = R$ tiếp xúc, $d > R$ không giao nhau.
Tiếp tuyến vuông góc với bán kính tại tiếp điểm, nên có tam giác vuông để dùng định lí Pythagore hoặc tỉ số lượng giác.
Hai tiếp tuyến cắt nhau tại một điểm thì điểm đó cách đều hai tiếp điểm.` },
  'hai-duong-tron': { ten: 'Vị trí tương đối của hai đường tròn', cach: R`So sánh $OO'$ với $R + r$ và $R - r$ ($R \ge r$).
$R - r < OO' < R + r$: cắt nhau. $OO' = R + r$: tiếp xúc ngoài. $OO' = R - r > 0$: tiếp xúc trong.
$OO' > R + r$: ngoài nhau. $OO' < R - r$: đường tròn lớn đựng đường tròn nhỏ.` },

  // ---- Toán 9, học kì II ----
  'ham-so-bac-hai': { ten: 'Hàm số y = ax²', cach: R`Điểm $(x_0; y_0)$ thuộc đồ thị khi $y_0 = a \times x_0^2$. Tìm $a$ thì thay tọa độ điểm đã biết.
Đồ thị là parabol đỉnh $O$, đối xứng qua trục $Oy$; $a > 0$ nằm phía trên trục hoành, $a < 0$ nằm phía dưới.` },
  'phuong-trinh-bac-hai': { ten: 'Giải phương trình bậc hai ax² + bx + c = 0', cach: R`Tính $\Delta = b^2 - 4ac$ (hoặc $\Delta' = b'^2 - ac$ khi $b = 2b'$).
$\Delta > 0$: hai nghiệm phân biệt $x = \frac{-b \pm \sqrt{\Delta}}{2a}$. $\Delta = 0$: nghiệm kép $x = \frac{-b}{2a}$. $\Delta < 0$: vô nghiệm.` },
  'dinh-li-viete': { ten: 'Định lí Viète', cach: R`Phương trình có nghiệm thì $x_1 + x_2 = -\frac{b}{a}$ và $x_1 x_2 = \frac{c}{a}$.
$a + b + c = 0$: hai nghiệm là $1$ và $\frac{c}{a}$. $a - b + c = 0$: hai nghiệm là $-1$ và $-\frac{c}{a}$.
$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$.
Hai số có tổng $S$, tích $P$ là nghiệm của $x^2 - Sx + P = 0$.` },
  'lap-phuong-trinh': { ten: 'Giải bài toán bằng cách lập phương trình bậc hai', cach: R`Chọn ẩn, ghi đơn vị và điều kiện.
Biểu diễn các đại lượng khác theo ẩn rồi lập phương trình.
Giải phương trình, loại nghiệm không thỏa mãn điều kiện, trả lời.` },
  'tan-so-tuong-doi': { ten: 'Tần số và tần số tương đối', cach: R`Tần số là số lần xuất hiện của giá trị, tổng các tần số bằng cỡ mẫu $n$.
Tần số tương đối $f = \frac{m}{n} \times 100\%$, tổng các tần số tương đối bằng $100\%$.
Biểu đồ hình quạt: góc ở tâm $= 360^\circ \times f$.` },
  'tan-so-ghep-nhom': { ten: 'Bảng tần số ghép nhóm', cach: R`Nhóm $[a; b)$ gồm các giá trị từ $a$ đến dưới $b$ (lấy $a$, không lấy $b$).
Giá trị đại diện của nhóm là $\frac{a + b}{2}$.
Số trung bình: nhân giá trị đại diện với tần số từng nhóm, cộng lại rồi chia cho cỡ mẫu.` },
  'khong-gian-mau': { ten: 'Phép thử ngẫu nhiên và không gian mẫu', cach: R`Liệt kê mọi kết quả có thể của phép thử, theo thứ tự hoặc bằng bảng, sơ đồ cây để không sót.
Phép thử gồm hai bước: số kết quả bằng tích số kết quả của từng bước.` },
  'xac-suat-bien-co': { ten: 'Tính xác suất của biến cố', cach: R`Kiểm tra các kết quả đồng khả năng.
Đếm số phần tử của không gian mẫu $n(\Omega)$ và số kết quả thuận lợi $n(A)$.
$P(A) = \frac{n(A)}{n(\Omega)}$. Khi đếm "ít nhất một", có thể đếm phần ngược lại rồi lấy tổng trừ đi.` },
  'goc-noi-tiep': { ten: 'Góc nội tiếp', cach: R`Góc nội tiếp bằng nửa số đo cung bị chắn.
Các góc nội tiếp cùng chắn một cung thì bằng nhau và bằng nửa góc ở tâm cùng chắn cung đó (cung nhỏ).
Góc nội tiếp chắn nửa đường tròn là góc vuông.` },
  'duong-tron-tam-giac': { ten: 'Đường tròn ngoại tiếp, nội tiếp tam giác', cach: R`Tâm đường tròn ngoại tiếp là giao điểm ba đường trung trực; tâm đường tròn nội tiếp là giao điểm ba đường phân giác.
Tam giác vuông: $R$ bằng nửa cạnh huyền, $r = \frac{b + c - a}{2}$ với $a$ là cạnh huyền.
Tam giác đều cạnh $a$: $R = \frac{a\sqrt{3}}{3}$, $r = \frac{a\sqrt{3}}{6}$.` },
  'tu-giac-noi-tiep': { ten: 'Tứ giác nội tiếp', cach: R`Tổng hai góc đối của tứ giác nội tiếp bằng $180^\circ$.
Hình chữ nhật, hình vuông nội tiếp đường tròn có tâm là giao điểm hai đường chéo, bán kính bằng nửa đường chéo.` },
  'da-giac-deu': { ten: 'Đa giác đều và phép quay', cach: R`Đa giác đều $n$ cạnh: mỗi góc bằng $\frac{(n - 2) \times 180^\circ}{n}$.
Phép quay tâm $O$ góc $\frac{360^\circ}{n}$ (và các bội của góc này) giữ nguyên đa giác đều.
Lục giác đều có cạnh bằng bán kính đường tròn ngoại tiếp.` },
  'hinh-tru': { ten: 'Hình trụ', cach: R`$S_{xq} = 2 \times \pi \times r \times h$; $S_{tp} = S_{xq} + 2 \times \pi \times r^2$; $V = \pi \times r^2 \times h$.
Đề cho đường kính thì chia 2 trước. Đổi các độ dài về cùng đơn vị.` },
  'hinh-non': { ten: 'Hình nón', cach: R`Đường sinh, chiều cao, bán kính đáy: $l^2 = h^2 + r^2$.
$S_{xq} = \pi \times r \times l$; $S_{tp} = S_{xq} + \pi \times r^2$; $V = \frac{1}{3} \times \pi \times r^2 \times h$.
Phân biệt $l$ (diện tích) và $h$ (thể tích).` },
  'hinh-cau': { ten: 'Hình cầu', cach: R`Diện tích mặt cầu: $S = 4 \times \pi \times R^2$. Thể tích: $V = \frac{4}{3} \times \pi \times R^3$.
Bán kính tăng $k$ lần thì diện tích tăng $k^2$ lần, thể tích tăng $k^3$ lần.` },

  // ---- Vật lý 9, học kì I ----
  'dong-nang': { ten: 'Động năng', cach: R`$W_\text{đ} = \frac{1}{2} \times m \times v^2$, với $m$ (kg), $v$ (m/s), $W_\text{đ}$ (J).
Tốc độ cho bằng km/h thì chia 3,6 để đổi ra m/s.
Tốc độ tăng 2 lần thì động năng tăng 4 lần; khối lượng tăng 2 lần thì động năng tăng 2 lần.` },
  'the-nang': { ten: 'Thế năng trọng trường', cach: R`$W_\text{t} = P \times h$, với $P = 10 \times m$ (N), $h$ (m) là độ cao so với gốc thế năng.
Đọc kĩ gốc thế năng được chọn ở đâu (mặt đất, mặt bàn…) rồi mới xác định $h$.` },
  'co-nang': { ten: 'Cơ năng và sự chuyển hóa năng lượng', cach: R`$W = W_\text{đ} + W_\text{t}$. Bỏ qua lực cản thì cơ năng không đổi.
Thả rơi: thế năng ban đầu bằng động năng lúc chạm đất. Tại điểm bất kì, lấy cơ năng trừ thế năng được động năng.
Có lực cản: phần cơ năng giảm đi biến thành nhiệt năng.` },
  'cong-co-hoc': { ten: 'Công cơ học', cach: R`$A = F \times s$ khi lực cùng hướng chuyển động, với $F$ (N), $s$ (m), $A$ (J). Nâng vật lên đều: $A = P \times h$.
Lực vuông góc với hướng chuyển động không sinh công.` },
  'cong-suat': { ten: 'Công suất', cach: R`$\mathscr{P} = \frac{A}{t}$, với $A$ (J), $t$ (s), $\mathscr{P}$ (W). Suy ra $A = \mathscr{P} \times t$ và $t = \frac{A}{\mathscr{P}}$.
Đổi phút, giờ ra giây; $1$ kW $= 1000$ W.` },
  'khuc-xa-anh-sang': { ten: 'Khúc xạ ánh sáng', cach: R`Góc tới $i$ và góc khúc xạ $r$ đo từ pháp tuyến, không đo từ mặt phân cách.
$\frac{\sin i}{\sin r} = \frac{n_2}{n_1}$. Đi vào môi trường chiết suất lớn hơn thì $r < i$, và ngược lại.
Chiết suất $n = \frac{c}{v}$. Tia tới vuông góc với mặt phân cách thì truyền thẳng.` },
  'phan-xa-toan-phan': { ten: 'Phản xạ toàn phần', cach: R`Kiểm tra hai điều kiện: ánh sáng truyền từ môi trường chiết suất lớn sang môi trường chiết suất nhỏ hơn, và góc tới $i \ge i_\text{th}$.
Góc tới hạn: $\sin i_\text{th} = \frac{n_2}{n_1}$.` },
  'lang-kinh': { ten: 'Lăng kính, tán sắc và màu sắc ánh sáng', cach: R`Ánh sáng trắng qua lăng kính tách thành dải màu từ đỏ đến tím; đỏ lệch ít nhất, tím lệch nhiều nhất.
Ánh sáng đơn sắc qua lăng kính chỉ bị lệch, không đổi màu.
Vật có màu nào thì phản xạ mạnh ánh sáng màu đó và hấp thụ các màu khác; vật đen hấp thụ hầu hết.` },
  'thau-kinh': { ten: 'Dựng ảnh qua thấu kính', cach: R`Dùng hai tia đặc biệt: tia song song trục chính và tia qua quang tâm.
Thấu kính hội tụ: $d > f$ cho ảnh thật ngược chiều, $d < f$ cho ảnh ảo cùng chiều lớn hơn vật. Thấu kính phân kì: luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật.
Tính toán: xét hai cặp tam giác đồng dạng, có $\frac{h'}{h} = \frac{d'}{d}$ và một tỉ số chứa $f$.` },
  'do-tieu-cu': { ten: 'Đo tiêu cự thấu kính hội tụ', cach: R`Di chuyển vật và màn ra xa thấu kính những khoảng bằng nhau đến khi ảnh rõ nét và cao bằng vật.
Khi đó $d = d' = 2f$ nên $f = \frac{d + d'}{4}$.
Đo nhiều lần rồi lấy trung bình để giảm sai số.` },
  'kinh-lup': { ten: 'Kính lúp', cach: R`Kính lúp là thấu kính hội tụ có tiêu cự ngắn. Đặt vật trong khoảng tiêu cự để có ảnh ảo, cùng chiều, lớn hơn vật.
Số bội giác ghi trên kính: $G = \frac{25}{f}$ với $f$ tính bằng cm. $G$ càng lớn thì $f$ càng ngắn.` },

  // ---- Vật lý 9, học kì II ----
  'dien-tro-dinh-luat-om': { ten: 'Định luật Ohm và điện trở dây dẫn', cach: R`$I = \frac{U}{R}$, suy ra $U = I \times R$ và $R = \frac{U}{I}$. Với cùng một dây, $I$ tỉ lệ thuận với $U$.
Điện trở dây dẫn: $R = \rho \times \frac{l}{S}$, đổi $1$ mm² $= 10^{-6}$ m². Dây dài gấp đôi thì $R$ gấp đôi, tiết diện gấp đôi thì $R$ giảm một nửa.` },
  'mach-noi-tiep-song-song': { ten: 'Đoạn mạch nối tiếp, song song', cach: R`Nối tiếp: $I = I_1 = I_2$; $U = U_1 + U_2$; $R = R_1 + R_2$.
Song song: $U = U_1 = U_2$; $I = I_1 + I_2$; $\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2}$, tức $R = \frac{R_1 \times R_2}{R_1 + R_2}$.
Tìm điện trở tương đương trước, rồi dùng định luật Ohm.` },
  'cong-suat-dien': { ten: 'Công suất điện', cach: R`$\mathscr{P} = U \times I = I^2 \times R = \frac{U^2}{R}$.
Số ghi trên dụng cụ là giá trị định mức: từ đó tìm $I$ và $R$.
Dùng ở hiệu điện thế khác định mức thì coi $R$ không đổi rồi tính lại $\mathscr{P}$.` },
  'dien-nang': { ten: 'Điện năng tiêu thụ', cach: R`$A = \mathscr{P} \times t$. Tính theo kWh: $\mathscr{P}$ (kW), $t$ (h). Tính theo J: $\mathscr{P}$ (W), $t$ (s).
$1$ kWh $= 3{,}6 \times 10^6$ J. Tiền điện = số kWh × giá mỗi kWh.` },
  'cam-ung-dien-tu': { ten: 'Cảm ứng điện từ, dòng điện xoay chiều', cach: R`Có dòng điện cảm ứng khi số đường sức từ xuyên qua cuộn dây dẫn kín biến thiên. Nam châm đứng yên so với cuộn dây thì không có.
Khi số đường sức từ chuyển từ tăng sang giảm (hoặc ngược lại) thì dòng điện đổi chiều.
Dòng điện xoay chiều tần số $f$ đổi chiều $2 \times f$ lần mỗi giây.` },
  'tac-dung-dong-dien-xoay-chieu': { ten: 'Tác dụng của dòng điện xoay chiều', cach: R`Tác dụng nhiệt (bếp, bàn là), phát sáng (đèn), từ (nam châm điện, động cơ), sinh lí (gây co giật).
Bài đun nước: nhiệt lượng cần $Q = m \times c \times \Delta t$, điện năng $A = \mathscr{P} \times t$; có hiệu suất thì $Q = A \times H$.` },
  'vong-nang-luong': { ten: 'Vòng năng lượng và nhiên liệu hóa thạch', cach: R`Phần lớn năng lượng trên Trái Đất đến từ Mặt Trời: tìm chuỗi Mặt Trời → thực vật → than, dầu; Mặt Trời → nước bay hơi, gió…
Bài toán nhiên liệu: năng lượng có ích = năng lượng nhiên liệu tỏa ra × hiệu suất.` },
  'nha-may-thuy-dien': { ten: 'Thủy điện', cach: R`Chuyển hóa: thế năng của nước → động năng → điện năng.
Năng lượng nước: $W_\text{t} = P \times h = 10 \times m \times h$; $1$ m³ nước có khối lượng $1000$ kg.
Điện năng thu được = $W_\text{t} \times H$. Tính cho 1 giây thì được công suất.` },
  'nang-luong-tai-tao': { ten: 'Năng lượng tái tạo', cach: R`Nguồn tái tạo: Mặt Trời, gió, nước, sóng biển, địa nhiệt, sinh khối. Nguồn không tái tạo: than, dầu, khí, hạt nhân.
Pin mặt trời: công suất điện = công suất bức xạ trên 1 m² × diện tích × hiệu suất; điện năng = công suất × thời gian.` },

  // ---- Hóa học 9, học kì I ----
  'tinh-chat-kim-loai': { ten: 'Tính chất của kim loại', cach: R`Kim loại + oxygen → oxide; + phi kim khác → muối; + dung dịch acid (kim loại đứng trước H) → muối + H₂; + dung dịch muối → muối mới + kim loại mới.
Bài tính: đổi ra số mol ($n = \frac{m}{M}$, khí ở đkc $n = \frac{V}{24{,}79}$), dùng tỉ lệ của phương trình, rồi đổi lại ra gam hoặc lít.` },
  'day-hoat-dong-hoa-hoc': { ten: 'Dãy hoạt động hóa học', cach: R`K, Na, Ca, Mg, Al, Zn, Fe, Pb, (H), Cu, Ag, Au: mức độ hoạt động giảm dần từ trái sang phải.
Đứng đầu dãy (K, Na, Ca): tác dụng với nước. Đứng trước H: tác dụng với acid giải phóng H₂.
Từ Mg trở đi, kim loại đứng trước đẩy kim loại đứng sau ra khỏi dung dịch muối.` },
  'tach-kim-loai-hop-kim': { ten: 'Tách kim loại, hợp kim', cach: R`Kim loại mạnh (đến Al): điện phân nóng chảy. Kim loại trung bình (Zn, Fe…): nung oxide với C, CO.
Bài sản xuất: lập tỉ lệ khối lượng theo phương trình; tìm sản phẩm thực tế thì nhân với hiệu suất, tìm nguyên liệu cần dùng thì chia cho hiệu suất.
Hợp kim cho vào acid: chỉ kim loại đứng trước H tan.` },
  'kim-loai-va-phi-kim': { ten: 'Kim loại và phi kim', cach: R`Kim loại dễ nhường electron tạo ion dương, oxide thường là oxide base. Phi kim dễ nhận electron tạo ion âm, oxide thường là oxide acid.
Oxide acid tan trong nước làm quỳ tím hóa đỏ; oxide base tan trong nước làm quỳ tím hóa xanh.` },
  'hop-chat-huu-co': { ten: 'Hợp chất hữu cơ', cach: R`Hydrocarbon chỉ có C và H; dẫn xuất của hydrocarbon còn có O, N, Cl…
Hóa trị trong phân tử: C là IV, O là II, H là I.
Tìm công thức: số nguyên tử của nguyên tố = $\frac{M \times \%}{100 \times \text{khối lượng nguyên tử}}$. Phần trăm khối lượng: lấy khối lượng nguyên tố chia cho khối lượng phân tử.` },
  'alkane': { ten: 'Alkane', cach: R`Công thức chung CₙH₂ₙ₊₂, chỉ có liên kết đơn; không làm mất màu nước bromine, phản ứng thế với Cl₂ khi có ánh sáng.
Đốt cháy: 1 mol CₙH₂ₙ₊₂ cho n mol CO₂ và (n + 1) mol H₂O.
Cân bằng C, H trước, O sau, rồi tính theo số mol.` },
  'alkene': { ten: 'Alkene', cach: R`Công thức chung CₙH₂ₙ, có một liên kết đôi C=C; làm mất màu nước bromine (tỉ lệ 1 : 1) và trùng hợp được.
Hỗn hợp methane, ethylene qua nước bromine: chỉ ethylene phản ứng, số mol ethylene bằng số mol Br₂.
Đốt cháy alkene: số mol CO₂ bằng số mol H₂O.` },
  'nguon-nhien-lieu': { ten: 'Nguồn nhiên liệu', cach: R`Nhiên liệu cháy tốt khi đủ không khí và tiếp xúc nhiều với không khí; thiếu oxygen sinh ra khí CO độc.
Nhiệt tỏa ra = số mol (hoặc khối lượng) × nhiệt của 1 mol (hoặc 1 kg).
Có hiệu suất: nhiệt có ích = nhiệt tỏa ra × hiệu suất.` },

  // ---- Hóa học 9, học kì II ----
  'ethylic-alcohol': { ten: 'Ethylic alcohol', cach: R`Tác dụng với Na: 2C₂H₅OH + 2Na → 2C₂H₅ONa + H₂. Cháy: C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O.
Độ cồn = thể tích ethylic alcohol nguyên chất × 100 / thể tích dung dịch.
Khối lượng ethylic alcohol = thể tích nguyên chất × 0,8 (g/mL).` },
  'acetic-acid': { ten: 'Acetic acid', cach: R`Có tính chất của acid: làm đỏ quỳ tím, tác dụng với kim loại đứng trước H, oxide base, base, muối carbonate.
Phản ứng ester hóa với ethylic alcohol là thuận nghịch: khối lượng ester thực tế = lí thuyết × hiệu suất.
Dung dịch: $n = C_M \times V$ với $V$ tính bằng lít.` },
  'lipid': { ten: 'Lipid và chất béo', cach: R`Chất béo là ester của glycerol với acid béo; không tan trong nước, tan trong xăng, dầu.
Xà phòng hóa: chất béo + kiềm → glycerol + muối của acid béo.
Bài tính khối lượng: dùng bảo toàn khối lượng, chất béo + NaOH = muối + glycerol.` },
  'glucose-saccharose': { ten: 'Glucose và saccharose', cach: R`Glucose C₆H₁₂O₆: tráng bạc (1 mol cho 2 mol Ag), lên men thành 2C₂H₅OH + 2CO₂.
Saccharose C₁₂H₂₂O₁₁: không tráng bạc, thủy phân thành glucose và fructose.
Có hiệu suất: tính lượng sản phẩm lí thuyết rồi nhân với hiệu suất.` },
  'tinh-bot-cellulose': { ten: 'Tinh bột và cellulose', cach: R`Cùng dạng (C₆H₁₀O₅)ₙ, thủy phân hoàn toàn đều cho glucose. Hồ tinh bột gặp iodine có màu xanh tím.
Tỉ lệ khối lượng: 162 phần tinh bột (cellulose) → 180 phần glucose → 92 phần ethylic alcohol.
Tính lượng chất nguyên chất trước (nhân với phần trăm), sau đó nhân với hiệu suất.` },
  'protein': { ten: 'Protein', cach: R`Protein tạo từ các amino acid nối với nhau bằng liên kết peptide, luôn chứa C, H, O, N.
Đun nóng hoặc gặp acid, base thì đông tụ; thủy phân cho amino acid; cháy có mùi khét như tóc cháy.
Phần trăm N = khối lượng N trong phân tử / khối lượng phân tử × 100%.` },
  'polymer': { ten: 'Polymer', cach: R`Trùng hợp: nhiều phân tử có liên kết đôi C=C nối lại thành mạch dài, mắt xích có cùng thành phần với monomer.
Số mắt xích n = khối lượng phân tử polymer / khối lượng một mắt xích (PE: 28, PVC: 62,5).
Khối lượng polymer thực tế = khối lượng monomer × hiệu suất.` },
  'vo-trai-dat': { ten: 'Khai thác tài nguyên từ vỏ Trái Đất', cach: R`Nhớ thành phần chính: hematite Fe₂O₃, magnetite Fe₃O₄, bauxite Al₂O₃, pyrite FeS₂, đá vôi CaCO₃. O và Si là hai nguyên tố nhiều nhất trong vỏ Trái Đất.
Khối lượng kim loại trong quặng = khối lượng quặng × % hợp chất × tỉ lệ khối lượng kim loại trong hợp chất.` },
  'da-voi-silicate': { ten: 'Đá vôi và công nghiệp silicate', cach: R`Nung vôi: CaCO₃ → CaO + CO₂, tỉ lệ khối lượng 100 : 56 : 44. Tôi vôi: CaO + H₂O → Ca(OH)₂.
Tìm khối lượng CaCO₃ nguyên chất trước, lập tỉ lệ, rồi nhân với hiệu suất.
Thủy tinh: cát trắng, đá vôi, soda. Xi măng: đá vôi, đất sét. Gốm sứ: đất sét.` },
  'nhien-lieu-hoa-thach': { ten: 'Nhiên liệu hóa thạch và chu trình carbon', cach: R`Carbon vào khí quyển nhờ hô hấp, phân hủy, đốt cháy; ra khỏi khí quyển nhờ quang hợp và hòa tan vào đại dương.
Đốt carbon: 12 kg C cho 44 kg CO₂.
Giảm khí nhà kính: tiết kiệm năng lượng, dùng năng lượng tái tạo, trồng rừng.` },

  // ---- Sinh học 9, học kì I ----
  'khai-quat-di-truyen-hoc': { ten: 'Khái niệm cơ bản của di truyền học', cach: R`Kiểu gene là tổ hợp gene (AA, Aa, aa), kiểu hình là tính trạng biểu hiện ra ngoài.
Đồng hợp: hai allele giống nhau (AA, aa). Dị hợp: hai allele khác nhau (Aa).
Trội hoàn toàn thì AA và Aa có cùng kiểu hình.` },
  'quy-luat-mendel': { ten: 'Bài toán lai theo quy luật Mendel', cach: R`Quy ước gene, viết kiểu gene của bố mẹ, viết giao tử rồi lập bảng kết hợp.
Aa × Aa cho 3 trội : 1 lặn; Aa × aa cho 1 : 1; AA × aa cho toàn trội.
Hai cặp gene phân li độc lập: xét riêng từng cặp rồi nhân các tỉ lệ. Có n cặp dị hợp thì cho $2^n$ loại giao tử.` },
  'nucleic-acid-gene': { ten: 'Cấu trúc DNA, RNA và gene', cach: R`Nguyên tắc bổ sung: A – T, G – C nên $A = T$, $G = C$ và $\%A + \%G = 50\%$.
Số nucleotide = 2 × số cặp. Chiều dài (nm) = số cặp × 0,34. Mỗi vòng xoắn có 10 cặp, dài 3,4 nm.
Số liên kết hydrogen = 2 × số cặp A – T + 3 × số cặp G – C. RNA có U thay cho T.` },
  'tai-ban-phien-ma': { ten: 'Tái bản DNA và phiên mã', cach: R`Tái bản k lần từ một phân tử được $2^k$ phân tử; số nucleotide môi trường cung cấp = $(2^k - 1)$ × số nucleotide của DNA.
Phiên mã từ mạch khuôn: A → U, T → A, G → C, C → G. Mạch khuôn viết 3’ → 5’ thì mRNA viết 5’ → 3’.` },
  'dich-ma': { ten: 'Mã di truyền và dịch mã', cach: R`Đọc mRNA theo chiều 5’ → 3’, từ AUG, mỗi lần 3 nucleotide, dừng ở UAA, UAG hoặc UGA.
Số codon = số nucleotide của đoạn mã hóa / 3. Codon kết thúc không mã hóa nên số amino acid = số codon − 1.
Anticodon của tRNA bổ sung với codon.` },
  'dot-bien-gene': { ten: 'Đột biến gene', cach: R`So sánh số cặp nucleotide trước và sau: giảm một cặp là mất, tăng một cặp là thêm, không đổi là thay thế.
Mỗi cặp ứng với 2 nucleotide và 0,34 nm.
Mất hoặc thêm một cặp làm các codon phía sau bị đọc lệch; thay thế một cặp chỉ ảnh hưởng một codon.` },

  // ---- Sinh học 9, học kì II ----
  'nhiem-sac-the': { ten: 'Nhiễm sắc thể', cach: R`Tế bào sinh dưỡng có 2n nhiễm sắc thể, xếp thành n cặp tương đồng; giao tử có n nhiễm sắc thể.
Nhiễm sắc thể kép gồm hai chromatid dính nhau ở tâm động: khi đếm, một nhiễm sắc thể kép vẫn là 1 nhiễm sắc thể nhưng có 2 chromatid.` },
  'nguyen-phan-giam-phan': { ten: 'Nguyên phân và giảm phân', cach: R`Nguyên phân k lần: 1 tế bào cho $2^k$ tế bào con, mỗi tế bào có 2n nhiễm sắc thể.
Giảm phân: 1 tế bào sinh tinh cho 4 tinh trùng, 1 tế bào sinh trứng cho 1 trứng và 3 thể cực, đều có bộ n.
Nguyên phân: kì giữa có 2n nhiễm sắc thể kép, kì sau có 4n nhiễm sắc thể đơn.` },
  'nst-gioi-tinh': { ten: 'Cơ chế xác định giới tính', cach: R`Người: mẹ XX chỉ cho trứng X, bố XY cho tinh trùng X và Y với tỉ lệ 1 : 1 nên giới tính của con do tinh trùng quyết định.
Gà, chim: con trống ZZ, con mái ZW nên trứng quyết định.
Tỉ lệ đực : cái theo lí thuyết là 1 : 1.` },
  'di-truyen-lien-ket': { ten: 'Di truyền liên kết', cach: R`Các gene trên cùng một nhiễm sắc thể đi cùng nhau về một giao tử: BV/bv liên kết hoàn toàn chỉ cho hai loại giao tử BV và bv.
Viết giao tử theo từng nhiễm sắc thể rồi lập bảng kết hợp.
Số nhóm gene liên kết thường bằng n.` },
  'dot-bien-nst': { ten: 'Đột biến nhiễm sắc thể', cach: R`Đột biến cấu trúc: mất, lặp, đảo, chuyển đoạn; so sánh thứ tự các đoạn trước và sau để nhận ra.
Lệch bội: thể ba 2n + 1, thể một 2n − 1. Đa bội: 3n, 4n…
Tìm n từ 2n trước, rồi tính số nhiễm sắc thể của từng thể đột biến.` },
  'di-truyen-nguoi': { ten: 'Di truyền học người', cach: R`Bệnh do allele lặn trên nhiễm sắc thể thường: Aa × Aa cho 25% con bệnh, Aa × aa cho 50%.
Bệnh do allele lặn trên X: con trai nhận X từ mẹ nên chỉ cần một allele lặn là mắc bệnh.
Phòng tránh: không kết hôn gần, tránh chất độc hại, khám sàng lọc.` },
  'cong-nghe-di-truyen': { ten: 'Công nghệ di truyền', cach: R`Chuyển gene: cắt gene cần chuyển, nối vào vector (thường là plasmid), đưa vào tế bào nhận.
Ứng dụng: sản xuất insulin, cây trồng kháng sâu, xác định huyết thống, chữa bệnh.
Luôn kèm vấn đề an toàn sinh học và đạo đức.` },
  'chon-loc': { ten: 'Chọn lọc tự nhiên và chọn lọc nhân tạo', cach: R`Xem ai là tác nhân: con người chọn theo nhu cầu của mình là chọn lọc nhân tạo; môi trường sàng lọc là chọn lọc tự nhiên.
Biến dị có sẵn trong quần thể, chọn lọc chỉ giữ lại hoặc đào thải, không tạo ra biến dị theo ý muốn.` },
  'co-che-tien-hoa': { ten: 'Cơ chế tiến hóa', cach: R`Quần thể là đơn vị tiến hóa. Đột biến tạo allele mới; chọn lọc tự nhiên, phiêu bạt di truyền, di – nhập gene làm thay đổi tần số allele.
Tần số allele A = $\frac{2 \times \text{số AA} + \text{số Aa}}{2 \times \text{tổng số cá thể}}$. Tổng tần số A và a bằng 1.` },
  'su-song-trai-dat': { ten: 'Sự sống trên Trái Đất', cach: R`Thứ tự: tiến hóa hóa học → tế bào sơ khai → sinh vật nhân sơ → nhân thực → đa bào → lên cạn → loài người.
Các đại địa chất: Thái cổ, Nguyên sinh, Cổ sinh, Trung sinh (khủng long), Tân sinh (thú, chim, con người).` },
};
