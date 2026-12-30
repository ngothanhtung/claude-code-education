# Báo cáo: Tài khoản học sinh, nhật ký và lớp học

- **Ngày:** 30/12/2026
- **Kết luận:** cả 5 lát đã code xong và mọi test tự động đều đạt. Còn một việc chưa kiểm chứng được là đăng nhập bằng Google thật. Chưa commit, chưa triển khai.
- **Chưa mở cho học sinh thật** trước khi có trả lời cho CH-01 (phụ huynh đồng ý, giữ và xóa dữ liệu).

## 1. Việc cần bạn làm

1. Đăng nhập thử bằng Google thật (mục 3, bước 5).
2. Trả lời CH-01 và CH-03 (mục 6).
3. Xem lại các quy tắc AI tự chọn (mục 5).
4. Khi đồng ý, yêu cầu commit. `.vscode/settings.json` và `.claude/` có thay đổi không thuộc tính năng này.

## 2. Đối chiếu yêu cầu

| Phần | Yêu cầu | Kết quả |
| --- | --- | --- |
| Đăng ký, đăng nhập, đăng xuất, tạm khóa | US-001, 002, 004 | Đạt |
| Đăng nhập bằng Google | US-003 | Đạt với Google giả lập; chưa kiểm chứng với Google thật |
| Đặt lại mật khẩu | US-005 | Đạt |
| Ghi nhật ký luyện đề và thi thử | US-006, 007 | Đạt |
| Giữ và gửi lại khi mất mạng | US-009 | Đạt |
| Học sinh xem nhật ký | US-010 | Đạt |
| Tạo lớp, vào lớp, rời lớp, đưa ra khỏi lớp | US-011, 012, 013, 015 | Đạt |
| Giáo viên theo dõi lớp | US-014 | Đạt |

Phần màn hình được kiểm tra bằng tay trên trình duyệt, chưa có test tự động. Không thấy chỗ nào code lệch tài liệu.

## 3. Cách tự kiểm tra

Chuẩn bị: `pnpm infra:up`, `pnpm db:migrate`, `pnpm dev`, rồi mở `http://localhost:3000`. Dùng hai trình duyệt, hoặc một cửa sổ thường và một cửa sổ ẩn danh, cho giáo viên và học sinh.

1. **Nhật ký:** đăng ký tài khoản học sinh, mở một đề ôn tập, làm một câu và bấm "Kiểm tra". Mở Nhật ký ở menu tài khoản: có mục vừa làm.
2. **Mất mạng:** tắt mạng trong công cụ của trình duyệt, làm thêm một câu, bật lại. Mục đó tự lưu.
3. **Giáo viên:** đăng ký tài khoản thứ hai, chạy `pnpm account:teacher <tên đăng nhập>`, mở Lớp học và tạo lớp.
4. **Lớp học:** học sinh nhập mã lớp, đọc lời báo, xác nhận, rồi làm thêm một câu. Giáo viên thấy đúng câu mới, không thấy câu ở bước 1. Thử đặt lại mật khẩu: học sinh phải đặt mật khẩu mới khi đăng nhập.
5. **Google:** đăng xuất, bấm "Đăng nhập bằng Google". Phải trở lại SimBook với đúng họ tên; đăng xuất rồi vào lại thì vẫn là tài khoản đó.

## 4. Kết quả kiểm tra lần cuối

| Lệnh | Kết quả |
| --- | --- |
| `pnpm typecheck` | Đạt, 10/10 |
| `pnpm build` | Đạt, 6/6 |
| Build web không có API (`NEXT_PUBLIC_NO_API=1`) | Đạt |
| Test API | 4 unit, 81 e2e đạt |
| Test web | 113 đạt |
| Test ba gói mô phỏng | 62, 31 và 9 đạt |
| `pnpm catalog:check` | Khớp, 129 bài học, 705 bài tập |

Đã thử trên trình duyệt với bản build:

- **Học sinh:** đăng ký, luyện đề, thi thử, xem nhật ký; vào lớp (mã sai, xem trước, hủy, xác nhận), rời lớp.
- **Thi thử:** hết giờ khi trang đang mở; cùng một lượt ở hai tab chỉ tạo một mục.
- **Giáo viên:** tạo lớp, xem nhật ký học sinh, đặt lại mật khẩu, đưa học sinh ra khỏi lớp; học sinh Google không có nút đặt lại mật khẩu; đường dẫn tới học sinh ngoài lớp bị từ chối.
- **Lỗi và màn hình nhỏ:** mất mạng, API tắt, khung rộng 390px, bản không có API.

## 5. Quy tắc AI tự chọn, chờ xem lại

Chi tiết ở [SRS](srs-nhat-ky.md), các mục ghi "Suy ra". Đáng chú ý:

- **SRS-41:** tài khoản giáo viên không vào lớp như học sinh được, vì giáo viên khác sẽ đặt lại được mật khẩu của họ.
- **SRS-40:** thu hồi quyền thì lớp vẫn còn nhưng không mở được, và mã lớp ngừng nhận học sinh.
- **SRS-43:** giáo viên thấy cả tên đăng nhập của học sinh; học sinh được báo trước.
- **SRS-37:** không lưu email và ảnh từ Google.
- **SRS-33:** đề bị sửa khi học sinh đang thi thì lượt thi đó bị bỏ, không vào nhật ký.
- **SRS-21:** mật khẩu mới phải khác mật khẩu tạm.

## 6. Giới hạn và câu hỏi mở

- **CH-01:** có cần phụ huynh đồng ý không, dữ liệu giữ bao lâu, xóa tài khoản thế nào? Hiện chưa có chức năng xóa tài khoản.
- **CH-03:** bao nhiêu học sinh dùng cùng lúc? Chưa thử tải.
- **Kết quả do trình duyệt chấm** nên có thể bị làm giả; không dùng làm điểm chính thức (SRS-10).
- **Thời điểm làm bài lấy từ máy học sinh.** Máy chạy chậm giờ có thể làm giáo viên không thấy vài mục ngay sau khi vào lớp (SRS-45).
- **Bản Vercel hiện tại không có API** nên không có tài khoản, nhật ký và lớp học. Muốn dùng thật phải có nơi chạy API và PostgreSQL.
- **Khóa Google** đang thuộc dự án Google dùng chung với sản phẩm khác; nên tạo dự án riêng cho SimBook.
- **Máy dùng chung:** đăng xuất SimBook không đăng xuất Google.

## 7. Tài liệu

[PRD 0.6](prd-bai-tap-nhat-ky.md), [User Story 0.5](user-stories-nhat-ky.md), [SRS 0.5](srs-nhat-ky.md), [kế hoạch và nhật ký quyết định](delivery-nhat-ky.md).
