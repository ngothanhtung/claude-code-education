# SimBook – Vở mô phỏng

Mô phỏng tương tác cho lớp học Việt Nam (Toán, Vật lý, Hóa học, Sinh học).

Monorepo pnpm + Turborepo:

| Thư mục | Nội dung |
| --- | --- |
| `apps/web` | Web: Next.js 16, p5.js, three.js |
| `apps/api` | API: NestJS 12, TypeORM, PostgreSQL 18 |
| `packages/types` | Schema Zod và kiểu dữ liệu dùng chung cho web và API |
| `packages/sim-core` | Simulation Core: hợp đồng mô hình, đồng hồ, phát lại, đơn vị |
| `packages/sim-physics` | Mô hình vật lý, kiểm định bằng nghiệm giải tích |
| `packages/sim-chemistry` | Mô hình hóa học: chuẩn độ acid yếu bằng base mạnh |
| `scripts` | Xuất danh mục bài học từ web sang API |

Kiến trúc và lộ trình: [docs/architecture.md](docs/architecture.md).

## Chạy lần đầu

Cần Node 24.11 trở lên (`nvm use` chọn 26.13), pnpm 10 (`corepack enable`) và Docker.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm infra:up      # Postgres, cổng 5452
pnpm db:migrate    # tạo bảng
pnpm db:seed       # nạp lớp, môn, chủ đề, bài học, bài tập
pnpm dev           # web http://localhost:3000, API http://localhost:4000/api/v1
```

Web chạy được khi không có API: `pnpm dev:web`.

## Lệnh thường dùng

| Lệnh | Tác dụng |
| --- | --- |
| `pnpm build`, `pnpm typecheck` | Build, kiểm tra kiểu mọi gói |
| `pnpm test` | Kiểm thử các gói mô phỏng và API; API cần Postgres, xóa trắng `simbook_test` mỗi lần chạy |
| `pnpm --filter @simbook/api test:unit` | Kiểm thử không cần Postgres |
| `pnpm catalog:export` | Cập nhật `catalog.json` sau khi sửa bài học, rồi chạy `pnpm db:seed` |
| `pnpm infra:down` | Tắt Postgres, giữ dữ liệu |

## Đưa web lên Firebase Hosting

Bản này chỉ có web, dạng file tĩnh, không có API: bài làm lưu trong trình duyệt của từng máy.

```bash
npm install -g firebase-tools   # nếu chưa có
firebase login                  # một lần
pnpm build:static               # tạo apps/web/out và firebase.json
pnpm preview:static             # xem thử: http://localhost:5010
pnpm deploy:web                 # build lại rồi đưa lên mạng
```

`firebase.json` do `scripts/export-firebase.ts` sinh ra, không sửa bằng tay. Mã dự án nằm ở `.firebaserc`.

## API

| Đường dẫn | Trả về |
| --- | --- |
| `GET /api/v1/health` | Tình trạng API và cơ sở dữ liệu |
| `GET /api/v1/grades` | Các lớp và môn học |
| `GET /api/v1/grades/9/subjects/vat-ly` | Một môn: chủ đề và bài học |
| `GET /api/v1/lessons/thau-kinh` | Một bài học kèm bài tập |
| `GET`, `PUT /api/v1/labs/:experiment/progress` | Bài đang làm ở phòng thí nghiệm, theo mã ẩn danh trong cookie |

## Thêm migration

```bash
cd apps/api
pnpm migration:run                                          # CSDL phải đang ở bản mới nhất
pnpm migration:generate src/database/migrations/<Ten>
# rồi thêm class vào src/database/migrations/index.ts
```
