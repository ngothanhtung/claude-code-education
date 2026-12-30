# Tài liệu SimBook

## Mục lục

**Chung cho cả dự án**

- [Kiến trúc khung mô phỏng](architecture.md): các lớp, hợp đồng dữ liệu, lộ trình. Đọc trước khi đổi `packages/sim-*`.
- [CLAUDE.md](../CLAUDE.md): quy ước mã nguồn và nội dung bài học.

**Theo tính năng**

| Tính năng | Tài liệu, theo thứ tự làm |
| --- | --- |
| Tài khoản, nhật ký làm đề, lớp học | [02 PRD](tinh-nang/nhat-ky/02-prd.md) → [03 User Story](tinh-nang/nhat-ky/03-user-stories.md) → [05 SRS](tinh-nang/nhat-ky/05-srs.md) → [07 Tiến độ](tinh-nang/nhat-ky/07-delivery.md) → [08 Báo cáo](tinh-nang/nhat-ky/08-bao-cao.md) |
| Chạy chữ theo giọng đọc, Tiếng Anh 9 | [03 User Story](tinh-nang/chay-chu/03-user-stories.md) |

Phiên bản, trạng thái và câu hỏi mở ghi trong từng tài liệu, không chép lại ở đây.

## Thứ tự tài liệu

Mỗi tính năng một thư mục `tinh-nang/<ten-tinh-nang>/` (chữ thường không dấu, nối bằng gạch ngang). Số đầu tên tệp là bước trong quy trình làm phần mềm; tài liệu sau dựa vào tài liệu trước.

| Bước | Tệp | Trả lời câu hỏi |
| --- | --- | --- |
| 01 | `01-kham-pha.md` | Vấn đề có thật và đáng làm không? |
| 02 | `02-prd.md` | Làm gì, vì sao, phạm vi và quy tắc nghiệp vụ nào? |
| 03 | `03-user-stories.md` | Ai cần gì, thế nào là đạt? |
| 04 | `04-use-cases.md` | Người dùng và hệ thống tương tác từng bước ra sao? |
| 05 | `05-srs.md` | Hệ thống phải hoạt động chính xác thế nào? |
| 06 | `06-test-cases.md` | Kiểm tra bằng những ca nào? |
| 07 | `07-delivery.md` | Chia việc ra sao, đã làm tới đâu? |
| 08 | `08-bao-cao.md` | Kết quả thế nào, còn gì phải kiểm tra? |

Số gắn cố định với loại tài liệu. Chỉ tạo tệp khi cần và không đánh số lại khi thiếu một bước: tính năng nhỏ có thể chỉ có `03-user-stories.md`.

## Khi thêm hoặc sửa

1. Tính năng mới: tạo thư mục trong `tinh-nang/`, dùng đúng số và tên tệp ở trên, thêm một dòng vào bảng mục lục.
2. Sửa tài liệu: tăng số phiên bản ở đầu tệp, giữ nguyên tên tệp, rồi xem các tài liệu có số lớn hơn có phải sửa theo không. Bản cũ xem trong lịch sử git.
3. Mã (FR, US, AC, SRS, CH) chỉ duy nhất trong một tính năng. Dẫn từ nơi khác thì kèm liên kết tới tài liệu.
4. Đổi tên hoặc chuyển tệp: tìm đường dẫn cũ trong cả dự án (`git grep`), vì mã nguồn và CLAUDE.md có dẫn tới đây.
