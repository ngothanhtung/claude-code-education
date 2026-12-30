# User Story và Acceptance Criteria: Tài khoản học sinh và nhật ký làm bài

- **Phiên bản:** 0.5, 30/12/2026 | **Trạng thái:** Draft, chưa phê duyệt
- **Nguồn:** [PRD 0.6](prd-bai-tap-nhat-ky.md). Mọi mã FR, BR, GĐ và CH lấy từ PRD.
- **Quan hệ với PRD:** quy tắc nghiệp vụ, giả định và câu hỏi mở nằm ở PRD; AC nằm ở tài liệu này.

"Đề" là đề ôn tập cuối học kì. Tên người, tên lớp, số câu, số mục, điểm và giờ trong AC là dữ liệu minh họa. "4/4 điểm" và "8 câu trắc nghiệm" của đề Toán 5 là số thật.

## 1. Truy vết

| FR | US | Đợt | Bao phủ | Chờ trả lời |
| --- | --- | --- | --- | --- |
| FR-001 | US-001 | 1 | Một phần | CH-01 |
| FR-002 | US-002 | 1 | Đủ | |
| FR-003 | US-003 | 1 | Một phần | CH-01 |
| FR-004 | US-004 | 1 | Đủ | |
| FR-005 | US-005 | 2 | Đủ | |
| FR-006 | US-006 | 1 | Đủ | |
| FR-007 | US-007 | 1 | Đủ | |
| FR-009 | US-009 | 1 | Đủ | |
| FR-010 | US-010 | 1 | Đủ | |
| FR-011 | US-011 | 2 | Đủ | |
| FR-012 | US-012 | 2 | Đủ | |
| FR-013 | US-013, US-015 | 2 | Đủ | |
| FR-014 | US-014 | 2 | Đủ | |

- **Tách story:** US-013 ở PRD 0.2 → US-013 (học sinh tự rời) và US-015 (giáo viên đưa ra), vì hai vai trò có mục đích và quyền khác nhau.
- **Không có AC trong giao diện:** BR-005.2 (người vận hành đặt lại mật khẩu) và việc cấp quyền giáo viên (GĐ-01) làm ngoài SimBook.
- **FR-008, US-008:** đã bỏ ở PRD 0.2.

## 2. Câu hỏi mở và INVEST

Nội dung câu hỏi ở mục 7.3 của PRD. Số liệu bảo mật trong AC theo CH-02 (đã chốt). Cả hai đợt chờ CH-01 mới mở cho học sinh thật. CH-03 (tải và hiệu suất) không ảnh hưởng tới AC nào.

**INVEST chung:** Estimable và Small của mọi story cần đội phát triển xác nhận. Dòng INVEST ở từng story chỉ nêu điểm riêng.

## 3. Đợt 1: đăng nhập, ghi và xem nhật ký

### US-001: Tự tạo tài khoản

**As a** học sinh không có email, **I want to** tự đăng ký bằng tên đăng nhập, **so that** kết quả làm đề được ghi dưới tên mình.

**Nguồn:** FR-001 | **Ưu tiên:** P0 | **Trạng thái:** Draft

#### AC-01: Đăng ký thành công

- **Given** khách đang mở một đề
- **And** tên "minhanh5a" chưa ai dùng
- **When** khách gửi đăng ký với họ tên, tên "minhanh5a" và mật khẩu đạt quy tắc
- **Then** tài khoản được tạo và đăng nhập luôn
- **And** đề đang mở hiện lại
- **And** nhật ký của tài khoản trống

#### AC-02: Tên đã có người dùng (BR-001.1)

- **Given** đã có tài khoản "minhanh5a"
- **When** khách đăng ký tên "MinhAnh5A"
- **Then** hệ thống báo tên đã được dùng và không tạo tài khoản
- **And** họ tên đã nhập được giữ lại

#### AC-03: Mật khẩu quá ngắn (BR-001.2, CH-02)

- **Given** hai lần nhập mật khẩu giống nhau
- **And** mật khẩu ngắn hơn độ dài tối thiểu đúng một ký tự
- **When** khách gửi đăng ký
- **Then** hệ thống nêu độ dài tối thiểu và không tạo tài khoản

#### AC-04: Hai lần nhập mật khẩu khác nhau (BR-001.2)

- **Given** các thông tin khác đều đạt quy tắc
- **When** khách gửi đăng ký với hai mật khẩu khác nhau
- **Then** hệ thống báo hai lần nhập không giống nhau và không tạo tài khoản

#### AC-05: Mật khẩu dài đúng mức tối thiểu (BR-001.2, CH-02)

- **Given** các thông tin khác đều đạt quy tắc
- **When** khách gửi đăng ký với mật khẩu dài đúng mức tối thiểu
- **Then** tài khoản được tạo

#### AC-06: Tài khoản mới luôn là học sinh (BR-001.3, GĐ-01)

- **Given** một người vừa tự đăng ký xong
- **When** người đó mở SimBook
- **Then** người đó không tạo được lớp

#### AC-07: Mất kết nối khi đăng ký

- **Given** khách đã nhập đủ thông tin
- **And** máy mất kết nối
- **When** khách gửi đăng ký
- **Then** hệ thống báo chưa đăng ký được và cho thử lại
- **And** khách vẫn làm đề được mà không cần tài khoản

#### AC-08: Chỉ thu thập thông tin cần thiết (BR-001.4)

- **Given** khách chưa có tài khoản
- **When** khách mở phần đăng ký
- **Then** khách chỉ được hỏi họ tên, tên đăng nhập và mật khẩu
- **And** không bị hỏi email, ngày sinh hay số điện thoại

**INVEST:** Estimable cần xác nhận: CH-01 có thể thêm bước đồng ý của phụ huynh.

**Câu hỏi mở:** CH-01.

### US-002: Đăng nhập bằng mật khẩu

**As a** học sinh hoặc giáo viên đã có tài khoản, **I want to** đăng nhập bằng tên đăng nhập, **so that** dùng máy nào cũng vào đúng tài khoản của mình.

**Nguồn:** FR-002 | **Ưu tiên:** P0 | **Trạng thái:** Draft

#### AC-01: Đăng nhập thành công

- **Given** tài khoản không bị tạm khóa
- **And** khách đang mở một đề
- **When** khách nhập đúng tên đăng nhập và mật khẩu
- **Then** họ tên hiện trên trang và đề đang mở hiện lại

#### AC-02: Sai thông tin (BR-002.1)

- **Given** khách ở màn hình đăng nhập
- **When** khách nhập tên không tồn tại, hoặc tên đúng nhưng sai mật khẩu
- **Then** hai trường hợp hiện cùng một thông báo
- **And** khách vẫn chưa đăng nhập

#### AC-03: Đang tạm khóa (BR-002.2, CH-02)

- **Given** tài khoản vừa bị nhập sai liên tiếp đủ số lần giới hạn
- **When** người dùng nhập đúng mật khẩu trong thời gian khóa
- **Then** hệ thống từ chối và cho biết khi nào thử lại được

#### AC-04: Hết thời gian khóa (BR-002.2, CH-02)

- **Given** thời gian khóa đã hết
- **When** người dùng nhập đúng mật khẩu
- **Then** đăng nhập thành công

#### AC-05: Tên viết hoa, viết thường (BR-001.1)

- **Given** tài khoản có tên "minhanh5a"
- **When** người dùng đăng nhập bằng "MinhAnh5A" và đúng mật khẩu
- **Then** đăng nhập vào đúng tài khoản "minhanh5a"

#### AC-06: Đếm lại sau khi đăng nhập đúng (BR-002.2, CH-02)

- **Given** người dùng đã nhập sai ít hơn giới hạn đúng một lần, rồi đăng nhập đúng
- **When** người dùng đăng xuất và nhập sai một lần
- **Then** tài khoản không bị khóa, vì các lần sai không còn liên tiếp

#### AC-07: Mất kết nối khi đăng nhập

- **Given** máy mất kết nối
- **When** khách gửi đăng nhập
- **Then** hệ thống báo chưa kết nối được, không báo sai mật khẩu
- **And** khách vẫn làm đề được

**INVEST:** Không có điểm riêng.

### US-003: Đăng nhập bằng Google

**As a** học sinh hoặc giáo viên có tài khoản Google, **I want to** đăng nhập bằng Google, **so that** không phải nhớ thêm mật khẩu.

**Nguồn:** FR-003 | **Ưu tiên:** P0 | **Trạng thái:** Draft

#### AC-01: Lần đầu

- **Given** tài khoản Google chưa từng dùng ở SimBook
- **And** khách đang mở một đề
- **When** khách đồng ý ở trang Google
- **Then** tài khoản học sinh được tạo với họ tên từ Google và nhật ký trống
- **And** đề đang mở hiện lại

#### AC-02: Lần sau, ở máy khác (BR-003.1)

- **Given** tài khoản Google đã dùng ở SimBook và có 5 mục nhật ký
- **When** người dùng đăng nhập bằng Google ở máy khác
- **Then** người dùng thấy đủ 5 mục
- **And** không có tài khoản mới nào được tạo

#### AC-03: Hủy ở trang Google

- **Given** khách đang ở trang Google
- **When** khách hủy
- **Then** khách trở lại SimBook, chưa đăng nhập, và vẫn làm đề được
- **And** không có tài khoản nào được tạo

#### AC-04: Google không xác nhận được

- **Given** khách đã chọn tài khoản Google
- **When** Google từ chối hoặc không phản hồi
- **Then** SimBook báo chưa đăng nhập được bằng Google và cho chọn cách đăng nhập khác
- **And** không có tài khoản nào được tạo

#### AC-05: Đã có tài khoản tên đăng nhập (BR-003.2, GĐ-02)

- **Given** một học sinh có tài khoản "minhanh5a" với 5 mục nhật ký
- **When** em đó đăng nhập lần đầu bằng Google
- **Then** em vào một tài khoản riêng có nhật ký trống
- **And** tài khoản "minhanh5a" vẫn còn đủ 5 mục

#### AC-06: Chỉ lấy thông tin cần thiết (BR-003.3)

- **Given** khách chọn đăng nhập bằng Google
- **When** trang Google hiện thông tin sẽ chia sẻ với SimBook
- **Then** danh sách đó chỉ có họ tên và email

**INVEST:** Estimable cần xác nhận: CH-01 có thể thêm bước đồng ý của phụ huynh.

**Câu hỏi mở:** CH-01.

### US-004: Đăng xuất trên máy dùng chung

**As a** học sinh dùng chung máy, **I want to** đăng xuất, **so that** bạn dùng sau không thấy hoặc làm tiếp bài của mình.

**Nguồn:** FR-004 | **Ưu tiên:** P0 | **Trạng thái:** Draft

#### AC-01: Đăng xuất thành công

- **Given** học sinh A đã trả lời 3 câu của một đề
- **When** A đăng xuất
- **Then** người dùng là khách và đề đó không có câu trả lời của A
- **And** nhật ký của A không còn mở được trên máy

#### AC-02: Tách bài theo tài khoản (BR-004.1)

- **Given** A đã trả lời 3 câu rồi đăng xuất
- **And** sau đó B đã đăng nhập, không thấy 3 câu của A, rồi đăng xuất
- **When** A đăng nhập lại trên máy đó
- **Then** A thấy lại 3 câu đã trả lời

#### AC-03: Đăng xuất khi mất kết nối

- **Given** A đang đăng nhập
- **And** máy mất kết nối
- **When** A đăng xuất
- **Then** bài và nhật ký của A không còn hiện
- **And** khi có kết nối lại, máy vẫn ở trạng thái chưa đăng nhập

#### AC-04: Hết phiên (BR-004.2, CH-02)

- **Given** A không hoạt động quá thời hạn phiên
- **When** trang được mở lại
- **Then** người dùng là khách và không thấy bài của A

#### AC-05: Đăng xuất khi đang thi thử (BR-004.1, BR-007.3)

- **Given** A đang thi thử và đã đăng xuất
- **When** A đăng nhập lại trên máy đó và mở đề khi còn giờ
- **Then** A làm tiếp với thời gian còn lại, tính cả lúc đã đăng xuất

**INVEST:** Không có điểm riêng.

### US-006: Ghi từng câu luyện tập

**As a** học sinh đang luyện một đề, **I want to** mỗi câu mình kiểm tra được ghi lại, **so that** sau này biết mình hay sai câu nào.

**Nguồn:** FR-006 | **Ưu tiên:** P0 | **Trạng thái:** Draft

#### AC-01: Ghi một câu

- **Given** học sinh đã đăng nhập và có kết nối
- **And** đang luyện một đề Toán 9
- **When** học sinh trả lời câu 4 và bấm "Kiểm tra"
- **Then** nhật ký có thêm một mục Luyện đề ghi đúng môn, đề, câu 4, câu trả lời, kết quả và thời điểm

#### AC-02: Làm lại (BR-006.2)

- **Given** câu 4 đã có một mục "sai"
- **When** học sinh làm lại câu 4 và đúng
- **Then** nhật ký có cả hai mục: "sai" và "đúng"

#### AC-03: Bài làm khi là khách (BR-006.1)

- **Given** một học sinh chưa đăng nhập đã kiểm tra 3 câu, rồi đăng nhập
- **When** học sinh kiểm tra câu thứ tư
- **Then** nhật ký chỉ có câu thứ tư

#### AC-04: Đề được sửa sau khi làm (BR-006.4)

- **Given** nhật ký có mục "đúng" của câu 4
- **When** đáp án câu 4 được sửa
- **Then** mục đó vẫn là "đúng"

#### AC-05: Bài ngoài phạm vi ghi

- **Given** học sinh đã đăng nhập
- **When** học sinh làm bài tập trong một Unit Tiếng Anh
- **Then** bài được chấm như hiện nay
- **And** nhật ký không có mục mới

#### AC-06: Không lưu được

- **Given** học sinh đã đăng nhập
- **And** máy mất kết nối
- **When** học sinh bấm "Kiểm tra"
- **Then** kết quả chấm vẫn hiện và trang hiện "Chưa lưu"
- **And** mục được giữ để lưu theo US-009

#### AC-07: Đúng một phần

- **Given** câu hỏi đúng hay sai có 4 ý
- **When** học sinh trả lời đúng 3 ý và bấm "Kiểm tra"
- **Then** mục nhật ký ghi "đúng một phần" và câu trả lời của cả 4 ý

**INVEST:** Independent cần lưu ý: cần US-002 hoặc US-003 xong trước.

### US-007: Ghi lượt thi thử

**As a** học sinh đang ôn thi, **I want to** mỗi lượt thi thử được ghi điểm, **so that** so sánh được các lần thi.

**Nguồn:** FR-007 | **Ưu tiên:** P0 | **Trạng thái:** Draft

#### AC-01: Nộp bài

- **Given** học sinh đã đăng nhập và đang thi thử một đề lớp 9
- **When** học sinh nộp bài và được 7,5 trên 10 điểm
- **Then** nhật ký có thêm một mục Thi thử ghi môn, đề, điểm 7,5/10, lúc bắt đầu, lúc nộp, câu trả lời và kết quả từng câu

#### AC-02: Hết giờ, còn câu bỏ trống (BR-007.2)

- **Given** học sinh đang thi, còn 2 câu chưa trả lời
- **When** hết giờ
- **Then** bài tự nộp
- **And** mục nhật ký ghi 2 câu đó "chưa trả lời" và 0 điểm

#### AC-03: Đề Toán 5 (BR-007.1)

- **Given** học sinh đã trả lời đúng cả 8 câu trắc nghiệm của một đề Toán 5
- **When** học sinh nộp bài
- **Then** mục ghi 4/4 điểm và cho biết phần tự luận không được chấm

#### AC-04: Mở lại sau khi hết giờ (BR-007.3, GĐ-04)

- **Given** học sinh đã đóng trang khi đang thi và hết giờ
- **And** nhật ký chưa có mục nào của lượt này
- **When** học sinh mở lại đề bằng cùng tài khoản trên máy đó
- **Then** bài tự nộp và nhật ký có một mục với lúc nộp là lúc hết giờ

#### AC-05: Mất kết nối khi nộp

- **Given** học sinh đang thi
- **And** máy mất kết nối
- **When** học sinh nộp bài
- **Then** điểm vẫn hiện và trang hiện "Chưa lưu"
- **And** mục được giữ để lưu theo US-009

#### AC-06: Mở lại khi còn giờ (BR-007.3)

- **Given** học sinh đã đóng trang khi còn 30 phút
- **When** học sinh mở lại đề sau 10 phút trên cùng máy
- **Then** học sinh làm tiếp với 20 phút còn lại
- **And** nhật ký chưa có mục nào của lượt này

#### AC-07: Thi lại (BR-006.2)

- **Given** nhật ký đã có một mục Thi thử của đề này
- **When** học sinh thi lại và nộp bài
- **Then** nhật ký có hai mục riêng, mỗi mục giữ điểm của lượt đó

#### AC-08: Bắt đầu thi khi là khách (BR-006.1, BR-004.1)

- **Given** một học sinh bắt đầu thi thử khi chưa đăng nhập
- **When** học sinh đăng nhập giữa chừng
- **Then** lượt thi đó không chuyển vào tài khoản và không được ghi vào nhật ký

**INVEST:** Independent cần lưu ý: cần US-002 hoặc US-003 xong trước.

### US-009: Làm đề khi mạng chập chờn

**As a** học sinh có mạng không ổn định, **I want to** bài đã làm tự được lưu khi có mạng lại, **so that** không phải làm lại.

**Nguồn:** FR-009 | **Ưu tiên:** P0 | **Trạng thái:** Draft

#### AC-01: Lưu khi có kết nối

- **Given** học sinh đã đăng nhập và có kết nối
- **When** một câu được chấm
- **Then** trang hiện "Đã lưu"
- **And** mục có trong nhật ký khi mở ở máy khác

#### AC-02: Có kết nối lại (BR-009.2)

- **Given** học sinh đã làm 3 câu từ 8:00 đến 8:05 khi mất kết nối
- **When** có kết nối lại lúc 8:30
- **Then** trang chuyển từ "Chưa lưu" sang "Đã lưu"
- **And** nhật ký có đúng 3 mục, thời điểm từ 8:00 đến 8:05

#### AC-03: Người khác đăng nhập (BR-009.1)

- **Given** A còn 3 mục chưa lưu và đã đăng xuất
- **When** B đăng nhập trên máy đó khi có kết nối
- **Then** nhật ký của B không có 3 mục này

#### AC-04: Trình duyệt không cho giữ dữ liệu

- **Given** học sinh đã đăng nhập, đang mất kết nối
- **And** trình duyệt không cho giữ dữ liệu trên máy
- **When** một câu được chấm
- **Then** kết quả chấm vẫn hiện
- **And** trang báo kết quả này có thể mất khi đóng trang

#### AC-05: Chủ bài đăng nhập lại (BR-009.1)

- **Given** A còn 3 mục chưa lưu trên máy và đã đăng xuất
- **When** A đăng nhập lại trên máy đó khi có kết nối
- **Then** nhật ký của A có thêm đúng 3 mục

#### AC-06: Mất kết nối ngay khi đang lưu

- **Given** một mục đã được lưu nhưng máy mất kết nối trước khi hiện "Đã lưu"
- **When** có kết nối lại và hệ thống lưu lần nữa
- **Then** nhật ký chỉ có một mục đó

#### AC-07: Khách làm đề (BR-009.3)

- **Given** người dùng chưa đăng nhập
- **When** người dùng mở một đề
- **Then** trang hiện "Chưa đăng nhập, kết quả không được ghi"
- **And** người dùng vẫn làm đề được

**INVEST:** Independent cần lưu ý: cần US-006 hoặc US-007 để có mục nhật ký.

### US-010: Xem lại nhật ký

**As a** học sinh, **I want to** xem lại những đề đã làm, **so that** biết câu nào cần ôn.

**Nguồn:** FR-010 | **Ưu tiên:** P0 | **Trạng thái:** Draft

#### AC-01: Xem danh sách

- **Given** học sinh có cả mục Luyện đề và Thi thử, làm trên hai máy
- **When** học sinh mở "Nhật ký"
- **Then** các mục của cả hai máy hiện mới nhất trước
- **And** mỗi mục có loại, tên đề, thời điểm và kết quả hoặc điểm

#### AC-02: Chưa có mục nào

- **Given** tài khoản mới, nhật ký trống
- **When** học sinh mở "Nhật ký"
- **Then** trang cho biết chưa có bài nào và dẫn tới danh sách đề ôn tập

#### AC-03: Đề đã được sửa (BR-010.2, BR-006.4)

- **Given** đề đã được sửa sau khi học sinh làm
- **When** học sinh mở mục của đề đó
- **Then** kết quả cũ giữ nguyên
- **And** mục hiện "Đề đã thay đổi từ lần làm này"

#### AC-04: Không có quyền (BR-010.1)

- **Given** B có đường dẫn tới một mục trong nhật ký của A
- **And** B không phải giáo viên của A
- **When** B mở đường dẫn
- **Then** hệ thống từ chối và không hiện nội dung nào của A

#### AC-05: Không tải được

- **Given** học sinh có mục trong nhật ký
- **And** dịch vụ tài khoản đang ngừng
- **When** học sinh mở "Nhật ký"
- **Then** trang báo chưa tải được và cho thử lại, không báo là nhật ký trống

#### AC-06: Xem chi tiết một mục

- **Given** nhật ký có một mục Thi thử
- **When** học sinh mở mục đó
- **Then** học sinh thấy câu trả lời và kết quả từng câu, kèm đường dẫn tới đề

#### AC-07: Không sửa, không xóa (BR-006.3)

- **Given** học sinh đang xem một mục
- **When** học sinh tìm cách sửa hoặc xóa mục đó trên trang
- **Then** trang không có chức năng sửa hay xóa

#### AC-08: Khách mở nhật ký (BR-010.1)

- **Given** người dùng chưa đăng nhập
- **When** người dùng mở trang "Nhật ký" hoặc đường dẫn tới một mục
- **Then** trang yêu cầu đăng nhập và không hiện mục nào

**INVEST:** Independent cần lưu ý: cần US-006 hoặc US-007 để có dữ liệu.

## 4. Đợt 2: lớp và giáo viên

### US-005: Đặt lại mật khẩu cho học sinh

**As a** giáo viên, **I want to** đặt lại mật khẩu cho học sinh trong lớp, **so that** em quên mật khẩu vẫn giữ được tài khoản và nhật ký cũ.

**Nguồn:** FR-005 | **Ưu tiên:** P1 | **Trạng thái:** Draft

#### AC-01: Đặt lại thành công

- **Given** học sinh A ở trong lớp của giáo viên và có mật khẩu SimBook
- **And** A đang bị tạm khóa
- **When** giáo viên xác nhận đặt lại mật khẩu của A
- **Then** mật khẩu tạm hiện một lần cho giáo viên
- **And** mật khẩu cũ hết hiệu lực, các phiên đang mở của A kết thúc và tạm khóa được gỡ
- **And** nhật ký của A giữ nguyên

#### AC-02: Phải đặt mật khẩu mới

- **Given** A có mật khẩu tạm
- **When** A đăng nhập bằng mật khẩu tạm
- **Then** A phải đặt mật khẩu mới đạt BR-001.2 trước khi dùng tiếp

#### AC-03: Học sinh ngoài lớp (BR-005.1)

- **Given** học sinh C không ở trong lớp nào của giáo viên
- **When** giáo viên yêu cầu đặt lại mật khẩu của C
- **Then** hệ thống từ chối
- **And** mật khẩu của C giữ nguyên

#### AC-04: Tài khoản Google (BR-005.1)

- **Given** học sinh D trong lớp chỉ đăng nhập bằng Google
- **When** giáo viên mở thông tin của D trong lớp
- **Then** không có chức năng đặt lại mật khẩu

#### AC-05: Không xác nhận

- **Given** giáo viên đã chọn "Đặt lại mật khẩu" của A
- **When** giáo viên hủy ở bước xác nhận
- **Then** mật khẩu và các phiên của A giữ nguyên

#### AC-06: Mật khẩu tạm hết hạn (CH-06)

- **Given** A chưa dùng mật khẩu tạm và đã quá 24 giờ từ lúc đặt lại
- **When** A đăng nhập bằng mật khẩu tạm
- **Then** hệ thống từ chối, báo mật khẩu tạm đã hết hạn và cần đặt lại lần nữa

**INVEST:** Independent cần lưu ý: cần US-012 để có học sinh trong lớp.

### US-011: Tạo lớp

**As a** giáo viên, **I want to** tạo lớp và nhận mã lớp, **so that** học sinh tự vào mà tôi không phải nhập danh sách.

**Nguồn:** FR-011 | **Ưu tiên:** P1 | **Trạng thái:** Draft

#### AC-01: Tạo lớp thành công

- **Given** tài khoản đã được cấp quyền giáo viên
- **When** giáo viên tạo lớp "9A"
- **Then** lớp "9A" có mã lớp và chưa có học sinh

#### AC-02: Mã không trùng (BR-011.2, GĐ-06)

- **Given** lớp "9A" đã có mã
- **When** giáo viên tạo thêm lớp "9B"
- **Then** lớp "9B" có mã khác mã của "9A"

#### AC-03: Không có quyền giáo viên (BR-011.1, GĐ-01)

- **Given** tài khoản chỉ là học sinh
- **When** người dùng yêu cầu tạo lớp
- **Then** hệ thống từ chối và không tạo lớp

#### AC-04: Thiếu tên lớp

- **Given** giáo viên đang tạo lớp
- **When** giáo viên gửi khi chưa nhập tên lớp
- **Then** hệ thống yêu cầu nhập tên lớp và không tạo lớp

### US-012: Vào lớp bằng mã

**As a** học sinh, **I want to** vào lớp bằng mã giáo viên đưa, **so that** giáo viên theo dõi được bài mình làm.

**Nguồn:** FR-012 | **Ưu tiên:** P1 | **Trạng thái:** Draft

#### AC-01: Vào lớp thành công

- **Given** học sinh đã đăng nhập và nhập đúng mã lớp "9A"
- **And** trang đã hiện tên lớp, tên giáo viên và thông báo giáo viên sẽ xem được nhật ký từ lúc vào lớp
- **When** học sinh xác nhận
- **Then** học sinh có trong danh sách lớp "9A"

#### AC-02: Đã ở trong lớp (BR-012.1)

- **Given** học sinh đã ở lớp "9A"
- **When** học sinh nhập lại mã của "9A"
- **Then** hệ thống báo đã ở trong lớp
- **And** danh sách lớp vẫn chỉ có một chỗ của em và ngày vào lớp không đổi

#### AC-03: Mã sai

- **Given** không có lớp nào dùng mã này
- **When** học sinh nhập mã
- **Then** hệ thống báo mã không đúng
- **And** học sinh không vào lớp nào

#### AC-04: Không xác nhận

- **Given** trang đang hiện tên lớp và thông báo về quyền xem
- **When** học sinh hủy
- **Then** học sinh không vào lớp và giáo viên không thấy nhật ký của em

#### AC-05: Vào lớp thứ hai (BR-012.1, GĐ-06)

- **Given** học sinh đang ở lớp "9A"
- **When** học sinh vào thêm lớp "9B" của giáo viên khác
- **Then** học sinh có trong cả hai lớp

**INVEST:** Independent cần lưu ý: cần US-011 để có mã lớp.

### US-013: Tự rời lớp

**As a** học sinh, **I want to** rời lớp mình không còn học, **so that** giáo viên của lớp đó không xem nhật ký của mình nữa.

**Nguồn:** FR-013 | **Ưu tiên:** P1 | **Trạng thái:** Draft

#### AC-01: Rời lớp thành công

- **Given** học sinh ở lớp "9A" và có 5 mục nhật ký
- **When** học sinh xác nhận rời lớp
- **Then** học sinh không còn trong danh sách "9A"
- **And** giáo viên không xem được nhật ký của em qua lớp này
- **And** học sinh vẫn thấy đủ 5 mục của mình

#### AC-02: Vào lại (BR-013.1, GĐ-07)

- **Given** học sinh đã rời lớp "9A" rồi làm 2 câu
- **When** học sinh vào lại "9A" bằng mã
- **Then** giáo viên chỉ xem được các mục làm từ lần vào lại, không thấy 2 câu kia và các mục cũ

#### AC-03: Không rời được vì mất kết nối

- **Given** học sinh ở lớp "9A"
- **And** máy mất kết nối
- **When** học sinh xác nhận rời lớp
- **Then** hệ thống báo chưa rời được lớp và cho thử lại
- **And** học sinh vẫn ở trong lớp

#### AC-04: Không xác nhận

- **Given** học sinh đã chọn "Rời lớp"
- **When** học sinh hủy ở bước xác nhận
- **Then** học sinh vẫn ở trong lớp

**INVEST:** Independent cần lưu ý: cần US-012.

### US-015: Đưa học sinh ra khỏi lớp

**As a** giáo viên, **I want to** đưa học sinh không thuộc lớp ra khỏi danh sách, **so that** danh sách và kết quả chỉ gồm học sinh tôi dạy.

**Nguồn:** FR-013 | **Ưu tiên:** P1 | **Trạng thái:** Draft

#### AC-01: Đưa ra thành công

- **Given** học sinh A ở lớp "9A" của giáo viên và có 5 mục nhật ký
- **When** giáo viên xác nhận đưa A ra khỏi lớp
- **Then** A không còn trong danh sách và giáo viên không xem được nhật ký của A qua lớp này
- **And** A vẫn thấy đủ 5 mục của mình

#### AC-02: Học sinh ở hai lớp của cùng giáo viên (GĐ-06)

- **Given** A ở cả "9A" và "9B" của giáo viên
- **When** giáo viên đưa A ra khỏi "9A"
- **Then** A vẫn ở "9B" và giáo viên vẫn xem được nhật ký của A qua "9B"

#### AC-03: Lớp của giáo viên khác (BR-014.1)

- **Given** lớp "9C" thuộc giáo viên khác
- **When** giáo viên yêu cầu đưa một học sinh ra khỏi "9C"
- **Then** hệ thống từ chối
- **And** danh sách "9C" giữ nguyên

#### AC-04: Không xác nhận

- **Given** giáo viên đã chọn "Đưa ra khỏi lớp"
- **When** giáo viên hủy ở bước xác nhận
- **Then** học sinh vẫn ở trong lớp

**INVEST:** Independent cần lưu ý: cần US-012.

### US-014: Theo dõi lớp

**As a** giáo viên, **I want to** xem từng học sinh đã làm đề nào và kết quả, **so that** biết em nào cần giúp.

**Nguồn:** FR-014 | **Ưu tiên:** P1 | **Trạng thái:** Draft

#### AC-01: Xem lớp

- **Given** lớp "9A" có A với 4 mục và B với 0 mục từ khi vào lớp
- **When** giáo viên mở lớp "9A"
- **Then** A hiện 4 mục kèm thời điểm làm gần nhất
- **And** B hiện 0 mục

#### AC-02: Bài làm trước khi vào lớp (BR-014.2, GĐ-07)

- **Given** A làm 3 câu luyện tập trước khi vào lớp và 4 câu sau khi vào lớp
- **When** giáo viên mở A
- **Then** giáo viên thấy đúng 4 mục và số mục hiện là 4

#### AC-07: Thi thử vắt qua lúc vào lớp (CH-04)

- **Given** A bắt đầu Thi thử trước khi vào lớp "9A" và nộp bài sau khi vào lớp
- **When** giáo viên mở A
- **Then** giáo viên thấy lượt thi đó

#### AC-03: Không có quyền (BR-014.1)

- **Given** giáo viên có đường dẫn tới nhật ký của một học sinh không ở lớp mình
- **When** giáo viên mở đường dẫn
- **Then** hệ thống từ chối và không hiện nội dung nào của em đó

#### AC-04: Xem chi tiết

- **Given** A có một mục Thi thử từ khi vào lớp
- **When** giáo viên mở mục đó
- **Then** giáo viên thấy câu trả lời và kết quả từng câu
- **And** không có chức năng sửa hay xóa

#### AC-05: Lớp chưa có học sinh

- **Given** lớp "9A" vừa được tạo
- **When** giáo viên mở lớp
- **Then** trang cho biết chưa có học sinh và hiện mã lớp

#### AC-06: Không tải được

- **Given** dịch vụ tài khoản đang ngừng
- **When** giáo viên mở lớp
- **Then** trang báo chưa tải được và cho thử lại, không báo là lớp trống

**INVEST:** Independent cần lưu ý: cần US-012 và một trong US-006, US-007.
