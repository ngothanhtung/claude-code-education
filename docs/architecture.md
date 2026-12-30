# Kiến trúc STEM Simulation Framework

Trạng thái: bản 0.3, Core có hệ do người học tự lắp và thao tác giữa lúc thí nghiệm đang chạy. Tài liệu này là chuẩn; khi mã nguồn và tài liệu khác nhau thì một trong hai phải được sửa trong cùng thay đổi.

## 1. Mục tiêu

Thêm một thí nghiệm mới chủ yếu là khai báo: chọn mô hình khoa học, số liệu, thông số cho chỉnh và đại lượng cần đo. Chỉ viết mã khi cần một mô hình hoặc một cách hiển thị chưa có.

Thứ tự ưu tiên khi phải đánh đổi: đúng khoa học, lặp lại được, dễ mở rộng, đẹp.

## 2. Các lớp

```
apps/web (React, p5, three, Babylon)      apps/api (NestJS)
        │  hiển thị, thao tác            │  lưu trữ, người dùng
        ▼                                ▼
packages/sim-physics, -chemistry packages/types
        │  mô hình khoa học
        ▼
packages/sim-core
   hợp đồng, runtime, đơn vị, schema
```

Phụ thuộc chỉ đi xuống. `sim-core` không biết React, thư viện đồ họa, NestJS hay cơ sở dữ liệu; `tsconfig` của nó bỏ thư viện DOM nên dùng nhầm API trình duyệt sẽ lỗi biên dịch.

## 3. Hợp đồng

| Khái niệm | Trong mã nguồn | Ghi chú |
| --- | --- | --- |
| ScientificModel | `DynamicModel`, `DirectModel`, `AssemblyModel` | Theo thời gian, giải trực tiếp, hoặc hệ tự lắp |
| SimulationParameter | `ParameterSpec` | Nhãn, đơn vị, khoảng, mặc định, vai trò |
| SimulationResult | `outputs`, `observe()`, `solve()` | Số kèm đơn vị đã khai |
| SimulationState | kiểu `S` của từng mô hình | Phải là JSON |
| ExperimentDefinition, SchemaValidator | `experimentSchema`, `loadExperiment()` | Báo mọi lỗi cùng lúc, kèm đường dẫn |
| Bàn lắp ráp | `Assembly`, `AssemblyAction`, `Workbench` | Mục 5 |
| Thao tác khi đang chạy | `ModelAction`, `sim.act()` | Mục 4 |
| Quy trình từng bước | `procedure`, `checkStep()` | Mục 5 |
| Lifecycle | `Simulation` | Mục 4 |
| EventBus | `sim.events` | Mỗi mô phỏng một kênh |
| UnitSystem | `convert()` | Từ chối phép đổi khác thứ nguyên |
| PluginRegistry | `ModelRegistry.use(plugin)` | Mỗi môn học một plugin |
| VersionManager | `satisfies()`, `schemaVersion` | Mục 7 |

### Quy tắc của mô hình

1. `initialize`, `step`, `observe`, `solve` là hàm thuần: không sửa đối số, không đọc đồng hồ, không gọi `Math.random`.
2. Trạng thái là JSON. Nhờ vậy ảnh chụp, phát lại và Web Worker dùng chung một cơ chế.
3. Mỗi thông số có vai trò. `initial` là điều kiện ban đầu, đổi thì phải chạy lại. `live` được đọc ở mỗi bước, đổi được khi đang chạy.
4. Nhiễu và ngẫu nhiên chỉ lấy từ `context.random`, có hạt giống.
5. Phần hiển thị không tự tính khoa học; nó chỉ vẽ `outputs`.

So với interface phác thảo ban đầu có ba điểm khác: thêm `observe` để tách trạng thái nội bộ khỏi đại lượng đo, thêm `context` cho ngẫu nhiên có hạt giống, và khoảng giá trị được khai báo thay vì viết tay trong `validate`.

## 4. Runtime

```
idle ──start──▶ running ◀──resume── paused
                  │  └────pause──────▲ │
                  ├──▶ finished        │
                  └──▶ stopped ◀───────┘
reset: từ mọi trạng thái về idle
```

Đồng hồ mô phỏng độc lập với đồng hồ hiển thị. Màn hình gọi `advance(giây thực)`; runtime tích lũy và tính các bước cố định, mặc định 1/120 giây. Thời gian mô phỏng luôn bằng số bước nhân bước thời gian nên không trôi.

Mỗi bước: áp dụng thay đổi thông số đến hạn, gọi `step`, kiểm tra kết quả hữu hạn, phát sự kiện, kiểm tra điều kiện kết thúc.

| Yêu cầu | Trạng thái |
| --- | --- |
| Start, Pause, Resume, Stop, Reset | Có |
| Bước cố định, đồng hồ riêng | Có; cùng kết quả ở 30, 60, 144 FPS |
| Time Scale | Có; chỉ đổi nhịp phát |
| Snapshot, khôi phục | Có |
| Record, Replay | Có; ghi thông số đầu, hạt giống, các lần đổi thông số và thao tác, không ghi từng khung hình |
| Tất định | Có, trong phạm vi nêu dưới |
| Seeded Random | Có |
| Event Scheduling | Có, cho thay đổi thông số |
| Web Worker | Chưa làm; hợp đồng đã sẵn sàng. Làm khi có mô hình tốn hơn khoảng 4 ms mỗi khung hình |
| Bước thời gian thích nghi | Chưa làm; mô hình có thể tự chia nhỏ bên trong `step` |

**Thao tác khi đang chạy.** Mô hình theo thời gian có thể khai báo `actions`: những việc xảy ra một lần tại một thời điểm, như thêm một giọt hay nhỏ chất chỉ thị. Mỗi thao tác có `apply(state, parameters, values)` là hàm thuần trả về trạng thái mới. Gọi bằng `sim.act(id, values)` khi đang chạy hoặc đang tạm dừng; bản ghi giữ lại bước xảy ra nên phát lại cho cùng kết quả. Việc kéo dài theo thời gian, như dòng chảy từ burette, thì dùng thông số `live`.

**Phạm vi tất định.** Cùng phiên bản mô hình, bước thời gian, hạt giống và chuỗi thao tác thì kết quả trùng từng bit trên cùng một engine JavaScript. Giữa các trình duyệt, `Math.sin`, `Math.exp`… có thể lệch ở chữ số cuối, nên khi so kết quả giữa hai thiết bị phải dùng dung sai.

**Khung hình dài.** Khi tab bị ẩn hoặc máy treo, phần thời gian vượt 0,25 giây bị bỏ thay vì tính bù.

## 5. Hệ tự lắp

Mô hình lắp ráp khai báo các loại linh kiện (đầu nối, thông số, đại lượng đo) và một hàm `solve(assembly)`. Người học quyết định có những linh kiện nào và nối ra sao.

- **Thao tác** là JSON, có năm loại: `add`, `remove`, `connect`, `disconnect`, `set`. Giao diện 2D hay 3D đều chỉ gửi thao tác; thao tác sai bị từ chối và bàn giữ nguyên.
- **`Workbench`** giữ trạng thái, hoàn tác, làm lại và bản ghi. Phát lại bằng `assemble(model, actions, initial)`.
- **`solve` phải trả lời được mọi cách lắp**, kể cả lắp dở hoặc lắp sai. Lắp sai là kết quả khoa học (`issues`), không phải lỗi chương trình; ví dụ đoản mạch.
- **Vị trí trên màn hình không nằm trong `Assembly`** vì không ảnh hưởng tới kết quả. Phần hiển thị giữ vị trí theo tên linh kiện, và ghép các lần di chuyển vào cùng một dòng thời gian hoàn tác với `Workbench`. Bản ghi phát lại của `Workbench` không gồm vị trí.

### Quy trình từng bước

`procedure` trong JSON là danh sách bước, dùng được cho hệ tự lắp và cho mô hình theo thời gian. Mỗi bước có `title`, `text`, `hint` và ít nhất một thứ để kiểm tra:

| Khai báo | Đạt khi |
| --- | --- |
| `goals: [{ label, relation, of }]` | Chỉ cho hệ tự lắp. Quan hệ do mô hình định nghĩa đúng với các linh kiện đó; `physics.circuit` có `series` và `parallel` |
| `goals: [{ label, parameters }]` | Các thông số đúng bằng giá trị đã cho |
| `goals: [{ label, read, min, max }]` | Số đo nằm trong khoảng |
| `question: { prompt, unit, read }` | Đáp số khớp số đo đang có trên bàn |
| `question: { prompt, unit, value }` | Đáp số khớp một số cho trước |

Số đo viết là `A1.I` với hệ tự lắp và `pH` với mô hình theo thời gian. `checkStep(step, bench, answer)` chấm và là hàm thuần; `bench` lấy từ `assemblyBench()` hoặc `simulationBench()`. Khi nạp, quy trình nhắc tới linh kiện, thông số, số đo hay quan hệ không có thật sẽ bị từ chối. Giao diện dùng chung là `apps/web/src/lab/ProcedurePanel.tsx`.

### Lưu bài đang làm

Bài gồm trạng thái bàn thí nghiệm và các bước đã đạt. `LabStore` (`apps/web/src/lab/storage.ts`) ghi mỗi thay đổi vào `localStorage` ngay, rồi gửi lên cơ sở dữ liệu sau 1,5 giây không có thay đổi mới, hoặc khi rời trang. API tắt hay mất mạng thì vẫn làm thí nghiệm được, bài được gửi lại sau.

- **API:** `GET` và `PUT /api/v1/labs/:experiment/progress` (`apps/api/src/labs`), bảng `lab_progress`, khóa là người học và thí nghiệm. Mỗi cặp chỉ giữ bản mới nhất.
- **Người học** là một mã ẩn danh do API cấp trong cookie `httpOnly`. Mã không gắn với tên hay email.
- **Mở trang:** trình duyệt đã có bài thì dùng bài đó và gửi phần chưa gửi; chưa có thì lấy từ API.
- **Nội dung bàn:** hệ tự lắp lưu chuỗi thao tác, mô hình theo thời gian lưu ảnh chụp. API lưu nguyên, không hiểu cấu trúc này.
- **Phiên bản:** kèm dấu vân tay của JSON thí nghiệm, nên sửa đề hay số liệu thì bài cũ hết hiệu lực.

Tài khoản học sinh (xem `docs/tinh-nang/nhat-ky/05-srs.md`) chưa gắn với bài thí nghiệm. Chưa có: mở bài ở máy khác, giáo viên xem kết quả, giới hạn số lần gửi, dọn bài ẩn danh cũ. Nhiều học sinh dùng chung một trình duyệt sẽ dùng chung một bài.

## 6. Kiểm định khoa học

Một mô hình chỉ được nhận khi có đủ:

1. Phương trình và phạm vi áp dụng ghi ngay trong mã nguồn.
2. So khớp nghiệm giải tích, hoặc định luật bảo toàn nếu không có nghiệm.
3. Kết quả không phụ thuộc đáng kể vào bước thời gian.
4. Kiểm tra ở biên của khoảng thông số.

| Mô hình | Đã kiểm định bằng |
| --- | --- |
| `physics.falling-body` | h(t) không cản; v(t) = v∞·tanh(gt/v∞) có cản; thời điểm chạm đất với ba bước thời gian; cơ năng |
| `physics.pendulum` | Chu kì đúng (trung bình cộng–nhân) tới góc 90°; năng lượng sau 60 giây |
| `physics.resistors-series`, `physics.resistors-parallel` | Định luật Ohm, tổng hiệu điện thế, cường độ, công suất |
| `physics.circuit` | Khớp hai mô hình điện trở ở trên; cầu Wheatstone giải tay; điện trở trong; 300 mạch ngẫu nhiên thỏa định luật nút và bảo toàn năng lượng |
| `chemistry.titration` | pH acid mạnh trước, tại, sau điểm tương đương; acid yếu lúc đầu, nửa điểm và điểm tương đương; trung hòa điện tích và pH tăng đều trên khoảng thông số; thể tích không phụ thuộc bước thời gian |

Điều 4 hiện mới được kiểm tra ở một số giá trị biên, chưa quét toàn bộ khoảng.

## 7. Phiên bản

- **Mô hình** theo semver. Kết quả tính thay đổi thì tăng phiên bản. Thí nghiệm yêu cầu một phiên bản và nhận bản tương thích theo quy tắc `^`. Phát lại đòi đúng phiên bản.
- **Schema thí nghiệm** dùng số nguyên `schemaVersion`. Khi có bản 2, viết hàm chuyển 1 → 2 trước khi đổi schema.

## 8. Ví dụ thí nghiệm

```json
{
  "schemaVersion": 1,
  "id": "con-lac-don",
  "title": "Con lắc đơn",
  "model": { "id": "physics.pendulum", "version": "1.0.0" },
  "parameters": { "L": { "value": 100, "unit": "cm" }, "angle0": { "value": 30 } },
  "controls": ["angle0", "L", "g", "b"],
  "outputs": ["t", "angle", "v", "h"],
  "run": { "duration": 30, "schedule": [{ "at": 10, "set": { "g": 1.6 } }] }
}
```

Thí nghiệm tự lắp, nạp bằng `loadAssemblyExperiment()`:

```json
{
  "schemaVersion": 1,
  "id": "mach-dien-tro",
  "title": "Mạch một điện trở",
  "model": { "id": "physics.circuit", "version": "1.0.0" },
  "components": [
    { "id": "N1", "type": "battery", "parameters": { "U": 6 }, "position": [400, 120] },
    { "id": "R1", "type": "resistor", "position": [400, 280] }
  ],
  "connections": [["N1.plus", "R1.a"], ["R1.b", "N1.minus"]],
  "palette": ["resistor", "ammeter"]
}
```

## 9. Lộ trình

| Bước | Điều kiện hoàn thành | Trạng thái |
| --- | --- | --- |
| 1. Kiến trúc và đặc tả | Tài liệu này | Bản 0.1 |
| 2. Simulation Core | Runtime, schema, đơn vị, registry có kiểm thử | Bản 0.3, có hệ tự lắp và thao tác khi đang chạy |
| 3. Scientific Modules | Mỗi môn Lý, Hóa, Toán có mô hình đã kiểm định | Vật lý: 5 mô hình; Hóa học: 1 mô hình |
| 4. Visualization và Interaction | Kéo thả thiết bị trong cảnh 3D, tách khỏi mô hình | Có hai phòng: mạch điện và chuẩn độ, đều có bàn 3D và hình phẳng |
| 5. Lab Player | Học sinh chạy thí nghiệm từ JSON, có quy trình từng bước | Có cho cả hai loại mô hình; tiến độ lưu vào cơ sở dữ liệu |
| 6. Backend | Lưu thí nghiệm, bản ghi, người dùng | Có API danh mục bài học, bài đang làm, tài khoản và nhật ký luyện đề, thi thử |
| 7. Lab Editor và AI Builder | Tạo thí nghiệm không cần lập trình | Chưa |

## 10. Quyết định đã chốt

**Bài học dùng p5 và three.js; phòng thí nghiệm ảo dùng Babylon.js** (26/12/2026). Bài học cần tải nhẹ và cảnh nhỏ. Phòng thí nghiệm cần cầm nắm, va chạm và nhiều thiết bị, là những thứ Babylon.js có sẵn. Ba nguyên tắc:

1. Mỗi trang chỉ tải một thư viện 3D. Phòng thí nghiệm có đường dẫn riêng.
2. Mọi số đo lấy từ Core. Bộ vật lý của Babylon.js (Havok) chỉ lo cầm, đặt và va chạm.
3. Mọi tương tác đi qua thao tác của Core, để hoàn tác, phát lại và chấm bài không phụ thuộc thư viện đồ họa.

Đường dẫn là `/phong-thi-nghiem/<phòng>/<thí nghiệm>`; danh sách ở `apps/web/src/lib/labs.ts`. `lab/LabRunner.tsx` chọn bàn thí nghiệm theo mô hình. Phần 3D dùng chung nằm trong `lab/scene/`: `LabScene` (engine, camera, đèn, bóng, vật liệu, nhãn, vòng vẽ) và `useLabScene` (gắn cảnh vào React). Mỗi phòng chia làm ba phần, ví dụ phòng mạch điện:

- `useCircuit.ts`: trạng thái, vị trí linh kiện và thao tác. Không biết hình được vẽ 2D hay 3D.
- `CircuitBoard.tsx` (SVG) và `Circuit3D.tsx` + `scene.ts` (Babylon.js): vẽ, và đổi con trỏ ra tọa độ bàn. Bản 2D cũng là đường dùng bằng bàn phím và là phương án khi máy không có WebGL.
- `CircuitPanel.tsx`: khay linh kiện và bảng chỉnh.

Cảnh 3D chỉ vẽ lại khi có thay đổi. Havok chưa được dùng: linh kiện trượt trên mặt bàn và bám lưới, nên việc không chồng lên nhau được giải bằng cách chọn ô trống gần nhất (`settle` trong `layout.ts`).

## 11. Quyết định còn mở

- **Python Scientific Service.** Chưa cần: các mô hình phổ thông chạy được trong trình duyệt. Xem lại khi có mô hình đòi Cantera hoặc SciPy.
- **Redis, S3.** Thêm khi bước 5–6 có nhu cầu cụ thể.
- **113 bài học hiện có.** Giữ nguyên. Khi một mô hình đã kiểm định trùng nội dung bài, bài đó có thể chuyển sang dùng Core.
