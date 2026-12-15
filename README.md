# Web Cá Nhân Hóa — Quà Tặng Số 3D

Website bán **thiệp/quà tặng số cá nhân hóa** (tỏ tình, kỷ niệm, sinh nhật, Valentine, 8/3 & 20/10, 19/11, Lễ Tết & Noel). Khách chọn mẫu, nhập tên – lời chúc – ảnh, thanh toán qua **VietQR**, hệ thống tự xác nhận qua webhook **SePay** và trả về một đường link riêng để gửi người nhận.

- **Framework**: Next.js 15 (App Router), React 19, chỉ dùng cho API, trang chính sách, trang admin và route chia sẻ.
- **Giao diện mẫu**: mỗi template là một file HTML tĩnh độc lập (Canvas / Three.js / CSS 3D).
- **Dữ liệu**: Supabase (PostgreSQL), gọi qua REST bằng service role key, không dùng SDK.
- **Triển khai**: Vercel (kèm cron dọn đơn chờ hằng ngày).

## Bắt Đầu Nhanh

Yêu cầu: Node.js 18+.

```bash
npm install
# Tạo file .env.local theo bảng "Biến Môi Trường" bên dưới
npm run dev        # http://localhost:3000
```

| Lệnh | Việc làm |
|---|---|
| `npm run dev` | Đồng bộ nguồn vào `public/` (bản gốc, chưa mã hóa) rồi chạy `next dev` ở cổng 3000 |
| `npm run build` | Đồng bộ + **bảo vệ** `public/` (minify, obfuscate, domain lock) rồi `next build` |
| `npm start` | Chạy bản build production ở cổng 3000 |
| `node scripts/sync-public.js --protect --verbose` | Chạy riêng bước bảo vệ để kiểm tra kết quả |

Không có Supabase vẫn xem được trang chủ và các template; chỉ các API tạo/kiểm tra đơn sẽ lỗi.

## Cấu Trúc Thư Mục

```
index.html               Trang chủ (catalog, tạo thiệp, thanh toán): file nguồn
templates-catalog.js     Danh mục sự kiện & mẫu: id, giá, engineUrl, preset… (dùng chung client + server)
templates/<sự-kiện>/<mẫu>/index.html   Từng template quà tặng (+ assets/, models/ nếu có)
templates/_starter-template/           Khung mẫu để bắt đầu template mới
shared/                  Script dùng chung: payment-qr-kit.js (VietQR), audio-policy-kit.js (âm thanh), tiktok-mode.js, ảnh mẫu
public/                  ⚠️ Sinh tự động từ các mục trên, KHÔNG sửa trực tiếp, không commit (đã .gitignore)
app/
  route.js               Phục vụ trang chủ (/)
  api/…                  API đơn hàng, thanh toán, đánh giá, khiếu nại, admin
  q/[orderCode]/         Link chia sẻ quà theo mã đơn (kèm OG preview)
  hieuadmin/             Trang quản trị
  ho-tro/, chinh-sach-*/, dieu-khoan-dich-vu/, …   Trung tâm hỗ trợ & trang pháp lý
components/, lib/        Layout trang pháp lý, auth admin, tiện ích đơn hàng, cấu hình pháp lý
scripts/sync-public.js   Đồng bộ + bảo vệ mã nguồn vào public/
supabase_schema.sql      Schema DB: orders, complaints, reviews, feature_ideas, funnel_events, template_prices
```

**Quy tắc quan trọng:** luôn sửa file nguồn trong `templates/`, `shared/`, `index.html`, `templates-catalog.js`. Các mục `public/templates`, `public/shared`, `public/home.html`, `public/templates-catalog.js` bị ghi đè mỗi lần chạy `dev`/`build`.

## Luồng Đơn Hàng

1. Khách tùy chỉnh template → `POST /api/create-order` tạo đơn chờ thanh toán. Giá lấy từ `templates-catalog.js` theo `templateId` (dự phòng `PRICE_VND`), trả về `qrUrl` VietQR.
2. Khách chuyển khoản → SePay gọi `POST /api/sepay-webhook` (xác thực bằng `SEPAY_API_KEY`) → đơn chuyển `PAID`.
3. Trang thanh toán poll `GET /api/check-order?code=…`, và kiểm tra lại ngay khi người dùng quay về tab.
4. Người nhận mở `/q/<ORDER_CODE>` hoặc `templates/…/index.html?id=<ORDER_CODE>` để xem quà.
5. Cron Vercel `GET /api/cleanup-pending` (03:00 UTC hằng ngày, xác thực bằng `CRON_SECRET`) dọn đơn chờ quá hạn.

Phễu bán hàng: `shared/funnel-track.js` (trang chủ nạp trực tiếp, template được `payment-qr-kit.js` tự nạp) gửi sự kiện ẩn danh `home_view → view → customize → checkout → order` và `gift_view` tới `POST /api/track` → bảng `funnel_events`. Trang admin tab **📈 Phễu bán hàng** đọc qua `GET /api/admin/funnel?days=` (số đơn đã trả lấy từ bảng `orders`). Không ghi khi `?preview=1` hoặc `?edit_token=`; cron dọn sự kiện cũ hơn 180 ngày.

Giá mẫu: mặc định lấy từ `templates-catalog.js`; tab admin **💰 Giá mẫu** (`/api/admin/template-prices`) ghi giá/giá gạch riêng vào bảng `template_prices`. `create-order` ưu tiên giá trong bảng; trang chủ và template nạp giá qua `GET /api/template-prices` (không cache, 1 lần mỗi lần tải trang).

API khác: `update-order`, `delete-order`, `download-qr` (proxy tải ảnh QR cùng origin), `og` (ảnh preview), `reviews`, `ideas`, `submit-complaint`, và nhóm `admin/*` (header `x-admin-key`).

## Biến Môi Trường

Khai báo trong `.env.local` khi chạy local và trong **Vercel → Settings → Environment Variables** khi deploy. Không commit file `.env*` (đã có trong `.gitignore`).

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `BANK_ID`, `ACCOUNT_NO`, `ACCOUNT_NAME` | ✅ | Tài khoản ngân hàng nhận tiền, dùng để tạo mã VietQR |
| `PRICE_VND` | | Giá mặc định khi template không khai báo `price` (mặc định 29000) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Kết nối Supabase (chỉ dùng phía server) |
| `SEPAY_API_KEY` | ✅ | Xác thực webhook SePay; cũng là mật khẩu admin nếu không đặt `ADMIN_PASSWORD` |
| `ADMIN_PASSWORD` | | Mật khẩu riêng cho trang/API admin |
| `CRON_SECRET` | ✅ (prod) | Bảo vệ endpoint cron dọn đơn |
| `ALLOWED_DOMAINS`, `NEXT_PUBLIC_SITE_URL`, `SITE_URL` | | Tên miền thêm vào danh sách domain lock khi build (phân tách bằng dấu phẩy, hỗ trợ `*.domain`) |
| `STRICT_DOMAIN_LOCK=1` | | Không cho chạy trên `*.vercel.app`, chỉ domain chính thức |

> ⚠️ Nếu không đặt cả `ADMIN_PASSWORD` lẫn `SEPAY_API_KEY`, các API admin sẽ **không yêu cầu mật khẩu**. Luôn đặt ít nhất một trong hai biến này trên production.

## Cài Đặt Supabase

1. Tạo project Supabase → **SQL Editor** → chạy toàn bộ `supabase_schema.sql`.
2. Lấy `Project URL` và key `service_role` trong **Project Settings → API**, điền vào biến môi trường.

## Bảo Vệ Mã Nguồn Khi Build

`npm run build` (hoặc cờ `--protect` / `SYNC_PROTECT=1`) xử lý các file trong `public/`:

- tách `<script>` inline ra file `_s<N>.min.js`, xóa comment, minify HTML/CSS;
- chạy Terser rồi obfuscate toàn bộ JS;
- chèn **domain lock**: chỉ chạy trên localhost, domain chính thức, domain trong biến môi trường và `*.vercel.app` (trừ khi bật strict);
- chặn F12 / Ctrl+U / chuột phải ở trang chủ.

Lỗi chỉ xuất hiện trên production thường đến từ bước này: tái hiện ở local bằng `npm run build && npm start`.

## Thêm Template Mới

1. Copy `templates/_starter-template/` sang `templates/<sự-kiện>/<ten-mau>/`.
2. Đặt `appState.templateId` trong `index.html` của mẫu.
3. Thêm một mục vào mảng sự kiện tương ứng trong `templates-catalog.js`, với **`id` trùng khớp** `templateId` cùng `title`, `subtitle`, `price`, `oldPrice`, `engineUrl`, `features`, `preset`, `previewEmoji`, `previewGradient`…
4. Tuân thủ toàn bộ phần **Tiêu Chuẩn** bên dưới (layout PC/mobile, âm thanh, VietQR, nội dung trung tính).
5. Kiểm tra catalog load được:
   ```bash
   node -e "require('./templates-catalog.js'); console.log(globalThis.TEMPLATES_CATALOG.length)"
   ```
   rồi chạy `npm run dev` và thử cả trên màn hình điện thoại.

Quy chuẩn hiệu ứng 3D chi tiết: [.agents/rules/3d-visual.md](.agents/rules/3d-visual.md).

## Triển Khai (Vercel)

Kết nối repo với Vercel, điền biến môi trường rồi deploy; `vercel.json` đã cấu hình lệnh build và cron. Trên SePay, trỏ webhook về `https://<domain>/api/sepay-webhook` với API Key trùng `SEPAY_API_KEY`.

## Dự Phòng Cloudflare Workers

Dùng khi Vercel ngừng phục vụ. Dữ liệu và ảnh vẫn ở Supabase, tên miền đã dùng DNS Cloudflare nên link quà cũ giữ nguyên. Next.js chạy trên Workers qua [OpenNext](https://opennext.js.org/cloudflare).

| File | Vai trò |
|---|---|
| `wrangler.jsonc` | Cấu hình Worker `dieubatngo`, static assets, cron `0 3 * * *` |
| `cloudflare-worker.js` | Bọc worker của OpenNext: trả trang chủ từ `home.html`, chạy cron gọi `/api/cleanup-pending` |
| `open-next.config.ts` | Cấu hình OpenNext (không dùng R2) |

| Lệnh | Việc làm |
|---|---|
| `npm run cf:preview` | Build bản Cloudflare rồi chạy thử ở local bằng runtime Workers (http://localhost:8787) |
| `npm run cf:deploy` | Build và deploy lên Cloudflare |

Chuẩn bị một lần (làm trước, khi Vercel còn chạy):
1. `npx wrangler login` (tài khoản Cloudflare đang giữ DNS của domain).
2. Nạp biến môi trường cho Worker: `npx wrangler secret put <TÊN>` cho từng biến trong bảng **Biến Môi Trường** (bắt buộc có `CRON_SECRET`). `SUPABASE_URL` và `ALLOWED_DOMAINS` còn được đọc lúc build, nên máy chạy `cf:deploy` cần có chúng trong `.env.local`.
3. `npm run cf:deploy`, rồi mở `https://dieubatngo.<tài-khoản>.workers.dev` kiểm tra: trang chủ, một template, `/q/<mã đơn thật>`, trang chính sách.

Khi chuyển thật:
1. Cloudflare → Workers → `dieubatngo` → **Domains & Routes** → thêm Custom Domain `dieubatngo.ap.vn` (và `www`). Cloudflare tự thay bản ghi DNS đang trỏ về Vercel.
2. Webhook SePay đi theo domain nên không cần sửa.
3. Trong 20 ngày làm việc: cập nhật hạ tầng trong Chính sách bảo mật và hồ sơ thông báo với Bộ Công Thương.

Lưu ý: gói Workers miễn phí giới hạn 100.000 request/ngày và 10 ms CPU mỗi request; chạy thật nên dùng gói Workers Paid (5 USD/tháng). OpenNext khuyên phát triển trên Windows qua WSL; build trực tiếp trên Windows đã chạy được ở thời điểm viết.

---

## Tiêu Chuẩn Thiết Kế & Phát Triển Template Mới

> Một số template tham chiếu trực tiếp số mục trong phần này (ví dụ “README §4.3”), vì vậy hãy giữ nguyên cách đánh số khi chỉnh sửa.

Tài liệu quy chuẩn bắt buộc áp dụng cho mọi template quà tặng cá nhân hóa trong dự án (`templates/<category>/<template-name>/index.html`) nhằm đảm bảo giao diện tinh gọn, trải nghiệm mượt trên cả **PC** và **Điện thoại**, nội dung tự nhiên cho mọi đối tượng người dùng.

---

### 1. Bố Trí Vị Trí Button & Hiển Thị Text Trên PC vs Điện Thoại

#### 1.1. Cụm HUD Góc Trên Bên Phải (`.top-right-group`)
- **Trên PC (`> 768px`)**:
  - Sắp xếp **theo chiều ngang** (`flex-direction: row; align-items: center; gap: 8px;`).
  - Hiển thị đầy đủ **icon + text** ngắn gọn (ví dụ: `🔄 Xem Lại`, `🔊 Âm Thanh`).
- **Trên Điện Thoại (`<= 768px`)**:
  - `.top-hud` căn trên (`align-items: flex-start;`) để cụm trái không bị trôi xuống giữa.
  - `.top-right-group` bắt buộc sắp **theo chiều dọc** (`flex-direction: column; align-items: flex-end; gap: 6px;`).
  - Các nút chức năng phụ bên phải (**Loa / Âm thanh**, **Xem lại / Refresh**, chuyển chế độ phụ) **chỉ hiển thị icon**, **ẩn toàn bộ text nhãn** (`.hud-btn-label { display: none; }`) với kích thước nút tròn/vuông gọn (`width: 38px; height: 38px; padding: 0; justify-content: center;`) để không che mất sân khấu chính.
  - Mọi pill thông báo phụ (ví dụ: nút gợi ý bật âm thanh) phải tính `top` đủ thấp để không đè lên hàng nút xếp dọc.

#### 1.2. Cụm Dock Ở Dưới & Hướng Dẫn Tương Tác
- Nút chính ở dưới (`.bottom-dock`) dùng pill kính mờ độ tương phản cao (`--glass-bg` tối + viền sáng) để luôn đọc rõ ngay cả khi nền dưới là tuyết trắng hoặc hiệu ứng sáng.
- Các dòng gợi ý tương tác (nếu có) đặt **phía trên** `.bottom-dock`, căn khoảng cách an toàn trên cả PC và Mobile, **tuyệt đối không để đè lên nút bấm**.

---

### 2. Lược Bỏ Text Không Cần Thiết (Đặc Biệt Trên Điện Thoại)

- **Nút chuyển ảnh / điều hướng slide trong Gallery**:
  - **Chỉ hiện mũi tên** (`‹` / `›` hoặc icon mũi tên), **không hiện text** `"Ảnh Trước"`, `"Ảnh Sau"`.
  - Vẫn gắn `aria-label` và `title` đầy đủ cho accessibility/hover trên PC.
- **Bộ đếm & nhãn form**:
  - Bộ đếm ảnh giữ ngắn gọn (`Ảnh 1 / 6`), tránh chèn câu hướng dẫn dài dòng lặp lại (`Vuốt ngang...`, `Tối đa 8 ảnh` khi đã có `6/8 ảnh`).
  - Nhãn input đặt súc tích: `Tên của bạn`, `Tên người ấy` — **không kèm ngoặc giải thích** `(Người gửi)`, `(Người nhận)`.
- **Ưu tiên trải nghiệm trực quan**:
  - Giảm tối đa chữ thừa trên màn hình chính, nhất là màn hình dọc điện thoại (`<= 768px`), giữ vùng trung tâm rộng rãi cho hiệu ứng 3D/Canvas/hình ảnh kỷ niệm.
  - Hỗ trợ vuốt trái/phải đổi ảnh mượt trên điện thoại (gắn `touch-action: none` trên vùng canvas/stage khi xử lý pointer/swipe riêng để trình duyệt không cướp cử chỉ cuộn).

---

### 3. Nội Dung Tâm Thư, Lời Chúc & Nhãn Trung Tính 100%

Toàn bộ văn bản mặc định trong template phải dùng **danh xưng trung tính, tự nhiên**, phù hợp cho mọi trường hợp (nữ gửi nam, nam gửi nữ, bạn bè, người thân):

- **Không dùng cứng `anh` / `em`** trong:
  - Tiêu đề & chữ ký tâm thư (Chuẩn: `"Gửi [Tên người ấy] Yêu Thương"`, chữ ký: `"Thương gửi, [Tên bạn] ♥"`).
  - Kho lời chúc mẫu & hàm `generateAiWish(...)` theo từng dịp kỷ niệm.
  - Câu mô tả mặc định trên ảnh mẫu hoặc các badge tiêu đề.
- **Cách viết tự nhiên thay thế**:
  - Dùng `[Tên người nhận]`, `bạn`, `mình`, `chúng ta`, `hai đứa`, hoặc viết không lộ ngôi (`Chúc ... một mùa Giáng Sinh an lành...`, `Cảm ơn vì đã luôn đồng hành...`).
- **Quy tắc kỹ thuật khi xử lý chuỗi lời chúc**:
  - Tuyệt đối không dùng `.replace(/em/g, ...)` hay regex ngắn tương tự làm hỏng các từ tiếng Việt (`xem`, `đêm`, `thêm`, `kỷ niệm`...). Nếu có template placeholder, dùng token rõ ràng như `{{receiver}}`, `{{sender}}`.
- **Font chữ & tự co giãn**:
  - Tên người nhận hiển thị trên Canvas/3D ưu tiên font mềm mại hỗ trợ tốt tiếng Việt (`Dancing Script`, kết hợp `Cinzel` / `Plus Jakarta Sans`), luôn có vòng lặp tự giảm `fontSize` theo `measureText(...).width` để tên dài không bị cắt mép.

---

### 4. Quy Chuẩn Kỹ Thuật Chung Khi Đăng Ký, Âm Thanh & Thanh Toán Template

1. **Dropdown `<select>` trên giao diện tối**: Luôn khai báo `color-scheme: dark;` và đặt `option { background: #0f172a; color: #f8fafc; }` để không bị chữ trắng trên nền trắng khi mở dropdown trên PC Windows/Chrome.
2. **Khi mở file demo, âm thanh luôn được bật mặc định**:
   - Khởi tạo trình phát âm thanh ở trạng thái bật (`enabled = true`, nút loa hiển thị `🔊` / `active`), tự động kích hoạt ngay khi mở trang nếu trình duyệt cho phép.
   - Nếu trình duyệt chặn autoplay ban đầu: `shared/audio-policy-kit.js` tự hiện pill `🔊 Chạm để bật âm thanh` và tự mở khóa (resume `AudioContext`, phát lại `<audio>` bị chặn) ở lần chạm đầu tiên. Template không cần tự viết pill; nếu đã có `#sound-unlock-pill` riêng thì kit nhường.
3. **Tự động tắt âm thanh khi mở Studio tạo thiệp**:
   - `shared/audio-policy-kit.js` tự làm: khi bấm nút mở form chuẩn (`#btn-customize`, `#btn-open-customize`, `#btn-open-creator`, `#btn-open-creator-modal`, `#btn-open-settings`) kit hạ van âm lượng tổng về 0, đóng form thì trả lại. Nút loa của template giữ nguyên trạng thái, template không gọi `mute` riêng.
   - Template mở form bằng nút khác ID chuẩn thì gọi `AudioPolicyKit.studioOpened()` / `AudioPolicyKit.studioClosed()`.
4. **Giữ nguyên trang chờ xác nhận VietQR khi chuyển sang App Ngân Hàng**:
   - Khi tạo đơn `/api/create-order` thành công, lưu snapshot đơn chờ vào cả `sessionStorage` và `localStorage` (kèm `savedAt`, hiệu lực ~45 phút).
   - Lắng nghe `visibilitychange` (khi `document.visibilityState === 'visible'`) và `focus` để **gọi kiểm tra ngay `/api/check-order?code=...`** khi người dùng từ app ngân hàng quay lại tab, không để trễ nhịp polling.
   - Khi tải lại trang (không có `?id=`), nếu còn đơn chờ hợp lệ thì tự động khôi phục lại modal `#modal-payment` ở trạng thái chờ xác nhận tự động (hoặc chuyển thẳng sang màn thành công nếu đã `PAID`); chỉ xóa đơn chờ khi đã thanh toán xong hoặc người dùng tự bấm đóng (`✕`) modal thanh toán.
5. **Nút tải mã QR chuyển tiền**:
   - Nhãn nút gọn: **`📥 Tải Mã QR Chuyển Tiền`** (lược bỏ chữ dư thừa `"Quét từ App Ngân Hàng"`).
   - Hỗ trợ tải trực tiếp về **Thư viện ảnh / Tải xuống** trên cả PC, Android và iOS (không bật bảng chia sẻ `navigator.share` và không mở tab ngoài): với ảnh từ `img.vietqr.io` / `api.qrserver.com` đi qua proxy same-origin `/api/download-qr?url=...&filename=...` để tránh chặn CORS rồi kích hoạt tải trực tiếp qua `<a href=blobUrl download=filename>`.
6. **Đăng ký vào `templates-catalog.js` & API Thanh toán**:
   - Khai báo đầy đủ trong mảng danh mục tương ứng (`templates-catalog.js`) với `id` trùng khớp tuyệt đối với `appState.templateId` trong file `index.html` của template để API `/api/create-order` áp đúng mức giá trên server.
   - Đọc mã ảnh QR thanh toán từ `data.qrUrl` (khớp với output của `api/create-order.js`).
   - Hỗ trợ query `?id=<ORDER_CODE>` gọi `/api/check-order?code=...` để nạp tên, dịp, tâm thư, danh sách ảnh đã lưu và ẩn các nút dành riêng cho người tạo (`.creator-only`).
7. **Kiểm tra trước khi đẩy code**:
   - Kiểm tra cú pháp JavaScript (`new Function`) và kiểm tra `templates-catalog.js` load thành công qua Node trước khi commit/push.

