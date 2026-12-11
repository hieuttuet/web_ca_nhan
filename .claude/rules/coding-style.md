# Quy ước code

## Chung
- JavaScript thuần (ES2020+), **2 dấu cách**, **nháy đơn**, **có dấu chấm phẩy**. Đặt tên `camelCase` cho biến/hàm, `UPPER_SNAKE_CASE` cho hằng số. Bám theo style của file đang sửa.
- Comment và chuỗi hiển thị cho người dùng viết **tiếng Việt có dấu**. Tên biến và hàm viết tiếng Anh.
- Không thêm dependency mới, bundler, TypeScript hay framework UI nếu người dùng không yêu cầu.
- Giữ thay đổi tối thiểu. Các file lớn (`index.html`, template, `payment-qr-kit.js`, `hieuadmin/page.js`) phải sửa bằng chỉnh sửa cục bộ, không viết lại toàn bộ.
- Đặt tên thư mục và slug bằng `kebab-case` không dấu (`polaroid-date-ticket-3d`). `id` template dùng `snake_case` (`confess_polaroid_date_ticket_3d`). Route tiếng Việt cũng dùng `kebab-case` không dấu (`chinh-sach-bao-mat`).

## Next.js (`app/`, `components/`, `lib/`)
- Import bằng **đường dẫn tương đối** (không có alias `@/`). Riêng `lib/` dùng ESM `export`.
- Trang mặc định là server component. Chỉ thêm `'use client'` khi cần state hoặc sự kiện (như `hieuadmin/page.js`, `SupportCenterClient.js`).
- Style trong JSX viết **inline `style={{...}}`**. Dự án không dùng CSS module hay Tailwind.
- Thông tin doanh nghiệp, hotline, domain lấy từ `LEGAL_INFO` (`lib/legal-config.js`), không viết cứng.

## Template & trang tĩnh (HTML)
- HTML/CSS/JS thuần, `lang="vi"`. CSS để trong `./style.css`, JS inline cuối `<body>`.
- Script dùng chung nạp bằng **đường dẫn tương đối** `../../../shared/...` và `../../../templates-catalog.js` để chạy được cả qua `file://`.
- Tương thích pipeline obfuscate: hàm gọi từ `onclick="..."` phải khai báo top-level hoặc gắn `window.*`; không dùng `<script type="module">` inline; không có chuỗi `</script>` hay `<!--` thô trong JS.
- `<select>` trên nền tối: `color-scheme: dark;` + `option { background: #0f172a; color: #f8fafc; }`.

## Nội dung tiếng Việt
- Văn bản mặc định dùng danh xưng **trung tính** (`[Tên người nhận]`, `bạn`, `mình`, `chúng ta`), không viết cứng `anh`/`em`.
- **Cấm** dùng regex ngắn kiểu `.replace(/em/g, …)` (làm hỏng `xem`, `đêm`, `thêm`, `kỷ niệm`). Dùng token `{{receiver}}` / `{{sender}}`.
- Chữ vẽ trên Canvas/3D phải hiện đủ dấu và nét dưới (`g y p q`). Tên dài tự giảm `fontSize` theo `measureText`. Ưu tiên font `Dancing Script`, `Plus Jakarta Sans`, `Cinzel`.

## Kiểm tra trước khi báo xong
- JS: `node --check <file.js>`. Với script inline trong HTML, tách ra rồi kiểm tra bằng `new Function` / `vm.Script`.
- Catalog: `node -e "require('./templates-catalog.js'); console.log(globalThis.TEMPLATES_CATALOG.length)"`.
- Thay đổi phía Next.js hoặc pipeline: `npm run build`, sau đó `node scripts/sync-public.js` để `public/` trở lại bản chưa mã hóa.
- Thay đổi giao diện: xem trên trình duyệt ở Desktop (1280×800) và Mobile (390×844). Báo rõ nếu chưa kiểm tra được trên trình duyệt.
- Commit chỉ khi người dùng yêu cầu. Commit kèm cả nguồn lẫn bản sao `public/` tương ứng. Không commit `.env*`.
