# Delivery: Tài khoản học sinh và nhật ký làm bài

- **Tài liệu:** [PRD 0.6](prd-bai-tap-nhat-ky.md), [User Story 0.5](user-stories-nhat-ky.md), [SRS 0.5](srs-nhat-ky.md)
- **Lệnh test:** `pnpm typecheck`, `pnpm test` (cần Postgres, xóa trắng `simbook_test`), `pnpm build`
- **Báo cáo để kiểm tra:** [bao-cao-nhat-ky.md](bao-cao-nhat-ky.md)
- **Trạng thái:** Lát 1 đến 3 và lát 5 xong. Lát 4 xong phần code, chờ thử với Google thật

## Câu hỏi chặn

- **CH-01:** Có cần phụ huynh đồng ý không, giữ và xóa dữ liệu thế nào? | Chặn: mở cho học sinh thật | Đang làm: chỉ chạy nội bộ với dữ liệu thử

## Các lát

### Lát 1: Đăng ký, luyện đề, thấy nhật ký

- **Trước khi code:** SRS ngắn cho phần đăng nhập, quyền và dữ liệu cá nhân; rà bảng dữ liệu mới bằng `ba-rdbms-integrity-reviewer`
- **Yêu cầu:** US-001; US-002/AC-01, 02, 05; US-004/AC-01, 02; US-006/AC-01 đến 05, 07; US-010 trừ AC-03
- **Test:** e2e API cho tài khoản, nhật ký và quyền xem; mở trang bằng trình duyệt
- **Code:** `packages/types`, `apps/api` (tài khoản, phiên, nhật ký, migration), `apps/web` (đăng nhập, trang Nhật ký, `useQuiz` lưu riêng theo tài khoản)
- **Kết quả:** Đạt, 30/12/2026. `pnpm --filter @simbook/api test`: 2 unit, 37 e2e đạt (24 test mới). Phần web kiểm tra bằng trình duyệt với bản build: đăng ký, đăng nhập, khách, làm lại, đổi tài khoản, API tắt, khung rộng 390px

### Lát 2: Mạng chập chờn và máy dùng chung

- **Yêu cầu:** US-009; US-002/AC-03, 04, 06, 07; US-004/AC-03, 04; US-006/AC-06 (lát 1 đã báo "Chưa lưu", chưa giữ lại để gửi sau); BR-005.2 (lệnh đặt lại mật khẩu cho người vận hành)
- **Test:** unit cho hàng chờ trên máy và mục nhật ký (Vitest mới thêm cho `apps/web`); e2e cho tạm khóa, mật khẩu tạm, hết phiên, gửi trùng
- **Code:** `apps/api/src/account` (`login-limiter.ts`, `reset-password.ts`, `reset.ts`, migration `AddLoginLimits`), `apps/web` (`lib/log-outbox.ts`, `account-context.tsx`, trang `/doi-mat-khau`)
- **Kết quả:** Đạt, 30/12/2026. API 2 unit, 45 e2e; web 14 unit. Kiểm tra bằng trình duyệt với bản build: mất mạng rồi có lại, API tắt, máy dùng chung, đăng xuất khi mất mạng, tạm khóa, mật khẩu tạm còn hạn và hết hạn, trình duyệt chặn lưu, máy ghi nhớ quá 30 ngày, khung rộng 390px. Không có test tự động cho các màn hình web
- **Phát hiện:** đặt xong mật khẩu mới thì về trang chủ thay vì nơi định tới; đã sửa

### Lát 3: Thi thử và đề đã sửa

- **Yêu cầu:** US-007; US-004/AC-05; US-010/AC-03
- **Test:** unit cho lượt thi và mục nhật ký, chạy qua cả 86 đề thật; e2e cho mục Thi thử
- **Code:** `packages/types/src/log.ts` (hai loại mục), `apps/api/src/log`, migration `AddTrialEntries`, `apps/web/src/lib/trial.ts`, `exam-log.ts`, `useQuiz.ts`, `Quiz.tsx`, `LogBook.tsx`
- **Kết quả:** Đạt, 30/12/2026. API 2 unit, 51 e2e; web 111 unit. Kiểm tra bằng trình duyệt với bản build: nộp bài, thi lại, tải lại sau khi nộp, mở lại khi còn giờ và khi đã hết giờ, nộp khi mất mạng, khách đăng nhập giữa chừng, đăng xuất khi đang thi, đề Toán 5, đề đã sửa, khung rộng 390px. Kiểm chứng thêm US-002/AC-07 còn nợ từ lát 2. Kiểm tra lại sau lát 5: hết giờ khi trang đang mở và cùng lượt thi ở hai tab chỉ tạo một mục

### Lát 4: Đăng nhập bằng Google

- **Yêu cầu:** US-003
- **Phụ thuộc:** client ID và secret trong `apps/api/.env`; địa chỉ quay về khai báo ở Google Cloud
- **Test:** e2e với Google giả lập; thử tay với Google thật
- **Code:** `apps/api/src/account/google.ts`, `account.controller.ts`, migration `AddGoogleAccounts`; `apps/web` (`GoogleButton.tsx`, `lib/back-to.ts`)
- **Kết quả:** Code xong, 30/12/2026. API 4 unit, 65 e2e; web 113 unit. Trên trình duyệt với Google giả: đăng nhập, hủy, trở lại đúng đề, ghi nhật ký, vào lại đúng tài khoản. **Chưa kiểm chứng** với Google thật: Google đã nhận địa chỉ quay về của máy phát triển, nhưng chưa ai đăng nhập thử từ đầu đến cuối

### Lát 5: Lớp và giáo viên (Đợt 2)

- **Yêu cầu:** US-005, US-011 đến US-015
- **Test:** e2e cho quyền giáo viên, lớp, vào và rời lớp, quyền xem, đặt lại mật khẩu; mở trang bằng trình duyệt
- **Code:** `apps/api/src/classes`, `apps/api/src/account/teacher.ts`, `grant-teacher.ts`, migration `AddClasses`; `apps/web` (trang `/lop-hoc`, `ClassBook.tsx`, `Confirm.tsx`, `LogBook.tsx` dùng chung danh sách và chi tiết)
- **Kết quả:** Đạt, 30/12/2026. API 4 unit, 81 e2e (16 test mới); web 113 unit. Kiểm tra bằng trình duyệt với bản build: cấp quyền bằng lệnh, tạo lớp, mã sai, xem trước, hủy, vào lớp, xem nhật ký học sinh, đặt lại mật khẩu rồi đăng nhập bằng mật khẩu tạm, học sinh Google, rời lớp, đưa ra khỏi lớp, mất mạng, API tắt, đường dẫn tới học sinh ngoài lớp, khung rộng 390px, bản không có API. Không có test tự động cho các màn hình web

## Nhật ký quyết định

- 30/12/2026: CH-02, CH-05, GĐ-02 đến GĐ-04 và tạm quyết CH-01, chủ dự án chốt. Độ dài mật khẩu, thời hạn phiên ở `ACCOUNT_LIMITS` (`packages/types/src/limits.ts`)
- 30/12/2026: quy tắc suy ra (tên đăng nhập 3 đến 30 ký tự không dấu, họ tên tối đa 80, mật khẩu tối đa 128, giờ máy chủ khi đồng hồ máy chạy nhanh), AI chọn, ghi "Suy ra" trong SRS, chờ xem lại
- 30/12/2026: CH-06, mật khẩu tạm dùng được 24 giờ, chủ dự án chốt
- 30/12/2026: SRS-19, SRS-21 (mật khẩu mới phải khác mật khẩu tạm) và SRS-26, AI chọn, ghi "Suy ra", chờ xem lại
- 30/12/2026: SRS-13 (lùi lúc bắt đầu), SRS-31 và SRS-33, AI chọn, ghi "Suy ra", chờ xem lại
- 30/12/2026: SRS-37 (không lưu email và ảnh Google, giữ họ tên lần đầu), AI chọn, ghi "Suy ra", chờ xem lại
- 30/12/2026: CH-04, GĐ-01, GĐ-06, GĐ-07, chủ dự án chốt
- 30/12/2026: SRS-40 đến SRS-43 (thu hồi quyền, giáo viên không vào lớp như học sinh, tên lớp tối đa 60, lời báo trước khi vào lớp), AI chọn, ghi "Suy ra", chờ xem lại
