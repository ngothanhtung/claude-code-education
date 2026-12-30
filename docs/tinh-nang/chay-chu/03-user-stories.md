# User Story và Acceptance Criteria: Chạy chữ theo giọng đọc (Tiếng Anh 9)

- **Phiên bản:** 0.5, 30/12/2026 | **Trạng thái:** Draft, chưa phê duyệt
- **Nguồn:**
  - **[Hình]** ảnh mẫu người yêu cầu gửi ngày 30/12/2026.
  - **[Hiện có]** cách trang Tiếng Anh 9 đang chạy.
  - **[Quy tắc]** quy tắc nội dung Tiếng Anh 9 trong [CLAUDE.md](../../../CLAUDE.md).

Câu tiếng Anh và mốc giờ trong AC là dữ liệu minh họa.

## 1. Thuật ngữ và phạm vi

- **Dòng:** một lượt lời của hội thoại hoặc bài nghe, một đoạn văn của bài đọc, một câu mẫu, hoặc cả bài viết mẫu.
- **Nghe cả bài:** bấm nút Listen ở đầu hội thoại hoặc bài đọc. **Nghe một dòng:** bấm nút loa của riêng lượt lời đó.
- **Trang sách:** các phần theo SGK và Review 1–4. **Luyện tập thêm:** phần do SimBook soạn.

**Bao gồm:** mọi câu, đoạn tiếng Anh hiện trên trang và có nút nghe: hội thoại, bài đọc, câu mẫu, lời bài nghe (Audio script, kể cả trong đề ôn tập), bài viết mẫu, câu hoàn chỉnh trong Bài giải.

**Không bao gồm:** hội thoại còn chỗ trống để điền (chưa có giọng đọc), nút loa của từ đơn, câu hỏi có nút nghe trong bài luyện, và bài nghe khi lời còn đóng (không làm lộ đáp án).

## 2. Hình mẫu so với hiện có

| Điểm trong hình | Hiện có | Story |
| --- | --- | --- |
| Dòng đang đọc có nền nổi | Chưa rõ như hình | US-CC-001 |
| Viền khung và vạch dọc của dòng đang đọc | Chưa có | Không làm, theo yêu cầu ngày 30/12/2026 |
| Từ đang đọc khác màu, gạch chân chạy dưới từ | Nền bút dạ, mực quét qua từ | US-CC-001 |
| Dòng đã đọc đậm hơn dòng chưa đọc | Hai loại giống nhau | US-CC-001 |
| Mốc giờ ở đầu mỗi dòng | Chưa có | US-CC-002 |
| Nghĩa tiếng Việt dưới mỗi dòng | Nằm riêng trong mục Translation | US-CC-003 |

Cột "Hiện có" là trạng thái trước khi làm US-CC-001. Nền tối và bảng màu trong hình thuộc phần thiết kế, không nằm trong AC (CH-05).

## 3. User Story

### US-CC-001: Theo dõi dòng và từ đang đọc

**As a** học sinh lớp 9 đang nghe hội thoại hoặc bài đọc, **I want to** thấy giọng đọc đang ở dòng nào, từ nào, **so that** em nối được âm nghe thấy với chữ viết và không bị lạc chỗ.

**Nguồn:** [Hình], [Hiện có] | **Ưu tiên:** Cần xác nhận | **Trạng thái:** Draft

#### AC-01: Dòng đang đọc nổi bật

- **Given** hội thoại có 4 dòng và chưa phát
- **When** học sinh nghe cả bài và giọng đọc tới dòng 2
- **Then** chỉ dòng 2 có nền nổi, không có viền
- **And** dòng 1 (đã đọc) phân biệt được với dòng 3 và 4 (chưa đọc)

#### AC-02: Từ đang đọc và gạch chân chạy

- **Given** giọng đọc đang ở dòng "It, but I didn't because"
- **When** giọng đọc tới từ "because"
- **Then** chỉ "because" mang màu của từ đang đọc
- **And** gạch chân chạy từ đầu tới cuối từ trong thời gian từ đó được đọc
- **And** các từ trước nó hiện là đã đọc, các từ sau nó (nếu có) hiện là chưa đọc

#### AC-03: Chữ không xê dịch

- **Given** một dòng dài phải xuống hàng trên màn hình
- **When** giọng đọc đi từ từ đầu tới từ cuối của dòng
- **Then** mọi từ giữ nguyên vị trí và chỗ xuống hàng

#### AC-04: Nghe một dòng

- **Given** hội thoại có 4 dòng và chưa phát
- **When** học sinh bấm nút loa của dòng 3
- **Then** chỉ dòng 3 được đọc và đánh dấu như AC-01, AC-02
- **And** các dòng khác giữ cách hiện như khi chưa phát

#### AC-05: Dừng hoặc đọc hết

- **Given** hội thoại đang phát ở giữa dòng 2
- **When** học sinh bấm dừng
- **Then** giọng đọc dừng và mọi dòng trở về cách hiện như khi chưa phát
- **And** khi giọng tự đọc hết bài, kết quả cũng như vậy

#### AC-06: Thiết bị đặt chế độ giảm chuyển động

- **Given** học sinh đã bật giảm chuyển động trên thiết bị
- **When** giọng đọc tới một từ
- **Then** từ đó vẫn mang màu của từ đang đọc và có gạch chân đủ cả từ, không có hiệu ứng chạy

#### AC-07: Không tải được tệp giọng đọc, máy có giọng tiếng Anh

- **Given** tệp giọng đọc của dòng 2 không tải được và thiết bị có giọng tiếng Anh
- **When** tới lượt dòng 2
- **Then** dòng 2 được đọc bằng giọng của thiết bị và vẫn có nền nổi
- **And** không từ nào được đánh dấu là đang đọc, vì không biết giọng đang ở từ nào

#### AC-08: Không có giọng nào để đọc

- **Given** tệp giọng đọc không tải được và thiết bị không có giọng tiếng Anh
- **When** học sinh nghe cả bài
- **Then** học sinh được báo là không phát được âm thanh
- **And** việc đọc dừng lại, không dòng hay từ nào được đánh dấu

#### AC-09: Trang cuộn theo giọng đọc

- **Given** giọng đọc đang chạy và học sinh chưa tự cuộn trang
- **When** giọng đọc tới một từ nằm ngoài màn hình
- **Then** trang tự cuộn để thấy từ đó

#### AC-10: Học sinh tự cuộn

- **Given** giọng đọc đang chạy
- **When** học sinh tự cuộn trang tới chỗ khác
- **Then** giọng vẫn đọc nhưng trang không tự cuộn nữa, cho tới lần bấm nghe sau

**INVEST:** Estimable và Small chờ đội phát triển.

### US-CC-002: Xem mốc giờ của từng dòng

**As a** giáo viên chiếu bài nghe trên lớp, **I want to** thấy mỗi dòng bắt đầu ở phút, giây nào, **so that** cả lớp cùng nói về đúng một chỗ trong bài.

**Nguồn:** [Hình]; vai trò và giá trị do AI đề xuất [CẦN XÁC NHẬN: CH-02] | **Ưu tiên:** Cần xác nhận | **Trạng thái:** Draft

Mọi AC dưới đây chờ CH-02.

#### AC-01: Mốc giờ của từng dòng

- **Given** khi nghe cả bài, dòng 1 bắt đầu ngay và dòng 2 bắt đầu sau 5 giây
- **When** trang hiện hội thoại
- **Then** dòng 1 ghi 00:00 và dòng 2 ghi 00:05, kể cả khi chưa phát

#### AC-02: Mốc giờ khi nghe một dòng

- **Given** dòng 2 ghi 00:05
- **When** học sinh bấm nút loa của riêng dòng 2
- **Then** mốc giờ của dòng 2 vẫn là 00:05

#### AC-03: Tệp giọng đọc không tải được

- **Given** dòng 2 ghi 00:05 và tệp giọng đọc của dòng 1 không tải được
- **When** học sinh nghe cả bài bằng giọng của thiết bị
- **Then** các mốc giờ giữ nguyên, dù giọng của thiết bị có thể đọc nhanh hoặc chậm hơn
- **And** dòng đang đọc vẫn được đánh dấu theo US-CC-001/AC-07

**INVEST:** Valuable cần xác nhận (CH-02). Estimable và Small chờ đội phát triển.

### US-CC-003: Xem nghĩa tiếng Việt dưới từng dòng

**As a** học sinh tự học phần Luyện tập thêm, **I want to** thấy nghĩa tiếng Việt ngay dưới câu đang nghe, **so that** em hiểu câu đó mà không phải dò sang bản dịch riêng.

**Nguồn:** [Hình], [Quy tắc] | **Ưu tiên:** Cần xác nhận | **Trạng thái:** Draft

#### AC-01: Nghĩa đi cùng câu

- **Given** hội thoại ở Luyện tập thêm và nghĩa tiếng Việt đang được hiện [CẦN XÁC NHẬN: CH-01]
- **When** giọng đọc tới dòng 2
- **Then** nghĩa của dòng 2 nằm ngay dưới câu tiếng Anh, trên cùng nền nổi
- **And** nghĩa nhạt hơn câu tiếng Anh và không chạy theo từng từ

#### AC-02: Trang sách không có nghĩa tiếng Việt

- **Given** học sinh mở hội thoại ở một trang sách
- **When** giọng đọc tới bất kỳ dòng nào
- **Then** dòng đó chỉ có tiếng Anh, vẫn được đánh dấu theo US-CC-001

#### AC-03: Dòng thiếu nghĩa

- **Given** dòng 3 của hội thoại ở Luyện tập thêm chưa có nghĩa tiếng Việt
- **When** trang hiện hội thoại cùng nghĩa tiếng Việt
- **Then** [CẦN XÁC NHẬN: dòng 3 chỉ hiện tiếng Anh, không để hàng trống; các dòng khác vẫn có nghĩa]

**Giới hạn:** bài đọc chỉ có bản dịch cả bài, chưa có nghĩa từng câu, nên story này chỉ áp dụng cho hội thoại.

**INVEST:** Testable cần xác nhận ở AC-01 (CH-01) và AC-03. Estimable và Small chờ đội phát triển.

## 4. Câu hỏi mở

Người trả lời: người phụ trách sản phẩm. Còn mở: CH-01, CH-02. CH-03, CH-04, CH-05 đã chốt theo đề xuất ngày 30/12/2026.

- **CH-01 (US-CC-003):** Nghĩa tiếng Việt ở Luyện tập thêm luôn hiện như hình, hay ẩn và chỉ hiện khi học sinh bật? Đề xuất: ẩn lúc đầu, để học sinh nghe tiếng Anh trước.
- **CH-02 (US-CC-002):** Có cần mốc giờ không, và dùng để làm gì? Hội thoại ngắn, mỗi dòng đã có nút nghe riêng. Đề xuất: để sau.
- **CH-03 (US-CC-001):** Khi dòng đang đọc nằm ngoài màn hình, trang có tự cuộn tới không? **Đã chốt:** có, ngừng cuộn khi học sinh tự cuộn (AC-09, AC-10).
- **CH-04 (US-CC-001/AC-08):** Khi không có giọng nào để đọc, học sinh nhận thông báo gì? **Đã chốt:** báo không phát được âm thanh và không đánh dấu dòng nào.
- **CH-05 (thiết kế):** Giữ màu vở và mực tím của SimBook hay làm nền tối như hình? **Đã chốt:** giữ màu SimBook, chỉ lấy cách chạy chữ.
