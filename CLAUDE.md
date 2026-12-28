# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**SimBook** (Simulation Book; Vietnamese tagline "Vở mô phỏng") — product name used in page titles (`%s – SimBook`), the sidebar header and the home page. Don't rename the `vo-mo-phong:*` localStorage keys (saved calculator/periodic-table state would be lost).

Interactive simulations for Vietnamese classrooms, organised Grade → Subject → Topic → Lesson: Grade 5 Math (27 lessons in 10 topics following SGK Toán 5 Kết nối tri thức, from ôn tập phân số to thống kê, xác suất), Grade 9 Math (32 lessons, the 10 chapters of SGK Toán 9 KNTT, Bài 1–32), Grade 9 Physics (20 lessons, chapters 1–5 of KHTN 9 KNTT, Bài 2–17), Grade 9 Chemistry (18 lessons, chapters 6–10, Bài 18–35) Grade 9 Biology (16 lessons, chapters 11–14, Bài 36–51) and Grade 9 English (36 lessons, the 12 Units of Tiếng Anh 9 Global Success: vocabulary, pronunciation, grammar), built for teachers to project in class. Next.js 16 (App Router) + TypeScript + p5.js 1.x (2D scenes) + three.js / React Three Fiber (3D scenes, Toán 9). UI text is Vietnamese.

## Monorepo

pnpm 10 + Turborepo (structure follows the sibling project `efk`): `apps/web` (`@simbook/web`, Next.js), `apps/api` (`@simbook/api`, NestJS 12 + TypeORM 1.x + PostgreSQL 18), `packages/types` (`@simbook/types`, Zod schemas and DTO types), `packages/sim-core`, `packages/sim-physics` and `packages/sim-chemistry` (simulation framework, below). Use pnpm, not npm. **Every `src/…` and `public/…` path below, outside the API section, is relative to `apps/web/`.**

## Commands

Run from the repo root (Node ≥ 24.11, `.nvmrc` 26.13.1):

```bash
pnpm install
pnpm dev               # web :3000 + api :4000 (dev:web / dev:api for one)
pnpm build             # everything; web pages are statically prerendered
pnpm typecheck
pnpm test              # sim packages + API unit + e2e; API e2e needs Postgres and wipes simbook_test
pnpm infra:up          # Postgres on host port 5452 (docker compose); infra:down stops it
pnpm db:migrate        # apply migrations
pnpm db:seed           # load catalog.json (idempotent)
pnpm catalog:export    # regenerate catalog.json from the web registry; catalog:check verifies it
```

First run: `cp apps/api/.env.example apps/api/.env`, then `infra:up`, `db:migrate`, `db:seed`.

Single test (Vitest; sim packages and API only):

```bash
pnpm --filter @simbook/sim-physics exec vitest run src/circuit.spec.ts -t "<test name>"
pnpm --filter @simbook/api test:unit                      # no Postgres needed
pnpm --filter @simbook/api exec vitest run --config vitest.e2e.config.ts test/labs.e2e-spec.ts   # needs Postgres
```

There is no linter, and `apps/web` has no automated tests: check web changes with `pnpm typecheck`, `pnpm build` and by opening the page (projector width and 390px).

Turbo builds the `packages/*` dependencies first (`dependsOn: ^build`): packages are consumed from `dist`, so after editing one, rebuild it or run `pnpm dev` before running an app or a dependent package on its own.

**Vercel** (web only, no API; the user deploys by hand): Root Directory `apps/web`, Build Command `cd ../.. && pnpm turbo run build --filter=@simbook/web`, env `NEXT_PUBLIC_NO_API=1` (baked in at build time; API calls must be skipped when it is `1`). Vercel builds on Linux: import paths are case-sensitive.

## API (`apps/api`)

- ESM: relative imports end in `.js`; circular entity types use `Relation<>`; always give `@Column` an explicit type (tsx emits no decorator metadata). Env is validated with Zod in `src/config/env.ts` (`.env.example` → `.env`).
- Layout: one folder per domain (`catalog/`: entities, service, controller, module), `database/` (`entities.ts` and `migrations/index.ts` are central registries), `bootstrap.ts` = HTTP setup shared by `main.ts` and e2e tests.
- No accounts. `labs/`: `GET`/`PUT /labs/:experiment/progress` (table `lab_progress`, DTOs in `packages/types/src/lab.ts`), learner = anonymous uuid in the httpOnly cookie `simbook_learner`; never return that id in a response. Catalog endpoints are read-only: `GET /api/v1/health`, `/grades`, `/grades/:no/subjects/:slug`, `/lessons/:slug` (with exercises). Response types live in `packages/types/src/catalog.ts`; don't duplicate DTO shapes. No CORS: the web rewrites `/api/v1/*` to `API_INTERNAL_URL` (default `http://localhost:4000`, baked in at build time).
- **The web registry is the single source** (`apps/web/src/lib/lessons.ts` + each `exercises.ts`): after changing lessons or exercises run `pnpm catalog:export`, then `pnpm db:seed`. Never edit `apps/api/src/database/seeds/catalog.json` by hand; the seed deletes rows missing from it. The web calls the API only for lab progress and must keep working when the API is down.
- Schema changes only through migrations: edit the entity, from `apps/api`, with the dev DB fully migrated, run `pnpm migration:generate src/database/migrations/<Name>`, add the class to `migrations/index.ts`. An e2e test fails if entities and migrations differ.

## Simulation framework (`packages/sim-*`)

Spec and roadmap: `docs/architecture.md` (read it before changing contracts). Order of work: contracts → core → scientific modules → visualization → Lab Player → API → editor.

- `packages/sim-core` (`@simbook/sim-core`): pure TypeScript + Zod, `lib` without DOM; never import React, p5, three, NestJS here. Contracts (`model.ts`), fixed-step `Simulation` (lifecycle, schedule, snapshot, record/`replay`), `ModelRegistry`, units, seeded `Random`, `rk4`, `loadExperiment(json, registry)`. Learner-built systems: `assembly.ts` (`AssemblyModel.solve`, JSON `AssemblyAction`s, `Workbench` with undo/redo/record; screen positions stay in the view) and `loadAssemblyExperiment`.
- `packages/sim-physics`, `packages/sim-chemistry` (`chemistry.titration`): models only. One-off events during a run are `actions` (pure `apply`), called with `sim.act(id, values)` and replayed; continuous flows are `live` parameters. `initialize/step/observe` are pure, state is JSON, randomness only from `context.random`. Every parameter declares `role: 'initial' | 'live'`. Every model ships tests against an analytic solution or conservation law, and states its validity range in the doc comment. Changing results → bump `version`.
- `apps/web/src/lab`: internal `/playground` (not in the menu) running JSON experiments from `lab/experiments/*.json`; `lab/circuit/` = self-wired circuit bench (`physics.circuit`): `useCircuit` holds state and actions, `CircuitBoard` (SVG) and `Circuit3D` + `scene.ts` (Babylon) only draw and map the pointer to 800×500 board coordinates (`layout.ts` routes wires so they never look connected when they are not); `views.ts` maps model id → p5 drawing and must not compute physics.
- 3D: lessons use three.js; virtual labs use Babylon.js on their own routes (never both on one page, readings only from Core, interactions only through `AssemblyAction`s). Labs are listed in `lib/labs.ts` (sidebar footer link, breadcrumb, `/phong-thi-nghiem` index); routes `/phong-thi-nghiem/<lab>/<experiment slug = JSON id>`, one `[lab]/[experiment]` page → `lab/LabRunner.tsx` picks the bench by model; add an experiment to `lib/labs.ts` and `lab/catalog.ts`. Shared 3D base: `lab/scene/LabScene.ts` + `useLabScene.tsx` (subclass it for a new lab). Progress is saved by `LabStore` in `lab/storage.ts`: localStorage first (`simbook:lab:<id>:bench|steps|sent`), then `PUT` to the API; dropped when the JSON changes. Step-by-step tasks are the `procedure` array in the experiment JSON, graded by `checkStep(step, bench, answer)` in sim-core with `assemblyBench` or `simulationBench` (relations such as `series`/`parallel` come from the model) and shown by `lab/ProcedurePanel.tsx`. Import Babylon from deep paths (`@babylonjs/core/Meshes/mesh`), load the scene with `next/dynamic`, and add a bare `import '…'` for modules used only as types (e.g. `instancedMesh`), otherwise their side effects are dropped. Scenes render on demand and must respect `prefers-reduced-motion`.
- The lessons still use `useSimulation` + analytic formulas; they are not migrated.

## Lessons (routes)

| Route | Lesson |
| --- | --- |
| `/` | Grade picker: one card per lớp (level, subjects with their topics, lesson counts) linking to the class page |
| `/lop/[class]` | Subjects of one grade (`/lop/9`): grade tabs, then a compact book-style contents (`.book-toc`, always one full-width column, subjects stacked): per subject, one line per topic (number, title, dot leader, lesson count → topic page). Don't list lessons here |
| `/lop/[class]/[subject]` | One subject (`/lop/9/vat-ly`): numbered contents (`TopicIndex`, anchors to the sections), then `TopicSections`: one full-width section per topic, top to bottom in order (number from `topicNo(id)`: SGK chủ đề number for Toán 5, else 1, 2, 3…; title → topic page), one lesson per row (thumbnail left, number + title + rule text, arrow; the summary is only on the topic page). Don't go back to masonry columns: they scramble the order |
| `/lop/[class]/[subject]/chu-de/[topic]` | One topic (`/lop/9/vat-ly/chu-de/quang-hoc`; the `chu-de` segment is needed because a topic and a lesson can share a name, e.g. `vo-trai-dat`): sibling-topic tabs + lesson cards. Mismatched grade/subject/topic → 404 |
| `/lop/[class]/[subject]/on-tap`, `/on-tap/[exam]` | End-of-term review: Toán 5 has 36 exams (`de-1`…`de-36`, học kì 1), each Grade 9 subject has 10 (5 per term: `hoc-ki-1`, `hoc-ki-1-de-2`…`-de-5`, same for `hoc-ki-2`). See "Review exams" below |
| `/lop/5/toan/van-toc-quang-duong-thoi-gian` | Bài 1 – one car; choose the unknown (v, s or t); diagram split into hour chunks |
| `/lop/5/toan/gio-den-noi` | Bài 2 – departure/arrival time with a rest stop; analog clock + time line |
| `/lop/5/toan/hai-xe-chuyen-dong-nguoc-chieu` | Bài 3 – toward each other (tổng vận tốc); modes: same start / red car leaves first |
| `/lop/5/toan/hai-xe-chuyen-dong-cung-chieu` | Bài 4 – chase (hiệu vận tốc); modes: motorbike leaves first / same start with a gap |
| `/lop/5/toan/phan-so-thap-phan` | Ôn tập và bổ sung (SGK Bài 4) – fraction → decimal fraction |
| `/lop/5/toan/cong-tru-phan-so` | Ôn tập và bổ sung (Bài 6) – add / subtract fractions with different denominators |
| `/lop/5/toan/hon-so` | Ôn tập và bổ sung (Bài 7) – mixed numbers |
| `/lop/5/toan/khai-niem-so-thap-phan` | Số thập phân (Bài 10) – 100-square grids, place-value table, reading |
| `/lop/5/toan/so-sanh-so-thap-phan` | Số thập phân (Bài 11) – compare decimals |
| `/lop/5/toan/lam-tron-so-thap-phan` | Số thập phân (Bài 13) – rounding on a number line |
| `/lop/5/toan/doi-don-vi-do` | Đơn vị đo diện tích (Bài 12, 15, 16) – unit table; the comma slides by the digits of each column (ha → m² is 4) |
| `/lop/5/toan/cong-tru-so-thap-phan` | Phép tính (Bài 19, 20) – column addition / subtraction (`column.ts`) |
| `/lop/5/toan/nhan-so-thap-phan` | Phép tính (Bài 21) – product as an area of 1 dm² squares |
| `/lop/5/toan/chia-so-thap-phan` | Phép tính (Bài 22) – long division step by step (`divide.ts`) |
| `/lop/5/toan/nhan-chia-10-100-1000` | Phép tính (Bài 23) – × or : 10; 100; 1000 / 0,1; 0,01; 0,001 |
| `/lop/5/toan/dien-tich-tam-giac-hinh-thang` | Hình phẳng (Bài 25, 26) – triangle / trapezoid area via cut-and-rotate animation |
| `/lop/5/toan/hinh-tron` | Hình phẳng (Bài 27) – circle circumference (rolling) and area (16 sectors rearranged); given r or d |
| `/lop/5/toan/ti-so-phan-tram` | Tỉ số (Bài 36, 40) – ratio and percentage |
| `/lop/5/toan/ti-le-ban-do` | Tỉ số (Bài 37) – map scale, both directions |
| `/lop/5/toan/tim-hai-so-tong-hieu-ti` | Tỉ số (Bài 38, 39) – two numbers from sum / difference and ratio |
| `/lop/5/toan/gia-tri-phan-tram` | Tỉ số (Bài 41) – p% of a number, discount |
| `/lop/5/toan/don-vi-do-the-tich` | Thể tích (Bài 45–47) – m³, dm³, cm³ |
| `/lop/5/toan/dien-tich-xung-quanh-toan-phan` | Hình khối (Bài 49–51) – 3D box / cube unfolding into its net (`Scene.tsx`) |
| `/lop/5/toan/the-tich-hinh-hop` | Hình khối (Bài 52, 53) – cuboid / cube volume by stacking 1 cm³ cubes layer by layer |
| `/lop/5/toan/so-do-thoi-gian` | Chuyển động (Bài 56–58) – operations with time |
| `/lop/5/toan/bieu-do-hinh-quat-tron` | Thống kê (Bài 64) – pie chart |
| `/lop/5/toan/ti-so-lan-lap-lai` | Xác suất (Bài 65) – repeated random trials (`experiment.ts`) |
| `/lop/9/toan/khai-niem-he-phuong-trinh`, `giai-he-phuong-trinh`, `lap-he-phuong-trinh` | Toán 9 chương I (Bài 1–3) – systems of two linear equations on a coordinate plane, substitution / elimination, word problems |
| `/lop/9/toan/phuong-trinh-quy-ve-bac-nhat`, `bat-dang-thuc`, `bat-phuong-trinh-bac-nhat` | Toán 9 chương II (Bài 4–6) |
| `/lop/9/toan/can-bac-hai`, `khai-can-nhan-chia`, `bien-doi-can-thuc`, `can-bac-ba` | Toán 9 chương III (Bài 7–10) |
| `/lop/9/toan/ti-so-luong-giac`, `he-thuc-canh-goc` | Toán 9 chương IV (Bài 11, 12) |
| `/lop/9/toan/mo-dau-duong-tron`, `cung-va-day`, `do-dai-cung-hinh-quat`, `duong-thang-duong-tron`, `hai-duong-tron` | Toán 9 chương V (Bài 13–17) |
| `/lop/9/toan/ham-so-bac-hai`, `phuong-trinh-bac-hai`, `dinh-li-viete`, `lap-phuong-trinh` | Toán 9 chương VI (Bài 18–21) |
| `/lop/9/toan/tan-so-tuong-doi`, `tan-so-ghep-nhom` | Toán 9 chương VII (Bài 22–24) |
| `/lop/9/toan/khong-gian-mau`, `xac-suat-bien-co` | Toán 9 chương VIII (Bài 25, 26) |
| `/lop/9/toan/goc-noi-tiep`, `duong-tron-tam-giac`, `tu-giac-noi-tiep`, `da-giac-deu` | Toán 9 chương IX (Bài 27–30) |
| `/lop/9/toan/hinh-cau` | Toán 9 chương X (Bài 32) – sphere in 3D: 4 discs = surface, water = 2/3 of the cylinder |
| `/lop/9/toan/hinh-tru` | Toán 9 – cylinder in 3D: lateral surface unrolls into a rectangle (2πr × h), total area, volume, or water height from V |
| `/lop/9/toan/hinh-non` | Toán 9 – cone in 3D: right triangle sweeps the cone (l), lateral surface unrolls into a sector, total area, volume (3 cones fill 1 cylinder) |
| `/lop/9/vat-ly/dong-nang` | Lý 9 – kinetic energy: object (ball, iron ball, motorbike, car) pushes a wooden block; find Wđ, v or m (vehicles in km/h with conversion) |
| `/lop/9/vat-ly/the-nang` | Lý 9 – gravitational potential energy: pulley lifts an object; find Wt, h, m, or compare two reference levels (floor vs table) |
| `/lop/9/vat-ly/co-nang` | Lý 9 – free fall; Wt/Wđ/W bars; energy at point M (conservation) |
| `/lop/9/vat-ly/cong-co-hoc` | Lý 9 – mechanical work: pull (A = F × s), lift (A = P × h) or find the force |
| `/lop/9/vat-ly/cong-suat` | Lý 9 – power: two cranes lifting in parallel; work vs power |
| `/lop/9/vat-ly/nha-may-thuy-dien` | Lý 9 – hydropower: Wt → Wđ → điện năng with efficiency |
| `/lop/9/vat-ly/khuc-xa-anh-sang` | Lý 9 – refraction at a flat boundary (water/glass/diamond, both directions) |
| `/lop/9/vat-ly/phan-xa-toan-phan` | Lý 9 – total internal reflection; boundary or optical-fibre view |
| `/lop/9/vat-ly/lang-kinh` | Lý 9 – prism ray tracing; monochromatic deviation or white-light dispersion |
| `/lop/9/vat-ly/thau-kinh` | Lý 9 – converging/diverging lens image construction; d', h' via similar triangles (SGK method, no 1/f formula) |
| `/lop/9/vat-ly/do-tieu-cu` | Lý 9 (Bài 9) – optical bench: sharp image equal to the object (d = d' = 2f), mean of three measurements |
| `/lop/9/vat-ly/kinh-lup` | Lý 9 (Bài 10) – magnifier G = 25 : f; find f from a real image k times as tall (old URL `kinh-lup-do-tieu-cu` redirects here) |
| `/lop/9/vat-ly/tac-dung-dong-dien-xoay-chieu` | Lý 9 (Bài 15) – AC: electric kettle (heating time with H), two opposite LEDs lighting in turn |
| `/lop/9/vat-ly/vong-nang-luong` | Lý 9 (Bài 16) – energy cycle from the Sun; electricity from coal, oil, gas |
| `/lop/9/vat-ly/nang-luong-tai-tao` | Lý 9 (Bài 17) – rooftop solar panels; wind turbine (Wđ of the air through the rotor each second) |
| `/lop/9/vat-ly/dien-tro-dinh-luat-om` | Lý 9 – Ohm's law circuit + I–U graph; find I, find R, or R = ρ × l : S (material, mm² → m²) |
| `/lop/9/vat-ly/mach-noi-tiep-song-song` | Lý 9 – two resistors in series (voltmeters U₁, U₂) or parallel (branch ammeters I₁, I₂) |
| `/lop/9/vat-ly/cong-suat-dien` | Lý 9 – lamp rating 𝒫 = U × I: find I and R from the rating, or 𝒫 and R from the ammeter |
| `/lop/9/vat-ly/dien-nang` | Lý 9 – electric energy A = 𝒫 × t (kWh) for a household appliance; meter + electricity bill |
| `/lop/9/vat-ly/cam-ung-dien-tu` | Lý 9 – magnet in/out of a coil with galvanometer; or AC generator with i(t) sine graph (f = n, 2 reversals per turn) |
| `/lop/9/hoa-hoc/tinh-chat-kim-loai` | Hóa 9 (Bài 18) – metal + O₂ / Cl₂ (gas jar, deflagrating spoon) or + acid (H₂ collected over water); m product, V gas |
| `/lop/9/hoa-hoc/day-hoat-dong-hoa-hoc` | Hóa 9 (Bài 19) – activity series; metal strip in acid/salt solution, displacement or no reaction |
| `/lop/9/hoa-hoc/tach-kim-loai-hop-kim` | Hóa 9 (Bài 20) – blast furnace (Fe₂O₃ + CO), Al₂O₃ electrolysis with efficiency, brass + HCl → % Zn |
| `/lop/9/hoa-hoc/kim-loai-va-phi-kim` | Hóa 9 (Bài 21) – burn S, C, P, Na, Ca in O₂, oxide + water, litmus red (acid) / blue (base) |
| `/lop/9/hoa-hoc/hop-chat-huu-co` | Hóa 9 (Bài 22) – ball-and-stick molecule built atom by atom; % mass, or molecular formula from % and M |
| `/lop/9/hoa-hoc/alkane` | Hóa 9 (Bài 23) – combustion or chlorination of CH₄…C₄H₁₀ as an animated molecule equation + mol bars |
| `/lop/9/hoa-hoc/alkene` | Hóa 9 (Bài 24) – bromine water decolourised, CH₄/C₂H₄ mixture, combustion, polymerisation to PE |
| `/lop/9/hoa-hoc/nguon-nhien-lieu` | Hóa 9 (Bài 25) – fuel stove: heat released, fuel needed to heat water (efficiency), CO₂ emitted |
| `/lop/9/hoa-hoc/ethylic-alcohol` | Hóa 9 (Bài 26) – combustion, + Na → H₂, độ cồn (graduated cylinder, D = 0,8 g/mL), glucose fermentation with H |
| `/lop/9/hoa-hoc/acetic-acid` | Hóa 9 (Bài 27) – + NaOH, + Mg/Zn, + Na₂CO₃, esterification (⇌, H₂SO₄ đặc) with H |
| `/lop/9/hoa-hoc/lipid` | Hóa 9 (Bài 28) – saponification of tristearin/tripalmitin/triolein; mass conservation to find m fat |
| `/lop/9/hoa-hoc/glucose-saccharose` | Hóa 9 (Bài 29) – silver mirror, fermentation, saccharose hydrolysis (glucose + fructose), photosynthesis |
| `/lop/9/hoa-hoc/tinh-bot-cellulose` | Hóa 9 (Bài 30) – hydrolysis / ethanol from gạo, ngô, sắn, mùn cưa (flow diagram, % content, H); photosynthesis of starch |
| `/lop/9/hoa-hoc/protein` | Hóa 9 (Bài 31) – % N in glycine/alanine, peptide hydrolysis (Gly-Gly, Gly-Gly-Gly), daily protein needs |
| `/lop/9/hoa-hoc/polymer` | Hóa 9 (Bài 32) – PE/PVC/PS: degree of polymerisation, mass with H, % element; monomers linking into a chain |
| `/lop/9/hoa-hoc/vo-trai-dat` | Hóa 9 (Bài 33) – crust composition bars; % metal in hematite, magnetite, bauxite, pyrite, calcite; metal in ore |
| `/lop/9/hoa-hoc/da-voi-silicate` | Hóa 9 (Bài 34) – lime kiln (CaCO₃ → CaO + CO₂), slaking, glass (SiO₂ + Na₂CO₃); tấn proportions with H |
| `/bang-tuan-hoan` | Tiện ích – full-page periodic table (sidebar, new tab): colour by họ / kim loại–phi kim / nguyên tử khối, highlight same group or period, `?z=26` deep link, molar mass, 3D |
| `/phong-thi-nghiem`, `/phong-thi-nghiem/[lab]/[experiment]` | Virtual labs (Babylon.js) with step-by-step tasks checked by the machine: `mach-dien` (`mach-den`, `mach-tu-noi`; 3D bench / schematic of the same circuit) and `chuan-do` (`chuan-do-giam-an`; vinegar + NaOH titration, the volume is never shown as a number: students read the burette scale) |
| `/may-tinh` | Tiện ích – full-page scientific calculator (sidebar, new tab): big keys, full 20-item history beside it |
| `/lop/9/hoa-hoc/nhien-lieu-hoa-thach` | Hóa 9 (Bài 35) – carbon cycle diagram; CO₂ from petrol (octane) and coal, trees needed to absorb CO₂ |
| `/lop/9/sinh-hoc/khai-quat-di-truyen-hoc`, `quy-luat-mendel`, `nucleic-acid-gene`, `tai-ban-phien-ma`, `dich-ma`, `dot-bien-gene` | Sinh 9 chương 11 (Bài 36–41) – alleles and gametes, Punnett squares, base pairing, replication / transcription, translation with the codon table, gene mutation |
| `/lop/9/sinh-hoc/nhiem-sac-the`, `nguyen-phan-giam-phan`, `nst-gioi-tinh`, `di-truyen-lien-ket`, `dot-bien-nst` | Sinh 9 chương 12 (Bài 42–46) – karyotype, mitosis / meiosis by phase, sex determination, linkage in fruit flies, chromosome mutation |
| `/lop/9/sinh-hoc/di-truyen-nguoi`, `cong-nghe-di-truyen` | Sinh 9 chương 13 (Bài 47, 48) – recessive disease or Down syndrome by maternal age; insulin gene in bacteria or DNA gel comparison |
| `/lop/9/sinh-hoc/chon-loc`, `co-che-tien-hoa`, `su-song-trai-dat` | Sinh 9 chương 14 (Bài 49–51) – natural / artificial selection, allele frequency, Earth history on a 24-hour clock |
| `/lop/9/tieng-anh/unit-<1…12>-tu-vung`, `-phat-am`, `-ngu-phap` | Tiếng Anh 9 – topic = Unit (`unit-1`…`unit-12`): vocabulary (15 words + fill-in), pronunciation (sound columns, word stress, rhythm, intonation), grammar (sentence transformed step by step) |

**URL template: `/lop/<số>/<môn>/<bài>`**, e.g. `/lop/9/vat-ly/thau-kinh` (theory, or the simulation when the lesson has no theory) and `/lop/9/vat-ly/thau-kinh/mo-phong` (simulation). All route segments are Vietnamese slugs. Old URLs redirect through `lib/redirects.ts` (`/thau-kinh`, `/thau-kinh/mo-phong`, the split-lesson slugs, `/classes/9/subjects/vat-ly/…`); used by `next.config.ts`.

## Web architecture (`apps/web`)

```
src/
  app/                    routes; each lesson page.tsx only sets metadata and renders its Lesson
    fonts.ts              exactly two fonts for every grade (vietnamese subset): Be Vietnam Pro (--font-ui: UI, problem text, canvas) and Noto Serif (--font-book: SGK-style notebook, Cần nhớ, subject titles, Vietnamese text inside formulas)
    shadcn.css            Tailwind v4 WITHOUT preflight (theme + utilities layers only, `@source "../"`) + shadcn theme vars mapped to the mực tím palette (`--muted` is taken by globals.css → shadcn's muted bg is `--surface-muted`) + a scoped mini-preflight only for shadcn slots (sidebar, sheet, dropdown, tooltip, site-header) + `[hidden]` rule; imports shadcn-variants.css (copy of shadcn/tailwind.css: `data-active`, `data-open`… custom variants — without it `data-active="false"` counts as active). Imported before globals.css
    globals.css           the whole design system (tokens in :root, lesson + index page styles)
  lib/
    lessons.ts            GRADES → SUBJECTS → TOPICS → LESSONS registry; trailOf(slug) gives grade/subject/topic; `lib/locate.ts` = locate(path) + neighbours(slug); URL segments are `lop/` + `GRADES[].no`, `SUBJECTS[].slug`, lesson `slug` (topic pages: `chu-de/<topic id>`); build links only with `classHref`, `subjectHref`, `topicHref`, `lessonHref`, `simulationHref` (breadcrumb and sidebar use them); single source for index, nav (same-topic lessons), titles, topic intro
    chem.ts               Hóa học: ATOMIC masses, molarMass, ce() (TeX formula), cu() (Unicode subscripts for canvas), eqTex/eqUni, displacement/combine/combustion balancers, ACTIVITY series, solution-line builders (molFromMass, molFromVolume, molRatio, massOf, volumeOf), N4/f4/e4 number format, VM = 24,79
    genetics.ts           Sinh học: complement, transcribe, translate (codon table), gametes, cross, dominant, tally, reduceRatio, TRAITS, SPECIES (2n)
    crystals.ts           generated XYZ coordinates for structures PubChem lacks: metal lattices (bcc/fcc/hcp with real lattice constants, METAL_LATTICE), diamond/silicon, graphite (1,42 Å, layers 3,35 Å), NaCl rock salt, noble-gas atoms, diatomic H₂/F₂; nearest-neighbour distances verified against experiment
    molecules3d.ts        MOL3D catalog for Molecule3D: file id → name, formula, note (what to notice: tứ diện, phẳng, thẳng hàng, nối α/β, liên kết peptide). SDF files in public/molecules/ (PubChem 3D, offline)
    elements.ts           periodic table data: 118 ELEMENTS (Z, symbol, IUPAC name as in KNTT, IUPAC mass, radio flag, period/group/fRow from Z, category kim loại/phi kim/khí hiếm as in SGK, plus `family` for colouring: kiềm, kiềm thổ, chuyển tiếp, sau chuyển tiếp, lanthan, actini, á kim, phi kim, halogen, khí hiếm, chưa rõ tính chất — FAMILY_NAME; colours as CSS vars `--fam`/`--fam-line` on `.ptable .fam-*`), calcMass (SGK-rounded: H 1, Cl 35,5, Cu 64 — single source for chem.ts ATOMIC), VALENCE, shells (Z ≤ 20), groupName (IA…VIIIA), formulaMass (parentheses, hydrates CuSO4.5H2O, Vietnamese error messages)
    media.ts              refractive indices (nước/thủy tinh/kim cương), refractionAngle, criticalAngle
    format.ts             Vietnamese number/time formatting (fmt, fmtG, hm, clockStr, isExact, round2, niceLength…)
    calc.ts               scientific calculator engine: token list (one token per key, DEL removes "sin("), own recursive-descent parser (no eval), deg/rad, implicit ×, auto-close ')', Ans/M, ᴇ (×10ⁿ); show() formats VN-style (comma, 10 000, a × 10ⁿ outside 10⁻³…10¹⁰), toFraction() for S⇔D; CalcError 'Lỗi cú pháp'/'Lỗi toán'
    tex.ts                LaTeX builders: N (1{,}2, 10\,000), NS, T (\text), U "(km/h)", u, UN (m² → \text{m}^2), B (blank), H, D (degrees), SCI (a × 10^n), eq, ap
    draw/                 p5 drawing helpers – pure functions taking the p5 instance `p`
      colors.ts           COL (mirrors CSS tokens – keep in sync); `COL.track` = bar/box background, `COL.inkLine` = faint line (--ink-line). No hex literals for these in sketches
      scene.ts            road background + drawPaper (grid paper), road ticks, badges, tags, brackets, labelBox, segments
      geometry.ts         Pt, rotate, poly, dashedPoly, rightAngle, phase/ease/lerp, caption, formulaLine, TINT, `arrowHead(p, tipX, tipY, angle, col, size, half)` and `arrow(p, x1, y1, tipX, tipY, col, { weight, head, k })` (k 0..1 draws progressively) — every canvas arrow uses these, never a hand-made `p.triangle`
      energy.ts           Năng lượng cơ học: energyBars (vertical Wt/Wđ/W bar chart: track, coloured bar, negative below the 0 line, name under, value in a labelBox) — the-nang, co-nang
      optics.ts           vector math, refract/reflect, ray–segment hits, drawRay, angleArc, normalLine, drawBoundary (shared refraction scene)
      lens.ts             thin-lens computeImage/describeImage, drawLensDiagram (two special rays + image), drawLens, arrowUp
      circuit.ts          SGK circuit symbols: wire, flow/flowOffset (charge dots, speed ∝ I), resistor, battery, meter (A/V), lamp, switchK, node; draw wires + flow first, components after (white fill cuts the wire)
      vehicles.ts         drawCar, drawMoto (Cub-style underbone, no brand marks)
      lab.ts              chemistry glassware: testTube, beaker, gasJar, bubbles, flame, burner, litmus, amountBar, mix/withAlpha colours
      fx.ts               realistic lab effects (stateless, time-based particles): glassBeaker (thickness, highlight), liquid (gradient + meniscus), metalStrip (metallic gradient), fizz (bubbles nucleate on the metal, rise faster, pop at the surface; rate ∝ activity), deposit (crystals grow bottom-up, flakes settle), pits (acid corrosion), contactShadow (soft elliptical floor shadow, fades with lift), shadedSphere (3D ball: radial shading, floor bounce light, soft + sharp highlight, rotating seam via `spin`; `metal` for iron balls). Every ball in the năng lượng cơ học lessons (dong-nang, the-nang, co-nang) uses shadedSphere + contactShadow (pass the height above the floor as `lift`); new lessons with balls should too. Used by day-hoat-dong-hoa-hoc; roll out to other lab scenes the same way
      reaction.ts         chemistry scenes shared by lessons: drawReactionScene (animated equation + mol bars), reactionBars, drawFlow (process boxes raw → product with labelled arrows)
      organic.ts          drawOrganic: molecule built atom by atom + % mass bars (hợp chất hữu cơ, protein)
      bio.ts              Sinh học: strand (nucleotides), helix, chromosome, cell, karyotype, punnett, flower, pea, person, fly, shareBar, gridSpots
      molecule.ts         ball-and-stick MOLECULES (alkanes, alkenes, ethanol, acetic acid, small inorganic), drawMolecule (atom-by-atom progress), drawReaction (animated equation, coefficients)
  hooks/useExercises.ts   useExercises: 5 preset exercises per lesson: params, current (null = teacher changed numbers), pick, edit(patch) with optional fix(), setForm(patch) = change the dạng đề but stay on the same bài tập (`base` = last picked); useParams(initial, fix?) → { params, edit } for lessons without presets (Toán 5)
  hooks/useSimulation.ts  sim clock (rAF), run/pause/reset, auto-reveal on finish, Space/R shortcuts, playback speed; `resetOn: params` rewinds during render whenever the params object changes
  components/
    LessonLayout.tsx      page skeleton (CSS grid areas): left = Đề bài + canvas + readout, then Bài giải below; right = Điều chỉnh panel (playback buttons, parameter radios, sliders; Bài tập and Dạng đề are in the sidebar) then Cần nhớ. Mobile order: stage → controls → notebook → rules
    Scene3D.tsx           3D counterpart of SimCanvas (R3F Canvas, `frameloop="demand"`, own OrbitControls from three/examples — no drei): drag to rotate, +/− buttons, wheel scrolls the page, `caption` above the picture, WebGL fallback text. Visible area at the origin ≈ 11 × 7 units
    Shapes3D.tsx          3D building blocks: Segment, Curve, Ring, Disc, Surface (parametric, memoised `at(u, v)`), Solid, Label3D (sprite, `anchor`), C3D colours, fitScale (cm → scene units), smooth/mix/clamp01
    SimCanvas.tsx         p5 instance mode, loaded client-side; calls the latest `draw` every frame
    Controls.tsx          Num, RangeField, DecimalField (comma decimals), Segmented (mode/rate radios), PlaybackControls (+ PlayLabels: build with `playLabels(start, resume?, again?)` — "Tạm dừng" is shared; presets DRIVE_LABELS Toán 5 chuyển động, LIGHT_LABELS quang học, REACT_LABELS "Cho phản ứng" Hóa học, START_LABELS "Bắt đầu"), Readout
    Tex.tsx               KaTeX renderer: <Tex src/> and <Rich text="chữ $công thức$"/>; macros \blank, \chiaTH (lớp 5 ":"), \chia (cấp 2: every render runs `fracify` from `lib/tex-frac.ts`, turning `a \times b \chia c` into `\frac{a \times b}{c}`: numerator = the whole product before \chia, denominator = one factor after it, outer parentheses dropped; `hasFrac(src)`)
    Notebook.tsx          Notebook, Rules, and solution-line primitives: Step (string with $…$), Calc (tex), Summary (Tóm tắt/Giải), ConvLine, MinutesLine, Answer
    Catalog.tsx           shared catalog blocks: CatalogHead (title/intro), Tabs (grade or topic pills), LessonCards, TopicIndex + TopicSections (subject page), Arrow, TeacherTip
    Molecule3D.tsx        rotatable 3D molecules (3Dmol.js, BSD-3, dynamic import so only chemistry pages load it). Props: `files` (chips), `value` (follows the lesson selector, e.g. alkane → propane), `groups` (side-by-side comparison of 2–4 molecules, cameras linked with linkViewer). Ball-and-stick (double/triple bonds) or space-filling; element letters stuck to each sphere: depth-tested labels (`inFront: false`) re-placed on every render via `setViewChangeCallback` at atom + radius × view direction (inverse of the view quaternion), so they follow the atom when rotating and hide behind nearer atoms (H letters omitted above 30 atoms, no letters on big lattices); plus a CPK colour legend, a full-name label on hover and click-to-pin (touch boards); `.mol3d-hover` live text repeats the pointed element, auto-spin, +/−; zoom scales with atom count; mouse wheel scrolls the page. Transparent viewer background (`.mol3d-view` paints a soft radial gradient); colour legend only when ≥ 2 elements; optional `title` / `actions` slots replace the "Mô hình 3D" heading (the periodic-table 3D panel uses them for an element tile + close button, panel tinted with the element's family colour `fam-*`). Placed via LessonLayout `media` prop (below the readout); hide it when it would give away the answer (hop-chat-huu-co "tìm công thức")
    ChemSteps.tsx         Hóa học notebook solutions: StoichSolution (n = m : M or V : 24,79 → PTHH → ratio → H% on products → m, V, Đáp số) with computeStoich + stoichReadout(st, show, givenName, nameOf?) (Số mol + two Khối lượng/Thể tích cells); MassSolution (industrial tấn/kg proportion: % content → equation → "cứ … tạo ra …" → H%) with computeMass; options: cond, reversible, equation override, eqLabel, given/lead
    Calculator.tsx        floating "Máy tính" popup (SHIFT second functions, memory, history, keyboard input, draggable, persisted in localStorage); open state lives in `tools-context.tsx` (ToolsProvider in app/layout.tsx mounts both popups once, lazily via next/dynamic; `useTool(id)`, `TOOLS` labels/icons), LessonLayout shows the quick toggles when the subject has `calculator: true` (Vật lý 9, Hóa học 9) / `periodicTable: true`. Both floating toggles live in `.tool-dock` (bottom-right flex row) as icon-only round buttons `<ToolToggle tool="calculator" />` (lucide CalculatorIcon / Grid3x3Icon, name in a shadcn Tooltip + aria-label, "Đóng …" while open); the focused popup is raised above the other. Root class `.calculator` (not `.calc`, which is the notebook formula line). Its root has `data-own-keys` so useSimulation ignores Space/R typed into it
    BohrModel.tsx         SGK Rutherford–Bohr atom (SVG): nucleus +Z, electrons on concentric shells (Z ≤ 20, slow rotation off under prefers-reduced-motion); Z > 20 draws only the shell count
    PeriodicTable.tsx     floating "Bảng tuần hoàn" popup for subjects with `periodicTable: true` (Hóa học 9): 18-group grid + lanthan/actini rows, detail card in the empty space above the B groups, search (symbol/name/Z), category filter, arrow-key navigation, molar-mass calculator; layout: detail panel on the LEFT (BohrModel 200px, p/n, stacked label/value info, actions; stacks above the table below 1100px), 18-group grid on the right with the family colour legend placed in the empty block above groups 3–12; "Xem đơn chất 3D" (solidOf: molecules, diamond vs graphite, metal lattices, noble gases) and "Xem 3D" next to M for catalogued formulas (view3dOfFormula; same-formula isomers open as a comparison) in a Molecule3D panel inside the popup; same drag/Esc/`data-own-keys` behaviour as Calculator; persists Z + formula in localStorage
    LessonSidebar.tsx     the "open lesson" panel of the sidebar (flat, no tree): exercise numbers 1…5 + dạng đề. Sidebar only provides an empty `LessonSlot`; LessonLayout fills it with `<LessonPanel>` through a portal (no state sync). Collapsed sidebar keeps the 1…5 column. `LessonTag` next to "Đề bài" ("Bài tập 3 · Thể tích") reopens the sidebar when it is collapsed / on mobile
    nav-subject.tsx       lessons of the current subject, two levels only: topic (collapsible) → lesson
    subject-switcher.tsx  dropdown at the top of the sidebar: change subject, grouped by grade; subject-icons.tsx = SUBJECT_ICON
    site-header.tsx       sticky top bar on every page: sidebar trigger, the ONLY breadcrumb (Lớp › Môn › Chủ đề › Bài, from `lib/locate.ts`), previous / next lesson of the subject
    LessonTabs.tsx        Lý thuyết | Mô phỏng và bài tập under the lesson title (lessons with theory)
    topic-icons.tsx       TOPIC_ICON (lucide), shared by sidebar and Catalog
    app-sidebar.tsx       site-wide sidebar (shadcn/ui sidebar, `collapsible="icon"`, mounted in app/layout.tsx inside TooltipProvider → SidebarProvider → LessonSlotProvider; open by default, starts collapsed below 1200px; Ctrl/⌘+B). Top to bottom: logo + accent-insensitive lesson search (Enter opens first hit), SubjectSwitcher, LessonSlot (open lesson), NavSubject; on home / grade pages NavMain (nav-main.tsx: grade → subjects) instead; footer = ToolItem links to the full-page tools `/bang-tuan-hoan`, `/may-tinh` (target _blank; route group `app/(cong-cu)/`), rendered by the same components with `page` (no title bar/drag/Esc, `is-page` CSS). The floating `.tool-dock` buttons in lessons still open the popups. Header/content/footer carry `data-own-keys`. Menu rule: each kind of navigation lives in one place (where am I = top bar, theory/simulation = tabs, what to do = sidebar); don't add a second breadcrumb or lesson-chip row
    ui/                   shadcn/ui generated components (style radix-nova, components.json); edit sparingly (SidebarInset was changed to a div)
    LessonThumbs.tsx
  app/lop/9/vat-ly/(quang-hoc)/<slug>/page.tsx   real folders for grade/subject, route group for the topic (not in the URL)
  lessons/<lop>/<mon>/<chu-de>/<slug>/   e.g. lessons/lop-5/toan/chuyen-dong/gio-den-noi/
    Lesson.tsx            'use client': params state (exports `Params`), derived math, problem text, solution JSX, readout items
    sketch.ts             draw<Name>(p, scene) – stateless drawing from a plain scene object
    exercises.ts          Vật lý 9: `EXERCISES: Params[]`, the 5 preset exercises (data only)
```

### Review exams (`/on-tap`)

- `lib/exams.ts` = registry (slug, title, minutes, `examHref`, `reviewHref`; safe for client code); content in `src/exams/` is imported only by Server Components through `examData(exam)`, so a page ships just its own exam. Not part of the API catalog.
- `lib/quiz.ts` = types and pure grading. Kinds: `chon` (4 options), `dung-sai` (statements), `dien` (blanks: numbers accept `1,5`, `1.5`, `1 050`; `chon` = pick a sign; `lech` = tolerance). Points per question come from `diem[kind]`, split evenly over its parts.
- Grade 9 files: đề 1 of each term in `exams/toan-9-hk1.ts`…, đề 2–5 in `exams/lop-9/<môn>-hk<1|2>.ts` (array of `dethi`); slugs come from `termSlug` in `lib/exams.ts` (keep `hoc-ki-1`/`hoc-ki-2`: saved answers use them), the list page groups by `term`. Each exam: 16 `chon` + 3 `dungSai` + 5 `ngan` = 10 points. Write the correct option FIRST; `dethi(seed, …)` shuffles, so never mention option letters in explanations. TeX in `R` templates, chemical formulas in prose with Unicode subscripts. Recompute every answer independently before committing. Term split follows the SGK order (Toán Bài 1–17 / 18–32, Lý 2–10 / 11–17, Hóa 18–25 / 26–35, Sinh 36–41 / 42–51).
- `toan-5.json` + `public/exams/toan-5/` come from the teacher's Word file of 36 exams (credit in `REVIEW['toan-5'].source`, keep it); it also has `bai` (essays with `giai` lines, no auto grading).
- **Phương pháp giải (Toán 5):** every question and essay has `pp`, a list of ids from `src/exams/phuong-phap-5.ts` (general rules in Toán 5 wording, written once; `"b:hinh-thang"` = only for part b), resolved to text on the server in `exams/index.ts`. Questions also have `giai` (Cách làm for that exact question) or, for `dung-sai`, a `vi` reason per statement. "Đáp án đúng" (the author's answer key, in `src/exams/toan-5-dap-an.json` → `da`: keep the author's approach and wording from the Word file, but fix typos and mistakes), "Xem cách giải" and "Phương pháp giải" are buttons in their own panel at the bottom of the right column (`.quiz-help`) that open `quiz/HelpDialog.tsx` (native `<dialog>` styled as a bottom sheet); the question card keeps only question, answers and verdict. Opening them does not count as answering; both are hidden during a running trial. Essay lines like `a) 24,8 × 3,5 = 86,8` get the column layout and spoken steps automatically (`lib/dat-tinh.ts` + `quiz/DatTinh.tsx`). `revision` ignores `pp`, `giai`, `vi`, `da`, so editing them keeps saved answers. Recompute every equality when editing.
- **Grade 9 answers and methods:** `exams/index.ts` adds `da` with `answerKey(q)` (lib/quiz) and `pp` from `exams/phuong-phap-9.ts`, one entry per lesson slug, looked up by the question's `bai`; so a new Grade 9 lesson needs an entry there, and questions never list method ids. `ten` is plain text (no `$…$`), `cach` may contain TeX. No essays in Grade 9.
- `components/quiz/`: `useQuiz` (practice and timed trial kept apart, saved in `simbook:on-tap:<subject>:<slug>`, dropped when `revision` changes), `Quiz`, `QuestionView`, `ExamList`. Sidebar group "Ôn tập" = `NavReview`. The question grid, topic filter and reset/submit buttons in the right column are shadcn `Button` / `Select` (32px, 8 per row); state colours stay in globals.css (`.quiz-cell.is-ok`…). New shadcn components used outside the sidebar need their `data-slot` added to the mini-preflight in shadcn.css.

### Conventions

- **File names:** React component files (and `Lesson.tsx`) are PascalCase — `Controls.tsx`, `Notebook.tsx`, `Catalog.tsx`, `LessonLayout.tsx`; hooks are camelCase `useX.ts`; every other module (helpers, data, sketches, exercises) is lowercase/kebab-case — `format.ts`, `sketch.ts`, `exercises.ts`, `units.ts`; folders are lowercase kebab-case (Next.js route groups `(lop-9)` included). The macOS file system ignores case: rename with `git mv -f` (or via a temp name) and check imports with `pnpm typecheck`.

- **Bài tập (Vật lý 9, every lesson):** one theory per lesson (động năng, thế năng, cơ năng, công, công suất… are separate lessons) and exactly 5 preset exercises in `exercises.ts` next to the lesson (`EXERCISES: Params[]`, `Params` exported from Lesson.tsx) (mix the "Dạng đề" variants, include unit conversions, keep values inside slider ranges, avoid identical answers). Use `const ex = useExercises(EXERCISES, fix?)`, `q = ex.params`, `useSimulation({ …, resetOn: ex.params })`, change numbers with `ex.edit(patch)` (no local `update` helper, no manual `sim.reset()`), and pass `exercises={ex}` to LessonLayout, which renders the Bài 1…5 picker in the sidebar and the tag next to "Đề bài" ("Bài tập N" or "Số liệu tự đặt").

- **Theory pages:** a lesson has theory when its slug is in `lib/lesson-theory.ts` (definition, formulas, example). Then `<slug>/page.tsx` renders `LessonTheoryPage` and the simulation moves to `<slug>/mo-phong/page.tsx`; without theory, `<slug>/page.tsx` is the simulation. Add the entry and both pages together.

- **Folder layout (grade → subject → topic):** lesson code lives in `src/lessons/<grade id>/<subject slug>/<topic id>/<slug>/` (e.g. `src/lessons/lop-9/vat-ly/quang-hoc/thau-kinh/`), pages in `src/app/lop/<no>/<subject slug>/(<topic id>)/<slug>/page.tsx` (URL `/lop/<no>/<subject slug>/<slug>`). Folder names must match the ids in `lessons.ts`; if a lesson moves topic, move both folders.
- **Toán 9 (Bài 1–32):** shared helpers `lib/alg.ts` (fractions `q`/`qTex`, polynomials `lin`/`quad`/`sum`, `surd`, `roots`; `uni()` turns simple TeX into canvas text), `lib/draw/math9.ts` (coordinate plane, `graph`, `legend`, circles, angles, number axis, table, `halo` = text with a white outline when it lies on lines), `lib/draw/quadratic.ts`, `lib/stats9.ts` (fixed-seed shuffle), thumbnails in `thumbs-toan-9.tsx`. `ParamField` (Controls) binds a slider to `ex.params[k]`. `Answer lead="Vậy …"` replaces "Đáp số:" with a concluding sentence; `Summary split` puts each given on its own line.
- **`sgk` and chapter numbers:** every lesson has `sgk` (KNTT; checked in 12/2026 against public tables of contents, KHTN 9 and Toán 9 were not among the books revised in 2026). `topicNo` follows the SGK chapter: Hóa học 9 is chapters 6–10 and Sinh học 9 chapters 11–14 of KHTN 9 (`SGK_TOPIC_NO`). Bài 1 has no lesson.
- **Sinh học 9 (Bài 36–51):** same layout/exercise rules as Vật lý. Genetics logic only in `lib/genetics.ts`, drawings in `lib/draw/bio.ts`; red = from the mother, teal = from the father (`CHR`), base colours `BASE_COL`. Terms follow KNTT (gene, allele, nucleotide, NST). `SeqField` = validated nucleotide input, `CodonTable` goes in `media`. Put labels outside `$…$` before a `\\chia` (otherwise they land in the numerator). Reference data not in SGK (Down syndrome rates by maternal age, dates in `su-song-trai-dat/events.ts`) is approximate and must be stated in the problem text. Random counts use a fixed seed.
- **Tiếng Anh 9:** follows the book map of Global Success (the single national series from 2026-2027); all sentences are our own. Lessons are data only: `exercises.ts` (flat strings, 5 per lesson, correct option FIRST, shuffled by content), `notes.ts` (`RULES`, and `WORDS` for vocabulary), and a thin `Lesson.tsx` using `SentenceLesson` or `SoundLesson` from `components/english/EnglishLesson.tsx`. The markup (`*new<old*`, `^clue^`, `~dropped~`, `note || sentence`, `'stressed-syl-la-ble`) is documented and parsed in `lib/english.ts`; drawings in `lib/draw/english.ts`; thumbnails in `thumbs-anh-9.tsx`. The canvas shows the first line before playing, so it must never contain the answer. IPA is British. `Speak` uses the device's own English voice (hidden when there is none). The subject has no review exams yet: `REVIEW` / exam `DATA` are partial and the review links hide themselves.
- **Adding a lesson**: add an entry to `LESSONS` (with its `topic`; add a topic/subject/grade first if new), a thumbnail in `LessonThumbs.tsx`, the page under the matching `src/app` folder, and `Lesson.tsx`, `sketch.ts` (+ `exercises.ts` for Vật lý) in the matching `src/lessons/...` folder. Sidebar, breadcrumb, previous/next and index update automatically. Then run `pnpm catalog:export` for the API.
- **State flow**: Lesson owns params (`useExercises` or, without presets, `useParams`); pass them as `useSimulation({ resetOn })` so any change rewinds the simulation automatically. Normalisation rules (snap distance, đáy bé < đáy lớn…) go in a module-level `fix(q)` passed to the hook. `sim.t` is in the lesson's own unit: hours (motion), minutes (gio-den-noi), animation steps (measurement lessons: unit-column hops, cut/rotate phases 0..N, or number of cubes placed). Measurement lessons pass `playLabels` so the play button says what happens ("Dời dấu phẩy", "Cắt ghép hình"…). Sketches receive everything they need in one scene object — no React or globals inside `sketch.ts`.
- **3D lessons (Toán 9):** `Scene.tsx` replaces `sketch.ts`; Lesson loads it with `next/dynamic` (`ssr: false`, so three.js only loads there) and passes `scene={<Scene … />}` to LessonLayout instead of `draw` + `canvasLabel`. Scenes are stateless, driven by `sim.t`; unrolling must stay isometric (lengths preserved). Use 3D only when the lesson needs space. Areas/volumes keep the exact multiple of π and round only the last step (`80π ≈ 251,33`), except a non-exact slant height l, rounded to 2 decimals and reused.
- **Canvas** is drawn at a fixed 800×500 (`W`, `H`) and scaled by CSS. Pages are full width (no max-width on `.workspace`, `.masthead`, `.sheet`); the canvas width is capped at `(100dvh − 220px) × 1,6` (min 480px) so the whole scene fits on a projector screen; `.lesson-list` goes to 2+ columns from 1280px, the control column is 420px from 1600px. Positions are measured from vehicle noses (`CAR_HALF`, `MOTO_HALF`) so road ticks, vehicles, diagram bars and the meet point C stay aligned.
- **Solutions** follow SGK notebook style. For non-terminating times, round t to 2 decimals and reuse that rounded value in later steps (as students would), marking approximations with ≈ / "khoảng".
- **p5 fonts**: p5 wraps font names containing spaces in quotes, so `SimCanvas` passes only the first family from `uiFont.style.fontFamily`.
- **Tailwind/shadcn:** Tailwind classes are used only in shadcn components (sidebar); lesson pages keep plain CSS in globals.css. globals.css resets (`* {margin:0…}`, `:focus-visible`) live in `@layer base` so Tailwind utilities can override them; any other unlayered globals rule beats Tailwind utilities, so don't style bare `button`/`a`. Add components from `apps/web` with `pnpm dlx shadcn@latest add <name>`.
- p5 is pinned to **1.x** (`p5@^1.11`); 2.x changed shape/text APIs used throughout `lib/draw`.
- Design: Vietnamese school notebook (vở ô li) + purple ink (mực tím). Red = car A / ô tô, teal = car B / xe máy; each has a draw color and a darker text color for contrast.
- Giờ đến nơi: the distance slider snaps to multiples of v/4 so travel time is always a multiple of 15 minutes.
- **Toán 5 follows SGK (Kết nối tri thức):** topics are the SGK chủ đề; each lesson has `sgk: 'Bài …'` in `lessons.ts` (`sgkOf(slug)`, shown above the title; `'Mở rộng'` = not an SGK lesson, the two hai-xe lessons). Problems are our own, never copied from the book. Speed is `km/h`. Numbers are grouped from 4 digits (1 000) and decimals handled as strings with `lib/num5.ts` (`f5`, `N5`, `S5`, `FR`, `readDecimal`…). Canvas helpers: `lib/draw/primary.ts` (tape, pie, number line, brace…); thumbnails: `thumbs-toan-5.tsx`. Every lesson added since 12/2026 has 5 exercises in `exercises.ts`; the 8 oldest still use `useParams`.
- Exercise params may be strings, numbers, booleans or number arrays (`exerciseParamsSchema` in `packages/types`); anything else breaks the API seed.
- Đổi đơn vị: conversions are done on digit strings (`lessons/lop-5/toan/don-vi-dien-tich/doi-don-vi-do/units.ts`), never floats. Area units are km², ha, m², dm², cm², mm² (no dam², hm²).
- Products with 3,14 are cleaned with `Math.round(x * 1e4) / 1e4` and shown with `fmt(x, 4)` so exact answers like 19,625 are not rounded away.
- Physics solutions start with `<Summary given find />` (Tóm tắt → Giải), use g = 10 (P = 10 · m), "·" for multiplication in formulas, 𝒫 for power, and `fmtG` for numbers ≥ 10 000 (space-grouped).
- Physics `sim.t` units: seconds (fall, cranes) or animation phases (optics: 0..2 or 0..3). Optics lessons use `LIGHT_LABELS` ("Chiếu tia sáng"…). Điện học: phases 0..2 (close switch, then graph/result), days (điện năng), or magnet phases 0..3 (in, hold, out); keep meter readings clear of the top caption (y ≈ 34), i.e. meters at y ≥ 100 with readings above.
- **Hóa học 9:** same layout/exercise rules as Vật lý (5 exercises in `exercises.ts`, `Summary` → Giải, calculator on). Gas volumes at đkc: $V = n \times 24{,}79$ (L), never 22,4. Element/compound names follow KNTT IUPAC spelling (sodium, iron, sulfur, ethylene, acetic acid…). Formulas in TeX only via `ce('Al2(SO4)3')`, on canvas via `cu()`; balance equations with the `chem.ts` helpers instead of hand-writing coefficients. Mole ratios are written `n_B = n_A \\times kB \\chia kA` (rendered as a fraction like every cấp 2 division). Exact results keep up to 4 decimals (3,7185 L); approximate ones round to 2 with ≈ (`N4`, `f4`, `e4`). Industrial problems (lò cao, điện phân, trùng hợp) use the tấn mass proportion with efficiency `× H : 100`.
- **3D molecules:** add a file with `curl "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/<name>/SDF?record_type=3d"`, keep it up to the `M  END` line + `$$$$`, save as `public/molecules/<name>.sdf`, then add it to `MOL3D` in `lib/molecules3d.ts` and pass `media={<Molecule3D files={[…]} value={…} groups={[…]} />}`. Use explicit ring forms for sugars (beta-D-glucopyranose, beta-D-fructofuranose); PubChem has no 3D for very flexible molecules (tristearin, stearic acid). Canvas (p5) scenes stay 2D.
- **Hóa học lessons** reuse shared scenes instead of a local sketch where possible: equation-type lessons use `drawReactionScene` + `reactionBars`, process lessons `drawFlow`; write a `sketch.ts` only for a genuinely different picture (lò nung, chu trình carbon…). Solutions use `StoichSolution` / `MassSolution`; never put two subscripts on one symbol (`m_{X}\,(\text{lí thuyết})`, not `m_{X}_\text{…}`) and use `\xrightleftharpoons` (not `\overset`) so lines stay one ô li row. Same formula on both sides (glucose + fructose) → pass an `equation` override. Reference data that is not in SGK (protein in food, CO₂ per tree, heats of combustion) must be stated in the problem text.
- Lens maths: ảnh d' and h' are derived with similar triangles exactly as in SGK KHTN 9 (no lens formula in the written solution); `computeImage` is the single source for both drawing and solution.
- Prism dispersion uses exaggerated indices (1,47 → 1,56) so the spectrum is visible; the readout says so.
- **Formulas are LaTeX (KaTeX)** everywhere in solutions, "Cần nhớ" rules and index rule chips. `Calc` takes a `tex` string; `Step`, `Answer` items and rule `text` accept prose with `$…$`. Build TeX with `lib/tex.ts` helpers: decimal comma must be `{,}`, thousands `\,`, Vietnamese words/units always in `\text{}` (rendered in Noto Serif because KaTeX fonts lack Vietnamese diacritics). Blanks before reveal: `B(show, tex)` → `\blank`.
- **Operators (Vietnamese convention):** multiplication is always × (`\\times`, also for implicit products: write `m \\times h`, never `mh` or `\\cdot`; SGK juxtapositions such as $\\rho \\frac{l}{S}$ may be written as in SGK in theory pages). Division: **cấp 1 (lớp 5) writes ":"** with `\\chiaTH`; **cấp 2 (lớp 9) writes a fraction bar** — keep writing `\\chia` in lesson code (`\\mathscr{P} = A \\chia t`, `OA' = OA \\times OF' \\chia (OA - OF')`), `Tex` renders it as `\\frac` automatically; write `a \\times b \\chia (c + d)` with parentheses around a compound denominator, and points/segments adjacent (`\\chia OA`). Canvas (plain text) labels in lớp 9 use "/" (`G = 25/f`). On-screen separators use "và", not "/". Units in parentheses `U('km/giờ')`; upright subscripts `W_\\text{đ}`, `i_\\text{th}`; power `\\mathscr{P}`; degrees `D(a)`.
- In template literals remember `\\` for one TeX backslash; in plain single-quoted strings too. Avoid shell heredocs with many backslashes (use the Edit tool).
- Canvas (p5) labels stay plain Unicode text; LaTeX is only in the DOM.
- Typography is identical for cấp I and cấp II: don't add per-grade fonts. Notebook text 18px Noto Serif; KaTeX scaled 1.08em to match its x-height.
- **Control naming (all lessons):** the problem variant ("Dạng đề", or `legend: 'Cần tìm'`) is not a Segmented: pass `forms={formChoice({ options, value, onChange: (v) => ex.setForm({ … }) })}` to LessonLayout and it appears in the sidebar under the open Bài; other selectors stay in `mode` as `<Segmented>` and are named after the parameter (Môi trường, Chiều truyền, Đại lượng, Đề cho…). Optics lessons use the shared `LIGHT_LABELS` ("Chiếu tia sáng"); other lessons may use an action verb that matches their animation.
- **Notebook ô li grid (globals.css "VỞ Ô LI"):** every line in `.solution` is exactly one row `--row: 40px` (4 li × 10px), font 20px; the bold rule sits at `--base: 27px` where the 20px Noto Serif baseline falls (measured 27.5px). Never add margins/padding in px that aren't multiples of 40 inside the notebook, and keep formulas inline (no `\dfrac`, no display math) so lines stay one row tall — except cấp 2 fractions: `Step`/`Calc` lines containing a fraction get class `has-frac` (exactly 2 rows, 80px) and render in `\displaystyle`. Calc lines indent one big square (40px); the red margin is on a vertical rule (`--margin-x`). If you change the notebook font or size, re-measure the baseline (probe span with `vertical-align: baseline`) and update `--base`.
