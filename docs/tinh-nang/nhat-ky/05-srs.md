# SRS: Tài khoản và nhật ký làm đề (lát 1 đến 5)

- **Phiên bản:** 0.5, 30/12/2026 | **Trạng thái:** Draft, chưa phê duyệt
- **Nguồn:** [PRD 0.6](prd-bai-tap-nhat-ky.md), [User Story 0.5](user-stories-nhat-ky.md)
- **Phạm vi:** đăng ký, đăng nhập bằng mật khẩu và bằng Google, phiên, tạm khóa, đặt lại mật khẩu bởi người vận hành, ghi và xem nhật ký luyện đề và thi thử, gửi lại khi mất mạng, lớp học và quyền của giáo viên. Tiến độ ở [kế hoạch](delivery-nhat-ky.md).

Mục ghi "Suy ra" là quy tắc tài liệu nguồn không nêu, cần chủ sản phẩm xem lại.

## 1. Tài khoản và phiên

- **SRS-01 (BR-001.1, Suy ra):** Tên đăng nhập được đổi về chữ thường khi đăng ký và đăng nhập. Tên dài 3 đến 30 ký tự, chỉ gồm a–z, 0–9, dấu chấm, gạch dưới, gạch ngang (Suy ra: tránh hai tên trông giống nhau).
- **SRS-02 (BR-001.2, CH-02):** Mật khẩu dài 8 đến 128 ký tự; 8 và 128 được nhận. Mức 128 là suy ra, để chặn yêu cầu quá nặng.
- **SRS-03 (Suy ra):** Họ tên sau khi bỏ khoảng trắng hai đầu dài 1 đến 80 ký tự.
- **SRS-04:** Đăng ký kiểm tra theo thứ tự: dữ liệu sai dạng → 400; tên đã dùng → 409. Hai đăng ký cùng tên cùng lúc thì đúng một bên thành công.
- **SRS-05 (BR-002.1):** Sai tên và sai mật khẩu trả cùng mã 401 và cùng nội dung; thời gian xử lý hai trường hợp như nhau vì đều tính mã băm.
- **SRS-06:** Mật khẩu chỉ lưu dạng băm có muối riêng, không ghi ra nhật ký hệ thống hay trả về.
- **SRS-07 (BR-004.2, CH-02):** Phiên là một mã ngẫu nhiên trong cookie mà mã của trang không đọc được; cơ sở dữ liệu chỉ lưu mã băm. Phiên hết hạn khi đã 30 ngày không có yêu cầu nào; mốc hoạt động được cập nhật tối đa mỗi giờ một lần.
- **SRS-08:** Đăng xuất hủy phiên ở máy chủ, nên cookie đã sao chép cũng hết hiệu lực. Phiên ở máy khác không đổi.
- **SRS-09 (Suy ra):** Các thao tác tài khoản chỉ nhận nội dung JSON, để trang web khác không gửi thay người dùng bằng biểu mẫu.

- **SRS-17 (BR-002.2, CH-05):** Đếm theo tên đăng nhập, kể cả tên không tồn tại. Lần sai thứ 5 liên tiếp mở khóa tạm 15 phút và trả 429 kèm số giây còn lại; trong lúc khóa mọi lần thử đều trả 429, không kéo dài thêm. Hết khóa thì đếm lại từ đầu; đăng nhập đúng thì xóa số đếm.
- **SRS-18 (SRS-17):** Lượt thử được đếm trước khi kiểm tra mật khẩu, trong một câu lệnh, nên gửi nhiều lần thử cùng lúc không vượt được giới hạn.
- **SRS-19 (Suy ra):** Khóa chỉ chặn đăng nhập mới, không kết thúc phiên đang mở. Số đếm không có lần thử nào trong 30 ngày thì được xóa.
- **SRS-20 (FR-005, BR-005.2):** Người vận hành đặt lại bằng lệnh `pnpm account:reset <tên đăng nhập>`. Lệnh in mật khẩu tạm một lần, hủy mật khẩu cũ, kết thúc mọi phiên và gỡ tạm khóa; nhật ký giữ nguyên.
- **SRS-21 (US-005/AC-02):** Đăng nhập bằng mật khẩu tạm thì chỉ đặt mật khẩu mới hoặc đăng xuất được; các thao tác khác trả 403. Mật khẩu mới theo SRS-02 và phải khác mật khẩu tạm (Suy ra). Đặt xong thì các phiên khác kết thúc.
- **SRS-22 (CH-06):** Mật khẩu tạm quá 24 giờ thì đăng nhập trả 403. Hạn chỉ xét lúc đăng nhập.
- **SRS-23 (US-004/AC-03):** Đăng xuất khi mất kết nối thì máy thành khách ngay và ghi nhớ việc này; lần kết nối sau, phiên ở máy chủ được hủy trước mọi thao tác tài khoản khác.
- **SRS-24 (US-004/AC-04):** Khi không hỏi được máy chủ, máy dùng tài khoản đã ghi nhớ nếu lần xác nhận gần nhất chưa quá 30 ngày.

- **SRS-34 (FR-003):** Đăng nhập bằng Google theo OpenID Connect, máy chủ đổi mã lấy danh tính nên client secret không ra trình duyệt. Xin quyền `openid email profile`, luôn hiện bước chọn tài khoản vì máy có thể dùng chung. Mỗi lần thử có `state`, `nonce` và PKCE riêng, giữ trong cookie 10 phút; câu trả lời không khớp cookie thì từ chối, không hỏi Google.
- **SRS-35 (US-003/AC-04):** Từ chối khi ID token sai nơi cấp, không dành cho SimBook, hết hạn, sai `nonce`, thiếu mã người dùng, hoặc Google không trả lời trong 8 giây. Mọi trường hợp đều về trang đăng nhập kèm lời báo và không tạo tài khoản.
- **SRS-36:** Sau khi đăng nhập chỉ quay lại trang của chính SimBook; địa chỉ khác thì về trang chủ.
- **SRS-37 (BR-003.1, BR-003.3, Suy ra):** Tài khoản gắn với mã người dùng cố định của Google, không gắn với email. Chỉ lưu mã đó và họ tên lúc đăng nhập lần đầu; không lưu email và ảnh vì chưa chức năng nào cần. Họ tên dài hơn 80 ký tự thì cắt, không có thì ghi "Học sinh".
- **SRS-38:** Thiếu khóa Google thì nút không hiện và mọi thứ khác vẫn chạy; chỉ có một trong hai khóa thì API không khởi động. `WEB_ORIGIN` là địa chỉ trang web; địa chỉ quay về phải khai báo ở Google Cloud là `<WEB_ORIGIN>/api/v1/account/google/callback`.

## 2. Nhật ký

- **SRS-10 (FR-006):** Bấm "Kiểm tra" khi đã đăng nhập tạo một mục. Trình duyệt chấm; máy chủ kiểm tra dạng dữ liệu nhưng không chấm lại. Vì vậy kết quả có thể bị người rành kỹ thuật làm giả và không dùng làm điểm chính thức (PRD mục 1.2).
- **SRS-11 (BR-009.1):** Yêu cầu ghi kèm mã tài khoản đã làm bài. Khác tài khoản đang đăng nhập thì trả 409 và không ghi; trường hợp này xảy ra khi đổi tài khoản ở tab khác.
- **SRS-12 (FR-009, gửi lại):** Trình duyệt tạo mã mục. Gửi lại cùng mã của cùng tài khoản thì trả thành công, không tạo mục thứ hai và không đổi mục đầu.
- **SRS-13 (BR-009.2, Suy ra):** Thời điểm của mục lấy từ máy học sinh; muộn hơn giờ máy chủ thì dùng giờ máy chủ. Với lượt thi, lúc bắt đầu lùi theo cùng khoảng đó để giữ đúng thời gian làm bài.
- **SRS-14 (BR-006.4):** Câu trả lời được lưu bằng chữ như học sinh thấy, kèm mã nội dung đề, nên sửa đề sau đó không làm đổi mục cũ.
- **SRS-15 (BR-010.1, BR-006.3):** Chưa đăng nhập → 401. Mục không tồn tại và mục của người khác đều trả 404. Không có thao tác sửa hay xóa mục.
- **SRS-16:** Danh sách trả 50 mục mỗi lần, mới nhất trước theo thời điểm làm bài, có cách lấy tiếp.

- **SRS-25 (BR-009.1):** Mục mới được giữ trên máy theo từng tài khoản trước khi gửi, chỉ xóa khi máy chủ báo đã nhận. Gửi lại khi có kết nối, khi mở trang, và mỗi 15 giây khi còn mục chờ.
- **SRS-26 (Suy ra):** Mục bị máy chủ từ chối vì sai dạng (400) vẫn được giữ, chỉ thử lại ở lần mở trang sau, và không chặn các mục khác.
- **SRS-27 (US-009/AC-04):** Trình duyệt không cho giữ dữ liệu thì mục nằm trong trang đang mở, vẫn được gửi lại, và trang báo có thể mất khi đóng trang.

- **SRS-28 (FR-007):** Mã mục của lượt thi được tạo lúc bấm "Bắt đầu" và giữ cùng bài làm. Vì vậy nộp tay, hết giờ, tải lại trang hay mở hai tab đều chỉ tạo một mục; máy chủ giữ bản nhận trước.
- **SRS-29 (BR-007.3):** Lúc nộp không muộn hơn lúc hết giờ và không sớm hơn lúc bắt đầu. Đúng lúc hết giờ thì tự nộp. Lượt đã hết giờ được nộp và ghi khi chính tài khoản đó mở lại đề trên máy đó.
- **SRS-30 (BR-007.1):** Mục ghi điểm, điểm tối đa của các câu máy chấm và số bài tự luận không được chấm.
- **SRS-31 (BR-007.2, Suy ra):** Câu không có ý nào được trả lời ghi "chưa trả lời". Câu mới trả lời một phần thì chấm như bình thường, ý bỏ trống ghi "chưa trả lời" và tính sai.
- **SRS-32 (BR-010.2):** Mục hiện "Đề đã thay đổi từ lần làm này" khi mã nội dung đề lúc làm khác mã hiện tại. Sửa cách giải, phương pháp hay đáp án mẫu không đổi mã.
- **SRS-33 (Suy ra):** Đề được sửa khi lượt thi chưa nộp thì bài làm dở bị bỏ và lượt đó không vào nhật ký, vì câu trả lời không còn khớp câu hỏi.

## 3. Lớp học

- **SRS-39 (GĐ-01):** Người vận hành cấp quyền bằng `pnpm account:teacher <tên đăng nhập hoặc mã tài khoản>`, thu hồi bằng cách thêm `--thu-hoi`. Người dùng Google không có tên đăng nhập nên trang Lớp học hiện mã tài khoản để gửi đi. Hiệu lực có ngay ở yêu cầu kế tiếp.
- **SRS-40 (SRS-39, Suy ra):** Sau khi thu hồi, lớp và danh sách vẫn còn, nhưng giáo viên không mở được và mã lớp không nhận thêm học sinh.
- **SRS-41 (Suy ra):** Tài khoản giáo viên không vào lớp như học sinh được, và tài khoản đang ở trong lớp thì không được cấp quyền giáo viên. Nếu không, giáo viên khác đặt lại được mật khẩu của họ và xem được cả các lớp họ dạy.
- **SRS-42 (BR-011.2):** Mã lớp gồm 6 chữ và số, không có 0, O, 1, I, L. Khi nhập, chữ thường, dấu cách và gạch nối đều được chấp nhận. Tên lớp dài 1 đến 60 ký tự (Suy ra).
- **SRS-43 (FR-012, Suy ra):** Trước khi xác nhận vào lớp, học sinh thấy tên lớp, tên giáo viên, và biết giáo viên sẽ xem được họ tên, tên đăng nhập, nhật ký từ lúc vào lớp và đặt lại được mật khẩu.
- **SRS-44 (BR-014.1):** Giáo viên chỉ làm việc với lớp của mình và học sinh đang ở trong lớp đó. Lớp của người khác và lớp không tồn tại đều trả 404 cùng nội dung.
- **SRS-45 (BR-013.1, BR-014.2, CH-04):** Giáo viên thấy và đếm các mục có thời điểm làm bài (với Thi thử là lúc nộp) từ lần vào lớp gần nhất. Thời điểm này lấy từ máy học sinh (SRS-13), nên máy chạy chậm giờ có thể làm mất vài mục đầu khỏi danh sách của giáo viên.
- **SRS-46 (BR-005.1):** Giáo viên đặt lại mật khẩu theo SRS-20 đến SRS-22, chỉ cho học sinh trong lớp và có mật khẩu SimBook; tài khoản Google thì trả 403. Nhật ký hệ thống ghi mã của giáo viên và học sinh, không ghi mật khẩu.
- **SRS-47:** Rời lớp và đưa ra khỏi lớp không xóa mục nhật ký nào. Gửi lại nhiều lần cho cùng kết quả.

## 4. Giao diện API

Tiền tố `/api/v1`. Dạng dữ liệu đầy đủ ở `packages/types`. Mọi trả lời đều không cho lưu tạm (`no-store`).

| Thao tác | Thành công | Lỗi |
| --- | --- | --- |
| `GET /account` | 200, tài khoản hoặc `null` | |
| `POST /account/register` | 201, đã đăng nhập | 400, 409, 415 |
| `POST /account/login` | 200 | 400, 401, 403, 415, 429 |
| `POST /account/password` | 200, chỉ khi đang dùng mật khẩu tạm | 400, 401, 403, 415 |
| `GET /account/options` | 200, có dùng được Google không | |
| `GET /account/google?ve=` | 302 sang Google | 404 khi chưa bật |
| `GET /account/google/callback` | 302 về trang `ve` | 302 về `/dang-nhap?loi=huy` hoặc `loi=google` |
| `POST /account/logout` | 204, kể cả khi chưa đăng nhập | 415 |
| `PUT /log/:id` | 204 | 400, 401, 403, 409 |
| `GET /log?before=:id` | 200, danh sách và mã để lấy tiếp | 400, 401, 403 |
| `GET /log/:id` | 200 | 400, 401, 403, 404 |
| `GET /classes` | 200, có quyền giáo viên không, lớp dạy, lớp học | 401, 403 |
| `GET /classes/by-code/:code` | 200, tên lớp, tên giáo viên, đã ở trong lớp chưa | 401, 403, 404 |
| `POST /classes/join` | 200, kể cả khi đã ở trong lớp | 400, 401, 403, 404, 415 |
| `DELETE /classes/:id/membership` | 204, kể cả khi không ở trong lớp | 400, 401, 403 |
| `POST /classes` | 201, lớp và mã | 400, 401, 403, 415 |
| `GET /classes/:id` | 200, mã lớp và học sinh | 400, 401, 403, 404 |
| `DELETE /classes/:id/students/:student` | 204 | 400, 401, 403, 404 |
| `POST /classes/:id/students/:student/password` | 200, mật khẩu tạm | 400, 401, 403, 404, 415 |
| `GET /classes/:id/students/:student/log?before=` | 200, như `GET /log` | 400, 401, 403, 404 |
| `GET /classes/:id/students/:student/log/:entry` | 200, như `GET /log/:id` | 400, 401, 403, 404 |

## 5. Dữ liệu

| Bảng | Khóa | Ràng buộc chính |
| --- | --- | --- |
| `accounts` | `id` | `username` duy nhất, luôn là chữ thường; `google_id` duy nhất; mỗi tài khoản có đúng một cách đăng nhập |
| `login_attempts` | `name_hash` | số đếm từ 1; chỉ lưu mã băm của tên đã gõ, vì người dùng có thể gõ nhầm mật khẩu vào ô tên |
| `sessions` | `token_hash` | thuộc một tài khoản, xóa theo tài khoản |
| `log_entries` | `account_id`, `id` | còn mục nhật ký thì không xóa được tài khoản; mỗi loại mục phải đủ các cột của loại đó và để trống cột của loại kia; điểm từ 0 đến điểm tối đa; lúc bắt đầu không muộn hơn lúc nộp |
| `classes` | `id` | thuộc một giáo viên, còn lớp thì không xóa được tài khoản giáo viên; `code` duy nhất, đúng 6 ký tự; tên 1 đến 60 ký tự |
| `class_members` | `class_id`, `account_id` | mỗi học sinh một chỗ trong một lớp; rời lớp là xóa dòng, vào lại là dòng mới với `joined_at` mới |

`accounts.teacher_since` có giá trị khi tài khoản có quyền giáo viên.

Rà bằng `ba-rdbms-integrity-reviewer`:

- Mã môn và mã đề không có khóa ngoại, vì danh sách đề chỉ nằm ở web và việc nạp lại danh mục có thể xóa dòng.
- Mục nhật ký chỉ có một kết quả, không có số dư hay trạng thái đổi dần, nên không cần cột phiên bản.
- Cách xóa tài khoản kèm nhật ký chờ CH-01; hiện cơ sở dữ liệu từ chối.

## 6. Câu hỏi mở

- **CH-01** của PRD: điều kiện đồng ý, thời gian giữ, xóa dữ liệu.
