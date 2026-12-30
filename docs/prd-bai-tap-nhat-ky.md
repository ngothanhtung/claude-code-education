# PRD: Tài khoản học sinh và nhật ký làm bài (SimBook bản web)

- **Phiên bản:** 0.6 (nháp), 30/12/2026 | **Tác giả:** Ngo Thanh Tung
- **Nguồn:** yêu cầu trực tiếp và bốn quyết định ngày 30/12/2026 (N1); hành vi hiện có của SimBook (N2); quyết định chỉ ghi nhật ký đề ôn tập cuối học kì, 30/12/2026 (N3)
- **Thay đổi ở 0.6:** chốt CH-04; xác nhận GĐ-01, GĐ-06, GĐ-07
- **Thay đổi ở 0.5:** chốt CH-06
- **Thay đổi ở 0.4:** chốt CH-02, CH-05; xác nhận GĐ-02, GĐ-03, GĐ-04; tạm quyết CH-01
- **Thay đổi ở 0.3:** AC chuyển sang [tài liệu User Story](user-stories-nhat-ky.md); tách US-013 thành US-013 và US-015; thêm CH-04 đến CH-06
- **Thay đổi ở 0.2:** bỏ FR-008, US-008 và GĐ-05 (ghi nhật ký bài tập Tiếng Anh) theo N3; các mã này không dùng lại

## 1. Tổng quan

### 1.1 Mục đích

SimBook đã chấm được đề ôn tập cuối học kì, nhưng kết quả không gắn với học sinh nào và không xem lại được ở máy khác. Tính năng này cho học sinh đăng nhập, ghi mỗi lần làm đề ôn tập vào nhật ký của các em, và cho giáo viên xem nhật ký của học sinh trong lớp. Học sinh biết mình sai ở đâu; giáo viên biết em nào đã làm gì mà không phải thu bài.

### 1.2 Phạm vi

**Trong phạm vi (In-scope):**

- Học sinh tự đăng ký bằng tên đăng nhập và mật khẩu, hoặc đăng nhập bằng Google.
- Ghi nhật ký cho đề ôn tập cuối học kì của mọi môn đang có đề: Toán 5, Toán 9, Vật lý 9, Hóa học 9, Sinh học 9, Tiếng Anh 9; cả luyện tập và thi thử.
- Học sinh xem nhật ký của mình; giáo viên xem nhật ký của học sinh trong lớp mình.
- Khách (chưa đăng nhập) vẫn làm bài như hiện nay, không ghi nhật ký.

**Ngoài phạm vi (Out-of-scope):**

- Ghi nhật ký bài tập trong các bài học, gồm cả Unit, Review và Luyện tập thêm của Tiếng Anh 9. Các bài này vẫn làm như hiện nay.
- Phòng thí nghiệm ảo: giữ cách lưu ẩn danh hiện có.
- Phần tự luận của đề Toán 5: máy không chấm.
- Chuyển bài làm lúc là khách vào tài khoản.
- Làm dở ở máy này rồi làm tiếp ở máy khác.
- Giáo viên giao bài, đặt hạn nộp, dùng điểm làm điểm chính thức.

**Đề xuất bổ sung** (chưa thuộc phạm vi, cần quyết định):

- Đánh dấu lần trả lời sau khi đã xem đáp án: nếu không có, giáo viên không phân biệt được em tự làm và em chép.
- Học sinh tự đổi mật khẩu khi đang đăng nhập.
- Liên kết Google với tài khoản tên đăng nhập đã có, để không bị tách thành hai nhật ký.
- Đóng lớp cuối năm học, thay cho việc đưa từng em ra khỏi lớp.

### 1.3 Người dùng

- **Học sinh:** lớp 5 và lớp 9; làm bài, xem lại kết quả của mình.
- **Giáo viên:** tạo lớp, xem học sinh đã làm gì và kết quả ra sao.
- **Khách:** người chưa đăng nhập, gồm cả giáo viên chiếu bài trên lớp.
- **Người vận hành:** cấp quyền giáo viên và hỗ trợ tài khoản, làm ngoài giao diện SimBook.

## 2. Yêu cầu chức năng

### Nhóm A. Tài khoản

### FR-001: Đăng ký bằng tên đăng nhập (P0)

Học sinh tự tạo tài khoản, không cần email.

- **Tác nhân:** Khách | **Kích hoạt:** chọn "Đăng ký"
- **Luồng chính:**
  1. Khách nhập họ tên, tên đăng nhập, mật khẩu và nhập lại mật khẩu.
  2. Hệ thống kiểm tra thông tin.
  3. Hệ thống tạo tài khoản học sinh và đăng nhập luôn.
  4. Học sinh trở lại trang đang mở trước đó.
- **Kết quả:** có tài khoản mới với nhật ký trống.
- **Quy tắc nghiệp vụ:**
  - BR-001.1: Tên đăng nhập là duy nhất, không phân biệt chữ hoa và chữ thường.
  - BR-001.2: Mật khẩu phải đạt độ dài tối thiểu (CH-02) và hai lần nhập phải giống nhau.
  - BR-001.3: Tài khoản tự đăng ký luôn là học sinh. (GĐ-01)
  - BR-001.4: Chỉ thu thập họ tên, tên đăng nhập và mật khẩu; điều kiện đồng ý của phụ huynh theo CH-01.

### FR-002: Đăng nhập bằng tên đăng nhập (P0)

Người có tài khoản đăng nhập bằng tên đăng nhập và mật khẩu.

- **Tác nhân:** Học sinh, giáo viên | **Kích hoạt:** chọn "Đăng nhập"
- **Luồng chính:**
  1. Người dùng nhập tên đăng nhập và mật khẩu.
  2. Hệ thống xác nhận thông tin khớp.
  3. Người dùng trở lại trang đang mở trước đó; họ tên hiện trên trang.
- **Kết quả:** các lần làm bài sau đó được ghi vào nhật ký của tài khoản này.
- **Quy tắc nghiệp vụ:**
  - BR-002.1: Khi sai, thông báo không cho biết sai tên đăng nhập hay sai mật khẩu.
  - BR-002.2: Sai liên tiếp đến số lần giới hạn thì tài khoản tạm khóa đăng nhập bằng mật khẩu trong một thời gian (CH-02). Trong lúc khóa, mật khẩu đúng cũng bị từ chối. Tên đăng nhập không tồn tại xử lý theo CH-05.

### FR-003: Đăng nhập bằng Google (P0)

Người dùng đăng nhập bằng tài khoản Google, không cần tạo mật khẩu SimBook.

- **Tác nhân:** Khách | **Kích hoạt:** chọn "Đăng nhập bằng Google"
- **Luồng chính:**
  1. Khách chọn tài khoản và đồng ý ở trang của Google.
  2. Google xác nhận danh tính với SimBook.
  3. Lần đầu: hệ thống tạo tài khoản học sinh, lấy họ tên từ Google. Lần sau: mở đúng tài khoản đó.
  4. Người dùng trở lại trang đang mở trước đó.
- **Kết quả:** đã đăng nhập, như FR-002.
- **Quy tắc nghiệp vụ:**
  - BR-003.1: Một tài khoản Google ứng với đúng một tài khoản SimBook.
  - BR-003.2: Tài khoản tạo từ Google và tài khoản tên đăng nhập là hai tài khoản riêng, không gộp. `[GIẢ ĐỊNH: GĐ-02]`
  - BR-003.3: Chỉ lấy họ tên và email từ Google; điều kiện đồng ý của phụ huynh theo CH-01.

### FR-004: Đăng xuất (P0)

Người dùng kết thúc phiên để người khác dùng chung máy không làm bài dưới tên mình.

- **Tác nhân:** Học sinh, giáo viên | **Kích hoạt:** chọn "Đăng xuất"
- **Luồng chính:**
  1. Người dùng chọn "Đăng xuất".
  2. Hệ thống kết thúc phiên trên máy này; người dùng trở thành khách.
- **Kết quả:** bài đang làm và nhật ký của tài khoản không còn hiện trên máy.
- **Quy tắc nghiệp vụ:**
  - BR-004.1: Bài đang làm lưu trên máy được tách riêng cho từng tài khoản và cho khách. Đăng nhập lại trên máy đó thì thấy lại bài của mình.
  - BR-004.2: Phiên không hoạt động quá thời hạn (CH-02) thì tự kết thúc, kết quả như đăng xuất.

### FR-005: Giáo viên đặt lại mật khẩu cho học sinh (P1)

Giáo viên giúp học sinh trong lớp quên mật khẩu vào lại tài khoản.

- **Tác nhân:** Giáo viên | **Kích hoạt:** chọn "Đặt lại mật khẩu" ở một học sinh trong lớp
- **Luồng chính:**
  1. Giáo viên xác nhận đúng học sinh.
  2. Hệ thống tạo mật khẩu tạm và hiện một lần cho giáo viên.
  3. Học sinh đăng nhập bằng mật khẩu tạm và phải đặt mật khẩu mới trước khi dùng tiếp. Thời hạn của mật khẩu tạm theo CH-06.
- **Kết quả:** mật khẩu cũ hết hiệu lực, mọi phiên đang mở của học sinh kết thúc, tạm khóa (BR-002.2) được gỡ.
- **Quy tắc nghiệp vụ:**
  - BR-005.1: Chỉ áp dụng cho học sinh đang ở trong lớp của giáo viên và có mật khẩu SimBook; tài khoản Google không có chức năng này.
  - BR-005.2: Học sinh chưa vào lớp nào, và mọi học sinh trong Đợt 1, nhờ người vận hành đặt lại. `[GIẢ ĐỊNH: GĐ-03]`

### Nhóm B. Ghi và xem nhật ký

Mỗi **mục nhật ký** thuộc một trong hai loại: Luyện đề (FR-006), Thi thử (FR-007). "Đề" trong tài liệu này là đề ôn tập cuối học kì.

### FR-006: Ghi nhật ký luyện đề (P0)

Hệ thống ghi mỗi lần học sinh kiểm tra một câu ở chế độ luyện tập của đề ôn tập.

- **Tác nhân:** Học sinh | **Kích hoạt:** bấm "Kiểm tra"
- **Luồng chính:**
  1. Học sinh trả lời câu hỏi và bấm "Kiểm tra".
  2. Hệ thống chấm và hiện kết quả như hiện nay.
  3. Hệ thống ghi một mục: môn, đề, số câu, câu trả lời, kết quả (đúng, đúng một phần, sai), thời điểm.
- **Kết quả:** nhật ký có thêm một mục Luyện đề.
- **Quy tắc nghiệp vụ** (áp dụng cho cả FR-007):
  - BR-006.1: Chỉ ghi khi đã đăng nhập, với mọi vai trò. Bài khách đã làm không được ghi bù khi đăng nhập.
  - BR-006.2: Làm lại thì thêm mục mới, không ghi đè mục cũ.
  - BR-006.3: Không ai sửa hay xóa được từng mục nhật ký trên giao diện.
  - BR-006.4: Mục đã ghi giữ nguyên kết quả lúc chấm, kể cả khi đề được sửa sau đó.

### FR-007: Ghi nhật ký thi thử (P0)

Hệ thống ghi mỗi lượt thi thử đã nộp.

- **Tác nhân:** Học sinh | **Kích hoạt:** học sinh nộp bài, hoặc hết giờ
- **Luồng chính:**
  1. Học sinh bấm "Bắt đầu" và làm bài.
  2. Học sinh nộp bài, hoặc hết giờ thì hệ thống tự nộp.
  3. Hệ thống chấm và hiện kết quả như hiện nay.
  4. Hệ thống ghi một mục: môn, đề, lúc bắt đầu, lúc nộp, điểm trên điểm tối đa, câu trả lời và kết quả từng câu.
- **Kết quả:** nhật ký có thêm một mục Thi thử.
- **Quy tắc nghiệp vụ:**
  - BR-007.1: Điểm chỉ tính các câu máy chấm. Đề Toán 5 ghi trên tối đa 4 điểm, vì 6 điểm tự luận không được chấm.
  - BR-007.2: Câu bỏ trống được ghi là "chưa trả lời" và tính 0 điểm.
  - BR-007.3: Đóng trang giữa chừng thì đồng hồ vẫn chạy. Mở lại đề sau khi hết giờ thì bài tự nộp, lúc nộp là lúc hết giờ. Không mở lại thì không có mục nhật ký. `[GIẢ ĐỊNH: GĐ-04]`

### FR-009: Không mất nhật ký khi mất kết nối (P0)

Hệ thống giữ các mục chưa lưu được và tự lưu khi có kết nối lại.

- **Tác nhân:** Hệ thống | **Kích hoạt:** có mục nhật ký mới, hoặc có kết nối lại
- **Luồng chính:**
  1. Hệ thống giữ mục mới trên máy và lưu vào nhật ký của tài khoản.
  2. Trang đề hiện trạng thái "Đã lưu".
- **Luồng thay thế:** không kết nối được thì trang hiện "Chưa lưu", học sinh làm tiếp bình thường. Khi có kết nối, hệ thống lưu các mục còn giữ rồi hiện "Đã lưu".
- **Kết quả:** mỗi mục có trong nhật ký đúng một lần.
- **Quy tắc nghiệp vụ:**
  - BR-009.1: Mục chưa lưu chỉ được ghi vào tài khoản đã làm bài đó. Tài khoản đăng xuất hoặc hết phiên thì mục chờ đến lần đăng nhập sau của tài khoản đó trên cùng máy.
  - BR-009.2: Thời điểm của mục là lúc làm bài, không phải lúc lưu.
  - BR-009.3: Với khách, trang hiện "Chưa đăng nhập, kết quả không được ghi".

### FR-010: Học sinh xem nhật ký của mình (P0)

Học sinh xem lại những bài đã làm trên mọi máy.

- **Tác nhân:** Học sinh | **Kích hoạt:** mở trang "Nhật ký"
- **Luồng chính:**
  1. Hệ thống hiện các mục, mới nhất trước: loại, tên đề, thời điểm, kết quả hoặc điểm.
  2. Học sinh mở một mục.
  3. Hệ thống hiện câu trả lời và kết quả từng câu, kèm đường dẫn tới đề đó.
- **Kết quả:** học sinh biết câu nào đã sai và mở lại bài để làm.
- **Quy tắc nghiệp vụ:**
  - BR-010.1: Chỉ xem được nhật ký của chính tài khoản đang đăng nhập; giáo viên xem của học sinh theo FR-014.
  - BR-010.2: Đề đã sửa sau khi làm thì mục hiện "Đề đã thay đổi từ lần làm này".

### Nhóm C. Lớp và giáo viên

### FR-011: Giáo viên tạo lớp (P1)

Giáo viên tạo lớp và nhận mã lớp để đưa cho học sinh.

- **Tác nhân:** Giáo viên | **Kích hoạt:** chọn "Tạo lớp"
- **Luồng chính:**
  1. Giáo viên nhập tên lớp.
  2. Hệ thống tạo lớp và hiện mã lớp.
- **Kết quả:** lớp chưa có học sinh, sẵn sàng nhận học sinh bằng mã.
- **Quy tắc nghiệp vụ:**
  - BR-011.1: Chỉ tài khoản đã được cấp quyền giáo viên mới tạo được lớp. (GĐ-01)
  - BR-011.2: Mỗi mã lớp chỉ thuộc một lớp; mỗi lớp có một giáo viên. (GĐ-06)

### FR-012: Học sinh vào lớp bằng mã (P1)

Học sinh vào lớp để giáo viên xem được nhật ký của mình.

- **Tác nhân:** Học sinh | **Kích hoạt:** chọn "Vào lớp"
- **Luồng chính:**
  1. Học sinh nhập mã lớp.
  2. Hệ thống hiện tên lớp, tên giáo viên và cho biết giáo viên sẽ xem được nhật ký từ lúc vào lớp.
  3. Học sinh xác nhận và vào lớp.
- **Kết quả:** học sinh có trong danh sách lớp.
- **Quy tắc nghiệp vụ:**
  - BR-012.1: Một học sinh có thể ở nhiều lớp, nhưng chỉ có một chỗ trong mỗi lớp. (GĐ-06)

### FR-013: Đưa học sinh ra khỏi lớp (P1)

Học sinh tự rời lớp, hoặc giáo viên đưa học sinh ra, để kết thúc quyền xem nhật ký.

- **Tác nhân:** Học sinh, giáo viên | **Kích hoạt:** học sinh chọn "Rời lớp", hoặc giáo viên chọn "Đưa ra khỏi lớp"
- **Luồng chính:**
  1. Người thực hiện xác nhận.
  2. Hệ thống bỏ học sinh khỏi danh sách lớp.
- **Kết quả:** giáo viên không còn xem được nhật ký của em qua lớp này; nhật ký của em giữ nguyên.
- **Quy tắc nghiệp vụ:**
  - BR-013.1: Học sinh có thể vào lại bằng mã; quyền xem tính từ lần vào gần nhất.

### FR-014: Giáo viên xem nhật ký của lớp (P1)

Giáo viên biết học sinh nào đã làm bài nào và kết quả.

- **Tác nhân:** Giáo viên | **Kích hoạt:** mở một lớp của mình
- **Luồng chính:**
  1. Hệ thống hiện từng học sinh kèm số mục nhật ký và thời điểm làm gần nhất.
  2. Giáo viên mở một học sinh.
  3. Hệ thống hiện nhật ký của em như FR-010.
- **Kết quả:** giáo viên thấy câu trả lời và kết quả của từng em, không sửa được.
- **Quy tắc nghiệp vụ:**
  - BR-014.1: Chỉ xem được học sinh đang ở trong lớp của mình.
  - BR-014.2: Chỉ thấy và chỉ đếm các mục có thời điểm làm bài từ lúc học sinh vào lớp. (GĐ-07) Lượt thi thử tính theo lúc nộp (CH-04).

## 3. Yêu cầu phi chức năng

| Nhóm | Yêu cầu và ngưỡng | Nguồn |
| --- | --- | --- |
| Hiệu suất | Ghi nhật ký không làm chậm việc hiện kết quả chấm: kết quả hiện mà không chờ lưu | Suy ra từ FR-009 |
| Hiệu suất | Thời gian mở nhật ký và số người dùng cùng lúc | Cần xác nhận (CH-03) |
| Bảo mật | Không ai, kể cả người vận hành, đọc được mật khẩu đã đặt | Suy ra từ FR-001 |
| Bảo mật | Người không có quyền theo BR-010.1 và BR-014.1 không nhận được dữ liệu nhật ký, kể cả khi có đường dẫn | N1 |
| Khả dụng | Dịch vụ tài khoản ngừng thì mọi trang và bài tập vẫn dùng được | N2 |
| Khả dụng | Tỉ lệ hoạt động của dịch vụ tài khoản | Cần xác nhận (CH-03) |

## 4. Trải nghiệm người dùng

Học sinh mở đề → thấy "Chưa đăng nhập, kết quả không được ghi" → đăng nhập hoặc đăng ký → trở lại đúng đề → làm và bấm "Kiểm tra" → thấy đúng sai và "Đã lưu" → mở "Nhật ký" xem lại câu sai.

Trạng thái lưu và lời nhắc đăng nhập chỉ hiện ở trang đề, không hiện ở trang bài học.

## 5. Tích hợp

| Hệ thống | Dùng để | Dữ liệu trao đổi | Ràng buộc nghiệp vụ |
| --- | --- | --- | --- |
| Google | Xác nhận danh tính (FR-003) | Họ tên, email | Google hoặc trường có thể giới hạn tài khoản trẻ em; khi đó dùng tên đăng nhập |

## 6. Kế hoạch phát hành

| Đợt | Mục tiêu | FR | Thời gian |
| --- | --- | --- | --- |
| 1 | Học sinh đăng nhập, làm bài, xem nhật ký | FR-001 đến FR-004, FR-006, FR-007, FR-009, FR-010 | Đội ước lượng |
| 2 | Giáo viên theo dõi lớp | FR-005, FR-011 đến FR-014 | Đội ước lượng |

Điều kiện mở Đợt 1:

- Bản web công khai có dịch vụ lưu dữ liệu đi kèm; bản đang triển khai chưa có (N2).
- CH-01 đã được trả lời.

## 7. Rủi ro và giả định

### 7.1 Rủi ro

| Rủi ro | Mức độ | Cách xử lý |
| --- | --- | --- |
| Thu thập dữ liệu trẻ em khi chưa đủ điều kiện pháp lý | Cao | Chốt CH-01 trước Đợt 1; chỉ thu thập theo BR-001.4, BR-003.3 |
| Bản web công khai chưa có dịch vụ lưu dữ liệu | Cao | Đưa thành điều kiện mở Đợt 1 |
| Dùng chung máy nên ghi nhầm người | Cao | FR-004 và BR-009.1 cùng ở mức P0 |
| Học sinh xem đáp án rồi mới trả lời, kết quả không phản ánh năng lực | Trung bình | Không dùng làm điểm chính thức; cân nhắc đề xuất đánh dấu ở mục 1.2 |
| Học sinh quên mật khẩu, không có email | Trung bình | GĐ-03 trong Đợt 1, FR-005 trong Đợt 2 |

### 7.2 Giả định

- **GĐ-01 (đã xác nhận 30/12/2026):** Người vận hành cấp quyền giáo viên cho một tài khoản đã có, sau khi xác minh ngoài hệ thống. Nếu sai: cần thêm chức năng đăng ký và duyệt giáo viên.
- **GĐ-02 (đã xác nhận 30/12/2026):** Không gộp tài khoản Google với tài khoản tên đăng nhập. Nếu sai: thêm chức năng liên kết và quy tắc gộp nhật ký.
- **GĐ-03 (đã xác nhận 30/12/2026):** Người vận hành đặt lại mật khẩu khi giáo viên không làm được. Nếu sai: phải thu thập thêm email phụ huynh hoặc cách xác minh khác khi đăng ký.
- **GĐ-04 (đã xác nhận 30/12/2026):** Lượt thi thử chưa nộp không cần ghi. Nếu sai: phải ghi từ lúc bắt đầu và thêm trạng thái "bỏ dở".
- **GĐ-06 (đã xác nhận 30/12/2026):** Một lớp có một giáo viên, một học sinh có thể ở nhiều lớp. Nếu sai: đổi quy tắc quyền xem và quản lý lớp.
- **GĐ-07 (đã xác nhận 30/12/2026):** Giáo viên không xem phần nhật ký trước khi học sinh vào lớp. Nếu sai: đổi BR-014.2 và lời thông báo ở FR-012.

### 7.3 Câu hỏi mở

- **CH-01 (mở):** Học sinh lớp 5 và lớp 9 tự đăng ký có cần phụ huynh đồng ý không, dữ liệu giữ bao lâu, và yêu cầu xóa tài khoản xử lý thế nào? Cần bộ phận pháp lý trả lời. Ảnh hưởng: FR-001, FR-003. Tạm quyết 30/12/2026: làm chưa có bước đồng ý, chỉ chạy nội bộ với dữ liệu thử; chưa mở cho học sinh thật trước khi có trả lời.
- **CH-02 (đã chốt 30/12/2026):** mật khẩu tối thiểu 8 ký tự; sai liên tiếp 5 lần thì khóa 15 phút; phiên hết hạn sau 30 ngày không hoạt động.
- **CH-03:** Dự kiến bao nhiêu học sinh dùng cùng lúc, và ngưỡng thời gian mở nhật ký, tỉ lệ hoạt động là bao nhiêu? Ảnh hưởng: mục 3.
- **CH-04 (đã chốt 30/12/2026):** lượt thi thử bắt đầu trước và nộp sau khi vào lớp thì giáo viên có thấy, vì tính theo lúc nộp.
- **CH-05 (đã chốt 30/12/2026):** tên đăng nhập không tồn tại cũng bị báo tạm khóa như tên có thật, để người lạ không dò được tên nào có thật.
- **CH-06 (đã chốt 30/12/2026):** mật khẩu tạm hết hạn sau 24 giờ; quá hạn thì phải đặt lại lần nữa. Áp dụng cho cả người vận hành và giáo viên.

## 8. Ma trận truy xuất

| FR | Tên | Nguồn | Ưu tiên | User Story | Đợt |
| --- | --- | --- | --- | --- | --- |
| FR-001 | Đăng ký bằng tên đăng nhập | N1 | P0 | US-001 | 1 |
| FR-002 | Đăng nhập bằng tên đăng nhập | N1 | P0 | US-002 | 1 |
| FR-003 | Đăng nhập bằng Google | N1 | P0 | US-003 | 1 |
| FR-004 | Đăng xuất | Suy ra từ FR-002, FR-003 | P0 | US-004 | 1 |
| FR-005 | Giáo viên đặt lại mật khẩu | Suy ra từ FR-002 | P1 | US-005 | 2 |
| FR-006 | Ghi nhật ký luyện đề | N1, N3 | P0 | US-006 | 1 |
| FR-007 | Ghi nhật ký thi thử | N1, N3 | P0 | US-007 | 1 |
| FR-009 | Không mất nhật ký khi mất kết nối | Suy ra từ FR-006, FR-007, N2 | P0 | US-009 | 1 |
| FR-010 | Học sinh xem nhật ký | N1 | P0 | US-010 | 1 |
| FR-011 | Giáo viên tạo lớp | Suy ra từ FR-014 | P1 | US-011 | 2 |
| FR-012 | Học sinh vào lớp bằng mã | Suy ra từ FR-014 | P1 | US-012 | 2 |
| FR-013 | Đưa học sinh ra khỏi lớp | Suy ra từ FR-012 | P1 | US-013, US-015 | 2 |
| FR-014 | Giáo viên xem nhật ký của lớp | N1 | P1 | US-014 | 2 |

FR-014 là P1 vì cần Đợt 1 có dữ liệu trước; chức năng này vẫn thuộc phạm vi đã chốt.

## 9. User Stories

AC của mọi story, cả hai đợt, nằm ở [tài liệu User Story](user-stories-nhat-ky.md).

- **US-001 (FR-001), Tự tạo tài khoản:** As a học sinh không có email, I want to tự đăng ký bằng tên đăng nhập, so that kết quả làm đề được ghi dưới tên mình.
- **US-002 (FR-002), Đăng nhập bằng mật khẩu:** As a học sinh hoặc giáo viên đã có tài khoản, I want to đăng nhập bằng tên đăng nhập, so that dùng máy nào cũng vào đúng tài khoản của mình.
- **US-003 (FR-003), Đăng nhập bằng Google:** As a học sinh hoặc giáo viên có tài khoản Google, I want to đăng nhập bằng Google, so that không phải nhớ thêm mật khẩu.
- **US-004 (FR-004), Đăng xuất trên máy dùng chung:** As a học sinh dùng chung máy, I want to đăng xuất, so that bạn dùng sau không thấy hoặc làm tiếp bài của mình.
- **US-005 (FR-005), Đặt lại mật khẩu cho học sinh:** As a giáo viên, I want to đặt lại mật khẩu cho học sinh trong lớp, so that em quên mật khẩu vẫn giữ được tài khoản và nhật ký cũ.
- **US-006 (FR-006), Ghi từng câu luyện tập:** As a học sinh đang luyện một đề, I want to mỗi câu mình kiểm tra được ghi lại, so that sau này biết mình hay sai câu nào.
- **US-007 (FR-007), Ghi lượt thi thử:** As a học sinh đang ôn thi, I want to mỗi lượt thi thử được ghi điểm, so that so sánh được các lần thi.
- **US-009 (FR-009), Làm đề khi mạng chập chờn:** As a học sinh có mạng không ổn định, I want to bài đã làm tự được lưu khi có mạng lại, so that không phải làm lại.
- **US-010 (FR-010), Xem lại nhật ký:** As a học sinh, I want to xem lại những đề đã làm, so that biết câu nào cần ôn.
- **US-011 (FR-011), Tạo lớp:** As a giáo viên, I want to tạo lớp và nhận mã lớp, so that học sinh tự vào mà tôi không phải nhập danh sách.
- **US-012 (FR-012), Vào lớp bằng mã:** As a học sinh, I want to vào lớp bằng mã giáo viên đưa, so that giáo viên theo dõi được bài mình làm.
- **US-013 (FR-013), Tự rời lớp:** As a học sinh, I want to rời lớp mình không còn học, so that giáo viên của lớp đó không xem nhật ký của mình nữa.
- **US-014 (FR-014), Theo dõi lớp:** As a giáo viên, I want to xem từng học sinh đã làm đề nào và kết quả, so that biết em nào cần giúp.
- **US-015 (FR-013), Đưa học sinh ra khỏi lớp:** As a giáo viên, I want to đưa học sinh không thuộc lớp ra khỏi danh sách, so that danh sách và kết quả chỉ gồm học sinh tôi dạy.

## 10. Phụ lục

- **Thuật ngữ:**
  - **Nhật ký** là toàn bộ mục nhật ký của một tài khoản.
  - **Mục nhật ký** là bản ghi của một lần chấm (luyện đề) hoặc một lượt thi thử đã nộp.
  - **Khách** là người chưa đăng nhập, khác với học sinh.
- **Chuyển sang SRS:** người yêu cầu đã chốt nhật ký được ghi vào cơ sở dữ liệu qua API. SRS cần quy định thêm quan hệ giữa tài khoản và mã người học ẩn danh của phòng thí nghiệm ảo.
- **Tài liệu tham khảo:** [User Story và AC](user-stories-nhat-ky.md), [Kiến trúc SimBook](architecture.md), [hướng dẫn dự án](../CLAUDE.md)
