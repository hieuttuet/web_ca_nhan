# Kiến trúc & Tech Stack

## Tech stack
- **Next.js 15 (App Router), React 19, JavaScript thuần**: không TypeScript, không ESLint/Prettier, không test framework.
- Next.js chỉ lo: API (`app/api/*/route.js`), trang pháp lý/hỗ trợ, trang admin, link chia sẻ `/q/[orderCode]` và trả trang chủ qua `app/route.js`.
- **Mỗi template quà tặng là trang HTML/CSS/JS thuần** (Vanilla, không bundler). Đồ họa dùng **Three.js r128 qua CDN cdnjs** và Canvas 2D. Có thể dùng thêm MediaPipe Hands, DeviceMotion hoặc Web Audio.
- **Supabase**: Postgres + Storage bucket `gift-photos`. Server gọi **REST trực tiếp bằng `fetch`** kèm `SUPABASE_SERVICE_ROLE_KEY`, không dùng `@supabase/supabase-js`.
- **Thanh toán**: VietQR (`img.vietqr.io`), xác nhận tự động bằng webhook SePay.
- **Hosting**: Vercel, cron trong `vercel.json`. Dự phòng: Cloudflare Workers qua OpenNext (`wrangler.jsonc`, `cloudflare-worker.js`, xem README). Code phía server phải chạy được cả hai nơi: không đọc file bằng `fs` lúc chạy (ngoài `app/route.js` đã có xử lý riêng), không dùng `runtime = 'edge'`.
- Build-time: `terser` và `javascript-obfuscator` (chỉ dùng trong `scripts/sync-public.js`).

## Cấu trúc thư mục
| Đường dẫn | Vai trò |
|---|---|
| `index.html` | Trang chủ: catalog, Studio, thanh toán. Đây là file nguồn (~3.700 dòng) |
| `templates-catalog.js` | Registry: `EVENT_CATEGORIES` và các mảng `*_TEMPLATES` → `TEMPLATES_CATALOG`, `TEMPLATES_BY_CATEGORY`. Gắn lên `window` và `globalThis` nên cả server (`import '../../../templates-catalog.js'`) lẫn client đều dùng được |
| `templates/<sự-kiện>/<slug>/` | Một template: `index.html` + `style.css` (+ `assets/`, `models/` `.glb`). Sự kiện: `confess`, `anniversary`, `birthday`, `valentine`, `women`, `mensday`, `holiday` |
| `templates/_starter-template/` | Khung tối thiểu (xem lưu ý trong `templates.md`) |
| `shared/payment-qr-kit.js` | SDK `PaymentQrKit`: gói, tip, VietQR, đơn chờ, thiệp QR, upload/nén ảnh, chế độ người nhận và sửa sau mua |
| `shared/audio-policy-kit.js` | `AudioPolicyKit`: chen van âm lượng tổng vào mọi Web Audio/`<audio>`, pill mở khóa autoplay, tự tắt tiếng khi mở Studio |
| `shared/tiktok-mode.js` | Nút quay TikTok `📹`, chế độ `?preview=1`, ẩn `.creator-only` ở chế độ người nhận |
| `shared/sample-photos/` | Ảnh mẫu |
| `public/` | **Bản sao sinh tự động** của `templates/`, `shared/`, `templates-catalog.js`, `index.html` (→ `home.html`), không nằm trong git. Chỉ `public/favicon.png` là file thật |
| `app/api/` | API: `create-order`, `check-order`, `update-order`, `delete-order`, `sepay-webhook`, `cleanup-pending`, `download-qr`, `og` (edge), `reviews`, `ideas`, `submit-complaint`, `admin/{orders,complaints,reviews}` |
| `app/q/[orderCode]/` | Trang chia sẻ quà (OG metadata), dẫn tới template kèm `?id=` |
| `app/hieuadmin/` | Trang admin (client component) |
| `app/ho-tro/`, `app/ho-tro-truc-tuyen/`, `app/chinh-sach-*/`, `app/dieu-khoan-dich-vu/`, `app/dieu-kien-cung-cap-dich-vu/` | Trang hỗ trợ & pháp lý (server component, dùng `components/LegalPageLayout.js`). Danh sách và thứ tự theo hồ sơ Bộ Công Thương nằm ở `POLICY_LINKS` (`lib/legal-config.js`); địa chỉ cũ được chuyển hướng trong `next.config.mjs` |
| `lib/` | `order-utils.js` (gói, edit token, hết hạn, upload ảnh), `admin-auth.js`, `cleanup-pending.js`, `legal-config.js` (thông tin pháp lý tập trung) |
| `scripts/sync-public.js` | Đồng bộ nguồn → `public/`, kèm bảo vệ khi build |
| `supabase_schema.sql` | Bảng `orders`, `complaints`, `reviews`, `feature_ideas` |
| `.agents/rules/3d-visual.md` | Quy chuẩn đồ họa 3D, HUD và PaymentQrKit chi tiết |

## Thư mục `public/`
- `npm run dev` (predev) và `node scripts/sync-public.js` **xóa rồi copy lại** `public/templates`, `public/shared`, `public/templates-catalog.js`, `public/home.html` ở dạng nguyên bản.
- `npm run build` (prebuild), cờ `--protect` hoặc `SYNC_PROTECT=1` làm thêm các bước: tách `<script>` inline ra `_s<N>.min.js`, xóa comment, minify, obfuscate JS, chèn domain lock và chặn F12.
- Các bản sao trong `public/` nằm trong `.gitignore` (từ 12/2026): Vercel tự sinh lại khi chạy `npm run build`. Sau `npm run build` ở local, chạy `node scripts/sync-public.js` nếu muốn test tĩnh bằng bản chưa mã hóa; không cần làm gì trước khi commit.
- Không bao giờ sửa tay file trong 4 mục trên của `public/`. `public/favicon.png` thì là file thật.

## Luồng đơn hàng
1. Template gọi `PaymentQrKit.createOrderAndPay(...)` → `POST /api/create-order`.
2. Server tính tiền: **giá gốc trong `templates-catalog.js` theo `templateId`** (làm tròn nghìn, dự phòng `PRICE_VND`), cộng phụ phí gói (`1m` +0, `6m` +20k, `1y` +30k, `lifetime` +50k, xem `lib/order-utils.js`), cộng tip. Mã đơn có dạng `LOVE<base36 time><3 ký tự>`. Server cũng sinh `editToken` (8 ký tự, chỉ lưu bản hash) và upload ảnh data URL lên Storage.
3. SePay → `POST /api/sepay-webhook`: tìm `LOVE[A-Z0-9]{4,14}` trong nội dung chuyển khoản, kiểm tra số tiền ≥ `amount`, rồi đặt `PAID` và tính `expiresAt` theo gói.
4. Client poll `GET /api/check-order?code=`. Người nhận mở `/q/<code>` hoặc `<template>?id=<code>`. Người mua sửa lại qua `?id=…&edit_token=…` (tối đa 3 lần) → `POST /api/update-order`.
5. Cron `GET /api/cleanup-pending` (03:00 UTC) dọn đơn `PENDING` cũ. `create-order` cũng tự dọn tối đa 5 đơn mỗi lần.
- Thông tin riêng (gói, hạn, hash token) nằm trong `payload._meta` và **phải được lọc bằng `stripPrivateOrderMeta`** trước khi trả cho người nhận.

## Biến môi trường
`BANK_ID`, `ACCOUNT_NO`, `ACCOUNT_NAME`, `PRICE_VND`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SEPAY_API_KEY`, `ADMIN_PASSWORD`, `CRON_SECRET`; khi build thêm `ALLOWED_DOMAINS`, `NEXT_PUBLIC_SITE_URL`, `SITE_URL`, `STRICT_DOMAIN_LOCK`. Không đọc hay in giá trị trong `.env`.
