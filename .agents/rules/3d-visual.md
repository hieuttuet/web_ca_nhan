---
trigger: glob
globs: "templates/**/*.html, templates/**/*.js"
---

# Quy Chuẩn Đồ Họa 3D & Hiệu Ứng Thị Giác Toàn Dự Án (`3d-visual.md`)

Tài liệu này quy định chuẩn kỹ thuật đồ họa 2D/3D, ánh sáng, chuyển động, âm thanh và trải nghiệm người dùng cho toàn bộ các template trong dự án **Web Cá Nhân Hóa**, được đúc kết từ các mẫu chuẩn:
- **Chuẩn Three.js 3D & Tương tác**: `templates/holiday/christmas-tree-3d/index.html` (*Cây Thông Noel 3D Hoàng Gia & Cử Chỉ Tay*)
- **Chuẩn Cảnh Đêm Tự Nhiên, Cây Hoa, Mặt Nước & Trăng Tròn 3D**: `templates/anniversary/love-tree-3d/index.html` (*Cây Tình Yêu 3D & Ánh Trăng*)
- **Chuẩn Canvas Hiệu Ứng Ánh Sáng & Vật Lý**: `templates/holiday/tet-fireworks/index.html` (*Pháo Hoa Đêm Giao Thừa*)
- **100% Vanilla HTML/CSS/JS**: Không sử dụng bundler (Vite/Webpack) hay framework SPA. Mỗi template nằm trong thư mục riêng (`templates/<category>/<slug>/`), **tách CSS ra file `./style.css`** (`<link rel="stylesheet" href="./style.css" />`) để `index.html` gọn nhẹ, dễ bảo trì và chạy trực tiếp được cả trên `file://` lẫn Next.js App Router (qua `scripts/sync-public.js` khi chạy `npm run dev` / `npm run build`).
- **Script Dùng Chung Bắt Buộc** ở mỗi template:
  - `<script src="../../../shared/payment-qr-kit.js"></script>` (**`PaymentQrKit`**): Bộ SDK duy nhất phụ trách chọn gói + tip trà đá, tạo đơn VietQR, thiệp QR, upload/nén ảnh, tải đơn `?id=`, và chỉnh sửa sau mua `?edit_token=`. **Cấm** dùng `gift-sdk.js` / `GiftSDK` cũ hoặc tự viết modal `/api/create-order` riêng trong template.
  - `<script src="../../../shared/audio-policy-kit.js"></script>` (**`AudioPolicyKit`**, nạp ngay sau `payment-qr-kit.js`, trước script của template): pill mở khóa autoplay và tự tắt tiếng khi mở Studio cho mọi âm thanh Web Audio / `<audio>`. Template không tự viết lại hai việc này.
  - `<script src="../../../shared/tiktok-mode.js"></script>`: Tự gắn nút `📹` quay TikTok (`#btn-tiktok-mode`), tự khóa âm thanh + ẩn HUD khi chạy Live Card `?preview=1`, và tự ẩn toàn bộ `.creator-only` ở chế độ Người Nhận (`?id=` không kèm `edit_token`).
- **3D Engine**: Sử dụng **Three.js (`r128`)** qua CDN (`https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`).
- **2D / Hiệu ứng ánh sáng cao tốc**: Sử dụng **Dual-Canvas Stage** (`trails-canvas` + `main-canvas`) cho các hiệu ứng hạt/tia sáng có đuôi chuyển động mượt.
- **AI / Cảm biến (tùy chọn)**: `@mediapipe/hands` cho điều khiển cử chỉ tay hoặc `DeviceMotionEvent` / `DeviceOrientationEvent` cho lắc và nghiêng điện thoại.
- **Đăng ký Catalog**: Mọi template mới bắt buộc khai báo vào `templates-catalog.js` (id duy nhất, `price` chẵn nghìn, `engineUrl`, `preset`) rồi chạy `npm run dev` (tự đồng bộ sang `public/`, thư mục này không nằm trong git).
- **Bảo Mật Source Tự Động Lúc Build (`scripts/sync-public.js`)**:
  - **Không bao giờ sửa/obfuscate file source gốc** trong `templates/`, `shared/`, `index.html`, `templates-catalog.js`. Khi chạy `npm run dev` (`predev`), `scripts/sync-public.js` chỉ copy nguyên bản để code/debug dễ đọc.
  - Khi chạy `npm run build` (`prebuild`) hoặc `node scripts/sync-public.js --protect`, script tự động bảo vệ **duy nhất thư mục `public/`** (và `/` ở production phục vụ `public/home.html`):
    1. **Tách JS inline**: Trích xuất toàn bộ `<script>` inline (classic JS) ra `./_s<N>.min.js` (hoặc `/_home_s<N>.min.js`) theo đúng thứ tự DOM.
    2. **Xóa comment & Minify HTML/CSS**: Xóa toàn bộ comment HTML (`<!-- ... -->`) và CSS (`/* ... */`), nén an toàn CSS (giữ nguyên chuỗi, `url(...)`, `calc(...)`) và HTML.
    3. **Minify + Obfuscate JS (`terser` + `javascript-obfuscator`)**: Giữ nguyên tên global top-level (`mangle.toplevel: false`, `renameGlobals: false`, `identifiersPrefix` riêng theo file) để không làm gãy `onclick="..."` hoặc `PaymentQrKit` / `TEMPLATES_CATALOG`; tắt `controlFlowFlattening` & không dùng vòng lặp `debugger` để giữ 60fps WebGL trên mobile.
    4. **Domain Lock & Anti-Inspect nhẹ**: Nhúng Domain Lock (mặc định cho phép `localhost`, `127.0.0.1`, `[::1]`, `*.vercel.app` trừ khi bật `STRICT_DOMAIN_LOCK=1`, cộng thêm danh sách trong `ALLOWED_DOMAINS` / `.env`) và chặn `F12`, `Ctrl/Cmd+Shift+I/J/C`, `Ctrl/Cmd+U`, `Ctrl/Cmd+S`, chuột phải ngoài ô nhập liệu (`INPUT`/`TEXTAREA`).
  - **Lưu ý khi viết template mới để tương thích Pipeline Build**:
    - Các hàm gọi từ `onclick="..."` trong HTML phải khai báo ở top-level hoặc gắn lên `window.*`.
    - Không viết `</script>` thô hoặc `<!--` thô trong template HTML ngoài comment hợp lệ; không dùng `<script type="module">` ở inline script trừ khi có xử lý riêng.
    - Cấu hình biến môi trường `ALLOWED_DOMAINS=tenmien.vn,www.tenmien.vn` (và `STRICT_DOMAIN_LOCK=1` nếu muốn khóa `*.vercel.app`) trước `npm run build` khi deploy domain riêng.

---

## 2. Chuẩn Render, Camera & Hiệu Năng
1. **WebGLRenderer chuẩn**:
   ```js
   const renderer = new THREE.WebGLRenderer({
     canvas,
     antialias: true,
     alpha: true,
     powerPreference: 'high-performance'
   });
   renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
   renderer.outputEncoding = THREE.sRGBEncoding;
   ```
   - Giới hạn `devicePixelRatio` tối đa `2` ở cả Three.js và 2D Canvas để tránh tụt FPS trên màn hình Retina/4K.
2. **Responsive Camera cho Mobile & Desktop**:
   - Luôn tách thông số vị trí/tỷ lệ theo tỷ lệ khung hình (`isMobile = window.innerWidth < 768` hoặc `aspect < 0.8`).
   - Trên màn hình dọc điện thoại, tự động lùi `camera.position.z` hoặc thu gọn `scale` của cụm 3D chính để không bị cắt mép trái/phải.
   - Bắt sự kiện `resize` để cập nhật `camera.aspect`, `camera.updateProjectionMatrix()`, `renderer.setSize(...)` và kích thước `WebGLRenderTarget` (nếu có).
3. **Vòng lặp Animation (`deltaTime`)**:
   - Dùng `THREE.Clock()` với `const dt = Math.min(clock.getDelta(), 0.05)` để vật lý không bị nhảy cóc khi chuyển tab.

---

## 3. Chuẩn Ánh Sáng, Màu Sắc & Độ Tương Phản
Áp dụng mô hình **3-Point Lighting + Tương phản Nóng/Lạnh** như mẫu *Cây Thông Noel 3D Hoàng Gia*:
1. **Hệ thống đèn 3D**:
   - `AmbientLight` cường độ vừa (`0.6 – 0.75`) để giữ độ sâu vùng tối, không làm phẳng khối.
   - `PointLight` ấm ở tâm/chủ thể (`0xffaa00` / `0xff9e2c`) tạo hào quang ấm áp.
   - `SpotLight` hoặc `DirectionalLight` phụ màu lạnh tương phản (`0x38bdf8` / `0x93c5fd`) đánh từ góc chéo ngược để tách viền vật thể khỏi nền tối.
2. **Màu sắc & Tone Mapping**:
   - Texture vẽ trên `<canvas>` hoặc SVG phải gán `tex.encoding = THREE.sRGBEncoding` (Three.js r128).
   - Với các bề mặt cần giữ nguyên độ rực của chữ/họa tiết (nhãn hộp quà, con dấu, văn bản 3D), ưu tiên đặt `toneMapped: false` hoặc dùng màu nền đậm sâu để tránh bị rửa trôi thành màu nhạt.
3. **Bối cảnh Nền Đêm Sâu**:
   - Nền sử dụng `radial-gradient` tối sâu (đỏ rượu vang `#2b060a -> #090204`, xanh đêm `#071326 -> #030614`, hoặc nâu gỗ ấm `#2b130d -> #090404`) làm nổi bật tối đa các hạt phát sáng 3D.

---

## 4. Chuẩn Hệ Thống Hạt, Biến Hình (Morphing) & Vệt Sáng
1. **Hệ thống hạt 3D (`THREE.Points` + `BufferGeometry`)** *(chuẩn `christmas-tree-3d`)*:
   - Phân lớp hạt theo vai trò (hạt chính, hạt điểm nhấn, bụi lấp lánh nền, tuyết/hoa rơi).
   - Mỗi `BufferGeometry` lưu sẵn nhiều mảng tọa độ đích trong `geo.userData` (ví dụ: `tree`, `explode`, `heart`, hoặc tọa độ lấy mẫu từ chữ `canvas.getImageData`) để nội suy (`lerp`) chuyển hình mượt mà.
   - Vật liệu hạt phát sáng luôn bật:
     ```js
     blending: THREE.AdditiveBlending,
     depthWrite: false,
     sizeAttenuation: true
     ```
2. **Hiệu ứng vệt sáng & tàn lửa 2D (`Dual-Canvas`)** *(chuẩn `tet-fireworks`)*:
   - Lớp `trails-canvas` dùng `globalCompositeOperation = 'source-over'` phủ lớp `rgba(0, 0, 0, 0.175 * speed)` mỗi frame để tạo đuôi sáng mờ dần tự nhiên, sau đó chuyển sang `globalCompositeOperation = 'lighten'` để vẽ tia sáng (`prevX/prevY -> x/y`) và tâm nổ `createRadialGradient`.
   - Lớp `main-canvas` vẽ các chi tiết sắc nét không cần lưu vệt.
3. **Thủy tinh & Hiệu ứng Khúc xạ (Shader)**:
   - Với vật thể kính/pha lê (quả cầu tuyết, lăng kính), ưu tiên dùng **GLSL `ShaderMaterial` 2-pass** với `WebGLRenderTarget` (`refract(-V, N, ior)`) + viền Fresnel + phản chiếu specular động từ các nguồn sáng xung quanh.

---

## 5. Chuẩn Texture & Vật Liệu Thủ Công
- **Ưu tiên Procedural Texture**: Tạo sprite ánh sáng, vân gỗ, đồng xu, con dấu, tem thư, bảng đồng... trực tiếp bằng **Offscreen `<canvas>`** hoặc **SVG DataURL** (`svgToTexture`) để tải tức thì, sắc nét ở mọi độ phân giải và không lỗi CORS.
- **Ảnh người dùng upload**:
  - Luôn nén/resize client-side trước khi lưu (`maxSide = 720px`, WebP/JPEG `0.78`) bằng `PaymentQrKit.compressImageFile(...)` hoặc `PaymentQrKit.bindPhotoUploader(...)`, hỗ trợ gắn trực tiếp lên khung ảnh 3D (`PlaneGeometry` + `CanvasTexture` crop tỷ lệ `cover`) và xem trong Album kỷ niệm.

---

## 6. Chuẩn Tương Tác & Âm Thanh Đa Tầng
1. **Tương tác đa phương thức**:
   - Dùng `THREE.Raycaster` phân biệt rõ **kéo xoay/zoom 3D** (`dragDist > 4–8px`) và **chạm mở quà / kích hoạt phép thuật** (`dragDist <= 4–8px`).
   - Hỗ trợ **cảm biến lắc & nghiêng điện thoại** (`devicemotion`, `deviceorientation`, có gọi `requestPermission()` cho iOS khi người dùng chạm lần đầu).
2. **Âm thanh Web Audio API thuần**:
   - Không phụ thuộc file `.mp3` ngoài dễ lỗi link; tổng hợp âm thanh theo tầng bằng `AudioContext` (gió/nền ➔ chuông/rít ➔ tiếng "keng"/nổ ➔ giai điệu Lofi/Nhạc xuân nhẹ) và luôn có nút bật/tắt **🔊 / 🔇 Âm Thanh** ở góc trên phải.

---

## 7. Chuẩn Giao Diện HUD, Thanh Toán (`PaymentQrKit`), Gói + Tip & Sửa Sau Mua
- **HUD Tối Giản & Chống Trùng Lặp (Glassmorphism)**:
  - **Trên cùng (`.top-hud`)**:
    - **Bên trái**: Chung button **`← Trang chủ`** (`href="../../../index.html"`, **bắt buộc gắn class `creator-only`** để ẩn khi mở link người nhận `?id=`).
    - **Bên phải**: Các nút thao tác phụ (ví dụ `⏭️`, `🔄 Xem Lại`), nút âm thanh (**bắt buộc dùng chung icon chiếc loa `🔊` / `🔇`**, tuyệt đối không dùng `🎵`/`🎶`), và nút **`📹` Chế độ Quay TikTok (`#btn-tiktok-mode` qua `<script src="../../../shared/tiktok-mode.js"></script>`)**.
    - **Chuẩn hiển thị Mobile (`<= 520px`, chuẩn `390px`)**: Button **`←`** nằm sát góc trên-trái; toàn bộ các nút bên phải xếp thành **1 cột dọc sát mép bên phải** (`flex-direction: column; align-items: flex-end; gap: 6px;`); **chỉ hiển thị icon (`34×34px`), KHÔNG hiển thị text** (bỏ chữ *Trang chủ, Âm thanh, Xem lại, Tắt tiếng, ...*). Trên Desktop (`> 520px`) vẫn hiển thị đầy đủ nhãn chữ theo 1 hàng ngang.
    - **Không** thêm pill/banner lặp lại `"Dành tặng [Tên]"` ở phía trên nếu Tên người nhận & Danh hiệu đã khắc nổi trong không gian 3D.
  - Dưới cùng (`.bottom-dock`): Bắt buộc nằm trên **1 hàng ngang duy nhất** (`flex-wrap: nowrap`) ở cả Desktop lẫn Mobile (nếu nhiều nút, dùng `max-width: calc(100vw - 16px); overflow-x: auto; scrollbar-width: none;`), gồm `💌 Tâm Thư`, `🎨 Tùy Chỉnh` (`.creator-only` nếu ẩn với người nhận) và **duy nhất 1 nút CTA `✨ Tạo Link & QR`** (gắn class `creator-only`, không đặt thêm thanh `#cro-hook-bar` hay nút `Tạo Link & QR` thứ hai).
  - Toàn bộ nút/link/modal chỉ dành cho người mua (`← Trang chủ`, `#btn-pay` / `#btn-open-payment` / `#btn-create-order`, `#modal-creator` / `#modal-customize`) **bắt buộc gắn class `creator-only`** để ẩn sạch 100% khi mở chế độ người nhận (`?id=`).
  - **Không** đặt hộp văn bản Tâm thư (`#wish-banner`) dài nhiều dòng đè lên vật thể/bảng tên 3D; toàn bộ nội dung tâm thư hiển thị sạch sẽ trong Modal khi bấm nút `💌 Tâm Thư`.
  - Khi mở kết quả 3D (ví dụ: thẻ quẻ, vật phẩm quay), không dùng nền tối che mất 3D; tách 2 bên trên desktop (3D trái – thẻ thông tin phải) hoặc trên/dưới trên mobile.

- **Luồng Khởi Tạo, Thanh Toán 4 Gói + Tip Trà Đá & Thiệp QR chuẩn (`PaymentQrKit`)**:
  - Khởi tạo mẫu chuẩn bằng `PaymentQrKit.init({ templateId, onGiftLoaded, onDemoMode, onCreateMode })` để tự nhận diện `?id=`, `?edit_token=`, `?demo=1`, `?create=1`, khôi phục đơn `PENDING` (45 phút) và hiển thị màn hết hạn nếu đơn quá hạn.
  - Khi bấm tạo link, chỉ gọi duy nhất:
    ```js
    await PaymentQrKit.createOrderAndPay({
      templateId,
      templateType,
      senderName,
      receiverName,
      occasion,
      message,
      payload,
      emoji,
      cardTitle,
      gradientStops
    });
    ```
  - Hệ thống `PaymentQrKit` + `/api/create-order` tự xử lý:
    1. **Chọn 4 gói thời hạn** (giá chẵn nghìn dựa trên giá gốc trong `templates-catalog.js`): `1m` (1 tháng / 30 ngày, `+0đ`), `6m` (6 tháng / 180 ngày - *Phổ biến*, `+20.000đ`), `1y` (1 năm / 365 ngày, `+30.000đ`), `lifetime` (Vĩnh viễn, `+50.000đ`).
    2. **Tip trà đá 1 hàng ngang**: `5k · 10k · 15k · Khác`.
    3. **VietQR tự động + Mở khóa qua SePay Webhook + Thiệp QR Canvas (`600×580`: tiêu đề, tên người nhận, mã QR) + nút Copy Link / Tải Thiệp QR / Chia Sẻ / Mở Xem Ngay**.
    4. **Link gửi người nhận (`/q/<orderCode>` → `?id=LOVE...`)** luôn giữ nguyên sạch sẽ, **tuyệt đối không hiển thị gói hay ngày hết hạn** lên giao diện người nhận (`stripPrivateOrderMeta` tự lọc `_meta`).

- **Chuẩn Hỗ Trợ Chỉnh Sửa Sau Mua (`?id=LOVE...&edit_token=...` — tối đa 3 lần)**:
  - Template **bắt buộc** đồng bộ ngược dữ liệu từ `state` / `appState` lên lại toàn bộ ô nhập liệu & lưới ảnh trong Form Tùy Chỉnh mỗi lần mở form (`syncModalInputsFromState()`), giúp khách vào bằng Link Chỉnh Sửa thấy sẵn tên, lời chúc và ảnh cũ để sửa tiếp.
  - Đặt ID nút mở form & nút lưu theo chuẩn (`#btn-customize` / `#btn-open-customize` / `#btn-open-creator` và `#btn-pay` / `#btn-open-payment` / `#btn-create-order` / `#btn-submit-creator`) để khi có `?edit_token=` hợp lệ, `PaymentQrKit` tự động giữ nút `.creator-only`, hiện banner đếm lượt sửa (`Còn X/3 lần`), đổi nhãn nút sang `💾 Lưu Sửa (X/3)` và chuyển `createOrderAndPay(...)` sang gọi `POST /api/update-order` mà template không cần code thêm nhánh riêng.

- **Chuẩn Live Card (`?preview=1`)**:
  - `shared/tiktok-mode.js` tự động tắt âm thanh và ẩn toàn bộ HUD/modal khi có `?preview=1`. Template cần hỗ trợ nút bỏ qua màn chờ chuẩn (`#btn-enter-galaxy`, `#btn-enter-gift`, `#btn-skip-climax`, `#btn-skip-finale`) hoặc tự vào thẳng khung cảnh 3D đẹp nhất khi phát hiện `?preview=1`.

---

## 8. Chuẩn Cá Nhân Hóa 3D Sâu, Kịch Bản "Wow" & Tối Ưu Chuyển Đổi (CRO)
Mỗi template không được dừng ở mức "cảnh 3D tĩnh/lặp lại như screensaver", mà phải mang lại cảm giác **"món quà độc bản được chế tác riêng cho đúng 1 người"** để thôi thúc người xem bấm **Tạo Link & QR**:

1. **Kịch bản Trải nghiệm Đa Bước (Multi-Step Interactive Story) & Cao trào "Wow"**:
   - Không dồn toàn bộ nội dung ra hết chỉ sau 1 lần chạm, và không áp đặt một công thức cố định; mỗi template phải là **một câu chuyện có mở đầu – dẫn dắt qua nhiều thao tác/nhiều bước – cao trào kết thúc** phù hợp với từng dịp lễ và chủ đề 3D:
     - *Ví dụ*: **Vén màn lụa từng bước** hé lộ lần lượt từng khung hình kỷ niệm, đến màn cuối tấm màn hóa thành **mảnh dải lụa ánh sáng uốn lượn tạo chữ** trên màn hình; pháo hoa dẫn dắt qua từng chương chữ rồi nổ đại lễ khắc tên người nhận; thắp sáng từng cụm hoa dẫn lối tới đài hoa trung tâm; giải từng lớp phong ấn lồng kính để hoa hé nở từng tầng...
   - Luôn có **Ít nhất 1 khoảnh khắc Biến Hình / Cao trào Thị giác (Climax / Plot Twist)** ở chương cuối kết hợp chuyển động camera điện ảnh (Cinematic Fly-in / Orbit Reveal) + âm thanh cao trào khiến người nhận vỡ òa.

2. **Đưa Dữ liệu Cá nhân hóa vào thẳng Trung tâm Cảnh 3D (Deep 3D Personalization)**:
   - **Tên người nhận & Danh hiệu trong không gian 3D**: Không chỉ hiện ở thẻ HTML overlay; phải xuất hiện trực tiếp trong cảnh 3D (khắc nổi ánh kim trên bảng tên/bệ pha lê 3D, kết từ hạt ánh sáng 3D trên bầu trời, hoặc dải ruy-băng/hào quang 3D gắn với chủ thể).
   - **Ảnh kỷ niệm là nhân vật chính trong 3D**:
     - Các khung ảnh 3D (`PlaneGeometry` / Polaroid / Khung Pha Lê) phải có kích thước rõ nét, bố trí nổi bật quanh chủ thể hoặc bay ra ở khoảnh khắc cao trào (không để quá nhỏ hay trôi khuất ở rìa xa).
     - **Tương tác Chạm vào Ảnh 3D (`Raycaster`)**: Chạm vào bất kỳ khung ảnh 3D nào sẽ đưa bức ảnh đó ra tiêu điểm (zoom camera hoặc mở chế độ ngắm cận cảnh kèm dòng lời nhắn/ký ức gắn với bức ảnh).
   - **Không Đặt Thanh Preset Chọn Nhanh Trên Màn Hình Chính**:
     - Giữ màn hình chính 3D thông thoáng tối đa — tuyệt đối **không** đặt thanh Bộ 4 Preset (`preset-bar` / `quick-presets-bar`) ở phía trên màn hình chính; các tùy chọn bảng màu, danh hiệu và lời chúc chỉ đặt gọn bên trong modal `🎨 Tùy Chỉnh`.

3. **Mồi Chuyển Đổi Mua Hàng (Live Climax Preview — Không Lặp Nút CTA)**:
   - Khi người dùng nhập thử Tên người nhận + tải ảnh trong modal **Tùy Chỉnh** và bấm **Áp dụng & Xem thử**, tự động tái hiện ngay khoảnh khắc cao trào 3D với đúng tên và ảnh vừa nhập.
   - Ở đỉnh cao cảm xúc (khi tên & ảnh người nhận tỏa sáng rực rỡ nhất), chỉ tạo hiệu ứng phát sáng/nhấn nhẹ (glow/pulse) ngay trên **nút `✨ Tạo Link & QR` duy nhất ở `.bottom-dock`** — tuyệt đối **không** sinh thêm thanh banner hay nút `Tạo Link & QR` thứ hai đè lên cảnh 3D.

---

## 9. Chuẩn Thiết Kế Bầu Trời, Cây 3D, Mặt Nước & Mặt Trăng *(Chuẩn `love-tree-3d`)*

Áp dụng cho các template có bối cảnh thiên nhiên ban đêm, cây 3D, vật thể treo phát sáng và bầu trời ánh trăng:

1. **Bầu Trời Đêm & Chuyển Sắc Độ Sáng Tiến Trình (Progressive Luminance)**:
   - **Tối dịu lúc khởi đầu → Bừng sáng theo tiến trình**: Khởi tạo bầu trời, cây, trăng và vật thể treo ở sắc tối dịu (`targetBrightness = 0`) với nền trời đêm sâu (`radial-gradient`) + lớp hào quang bầu trời tách biệt (`#sky-radiance-layer`), trường sao nhấp nháy và đom đóm vàng nhẹ.
   - Khi người dùng tương tác thắp sáng từng điểm kỷ niệm (ví dụ từng chiếc đèn lồng), nội suy `currentBrightness` mượt mà để bầu trời, tán cây, bảng tên và ánh sáng môi trường sáng dần lên theo từng bước.
   - Bảng tên 3D khắc đôi lứa gắn trên giá gỗ tự nhiên dựng trên gò đất, cao vừa đủ để không bị mép cỏ hay nước che mất dấu chữ tiếng Việt.

2. **Cây Cổ Thụ 3D, Vật Thể Treo & Làn Nước Gợn Nhẹ**:
   - **Khởi đầu bằng Cây Con 3D**: Tránh dùng khối cầu đơn giản làm mầm; tạo hình **cây con 3D** có thân mảnh, tán lá non và quầng sáng mời chạm trước khi vươn thành cây trưởng thành.
   - **Tán cây tròn đầy & cành nhánh tự nhiên**: Thân cây uốn lượn tự nhiên kết hợp bộ rễ bám nổi theo hàm địa hình `getGroundY(x, z)`. Tán lá/hoa (`THREE.Points`) phải phủ khối vòm tròn đầy (`volumetric dome`) kết hợp các cụm hoa gối nối (`cloudClusters`), đầu nhánh cấp cuối uốn gọn vào lòng tán để không bị lòi cành hay lõm vai tán.
   - **Vật thể treo 3D so le cao – thấp**: Các đèn lồng/vật phẩm treo phải dựng khối 3D thực (`LatheGeometry`, dây nối đúng điểm neo trên cành, móc/tua rua, hào quang nến bên trong) và bố trí **treo cái cao cái thấp** tự nhiên dưới vòm cành. Khi mở thẻ kỷ niệm lần đầu dùng **thanh load tiến trình 5s** tự đóng gọn (không in chữ đếm ngược lộ thiên); mở lại lần sau giữ nguyên để người dùng đọc.
   - **Đồi cỏ tự nhiên & Làn nước gợn nhẹ dưới gốc**: Phủ thảm rêu cỏ hữu cơ, đá rêu, bụi cỏ 3D và cánh hoa rơi theo `getGroundY`. Bao quanh chân đảo cỏ là **mặt nước hồ trăng gợn sóng nhẹ** (`waterMesh` bo mờ viền hòa vào nền đêm, gợn sóng mềm theo `time`, kèm các vòng sóng đồng tâm `waterRippleRings` lan nhẹ quanh bờ cỏ) — tránh để đáy đảo thành hình nón lơ lửng giữa khoảng trống.

3. **Mặt Trăng 3D Độc Lập, Trạng Thái Chờ Click & Cao Trào Hiện Ảnh**:
   - **Vị trí tách biệt khỏi tán cây**: Đặt `moonGroup` trên bầu trời thoáng bên phải (`z = -22`), tự tính tọa độ `moonX / moonY` theo `fov` và `aspect` (cả desktop lẫn mobile) sao cho **tán cây lớn không bao giờ che khuất Mặt Trăng** và trăng không bị chạm mép màn hình khi phóng to.
   - **Texture Equirectangular & Hào quang Sprite chuẩn**: Texture bề mặt trăng phải vẽ phủ kín khung hình chữ nhật `2:1` (`1024×512`, không cắt hình tròn) để khi bọc lên `SphereGeometry` không sinh góc tam giác tối; quầng sáng dùng `THREE.Sprite` đặt phía sau khối cầu (`z < 0`, `AdditiveBlending`, `depthWrite: false`) thay cho `PlaneGeometry` để tránh lỗi cắt xéo khối cầu.
   - **Giữ Trăng tối đến khi người dùng click trực tiếp**: Tách riêng biến độ sáng Mặt Trăng (`currentMoonBrightness`) khỏi độ sáng khu vườn. Sau khi thắp xong đèn lồng cuối, **Mặt Trăng vẫn giữ sắc tối dịu** kèm vòng mời chạm nhẹ và dòng gợi ý ngắn gọn (*"Hãy thắp sáng ánh trăng nữa nhé"*).
   - **Bừng sáng, hiện ảnh trên Trăng & mở Tâm Thư**: Chỉ khi người dùng click trực tiếp vào Mặt Trăng (`raycaster` kèm vùng chạm rộng `moonHitMesh`), trăng mới bừng sáng rực rỡ (`currentMoonBrightness → 1.0`), phóng lớn nhẹ nhàng, hiển thị **ảnh kỷ niệm đã chọn bên trong lòng Mặt Trăng** (`moonFaceGroup.lookAt(camera.position)`), thả mưa cánh hoa và sau ~`1.8–1.9s` tự động mở modal **Tâm Thư** trên nền tối mờ nhẹ xuyên thấu được cây và ảnh trăng phía sau.

---

## 10. Quy Tắc Thực Chiến Đúc Kết Từ Phản Hồi Người Dùng

Áp dụng bắt buộc cho mọi template 2D/3D mới và nâng cấp để tránh lặp lại các lỗi trải nghiệm & thị giác:

1. **Hiệu Ứng Mở Màn & Bối Cảnh Mặt Đất Tự Nhiên**:
   - Các hiệu ứng bầu trời mở đầu (như mưa sao băng) phải chạy tự nhiên ngay khi tải trang (không bắt click mới bắt đầu), di chuyển lệch pha **cái trước cái sau** (không đều tăm tắp), mật độ gần sát hợp lý và có đầu sáng – đuôi kéo vệt rõ ràng.
   - Mặt đất/nền cảnh phải khớp ngữ cảnh câu chuyện (đồi cỏ bông lau đom đóm, đồi tuyết, bàn gỗ...); tránh lạm dụng mặt nước họa tiết lặp hoặc vòng bia ngắm thô cứng khi không phù hợp.
   - Vật thể vật lý như **ngọn lửa sưởi ấm** phải neo cố định trên mặt đất (có đá bếp/than hồng) và lớn dần theo tương tác thổi Micro / quạt màn hình, không cho bay lơ lửng vô căn cứ.

2. **Chính Xác Dữ Liệu Ngày Nhập Trên 3D**:
   - Khi người dùng nhập ngày sinh nhật hoặc ngày kỷ niệm, Bảng Khắc Tên 3D và Modal Tâm Thư phải hiển thị **chính xác ngày đã nhập (`DD/MM/YYYY`)**, tuyệt đối không thay thế bằng khoảng ngày chung của cung Hoàng Đạo.

3. **Morphing Text Thuần Hạt Sắc Nét (Cấm Nhòe Sáng)**:
   - Không vẽ `strokeText` quá dày hoặc đặt lớp `PlaneGeometry` phát sáng đục phía sau chữ Morphing khiến chữ bị nhòe bết.
   - Luôn dùng **thuần hạt ánh sáng mật độ cao (`10.000–12.000` hạt)** lấy mẫu từ `fillText` sạch, trộn ngẫu nhiên mảng tọa độ mẫu (`Fisher-Yates`), jitter nhỏ (`±0.015`) và cỡ hạt vừa phải (`gl_PointSize` ~`26–28 / -mvPos.z`) để hạt vừa tách nét sắc sảo vừa giữ đủ độ sáng của chữ tiếng Việt.

4. **Tự Do Xoay Đổi Góc Nhìn & Thu Phóng Ở Mọi Pha**:
   - Hỗ trợ kéo xoay (`orbitYaw`/`orbitPitch`) và `wheel` zoom ở **tất cả các pha (0 → 3)** (bao gồm lúc đang xem sách/mô hình trước cao trào). Phân biệt rõ `dragDist <= 8px` (chạm tương tác / lật trang) và `dragDist > 8px` (xoay đổi góc nhìn mượt, không kích hoạt nhầm lật trang).

5. **Tỷ Lệ Chủ Thể – Mật Độ Mảnh Ghép – Bảng Thông Tin Gọn**:
   - Các mô hình ghép khối 3D (Rubik, tinh thể ghép mảnh) cần mật độ lưới mịn đẹp (`~100–130` mảnh thay vì khối thô thưa) và ưu tiên tỷ lệ chủ thể lớn nổi bật làm trung tâm.
   - **Bảng Khắc Tên 3D** phải giữ kích thước gọn nhẹ tinh tế (`scale` hợp lý, tách thoáng trên `#phase-pill`), không phóng to lấn át Trái Tim/Chủ thể chính; khung ảnh quay quanh cần quỹ đạo đủ rộng để không che chắn tâm chủ thể.

6. **Kiểm Tra Ảnh Chụp & Checklist Phát Hành Bắt Buộc**:
   - Trước khi báo hoàn thành chỉnh sửa/template mới, phải kiểm tra trực tiếp ảnh chụp render trên cả Desktop (`1280×800`+) và Mobile (`390×844`): độ nét chữ hạt, tỷ lệ chủ thể/bảng tên, `.top-hud` trên mobile đúng chuẩn trái `←` + phải **1 cột dọc icon-only sát mép phải** (không hiện chữ, icon âm thanh là `🔊`/`🔇`), `.bottom-dock` giữ đúng 1 hàng ngang.
   - Kiểm tra đủ 4 chế độ URL: bình thường, `?id=QA_VIEWER_TEST` (ẩn 100% `.creator-only`), `?id=...&edit_token=...` (form hiện sẵn dữ liệu cũ và nút lưu đổi sang chế độ cập nhật), và `?preview=1` (ẩn sạch HUD, không phát tiếng).
   - Xác nhận không còn tham chiếu `gift-sdk.js` / `GiftSDK`, không gọi trực tiếp `/api/create-order` ngoài `PaymentQrKit`, chạy `npm run build` đồng bộ + bảo vệ `public/` thành công (HTML đã tách `./_s0.min.js`, không còn comment gốc, JS được obfuscate/domain-lock mà source `templates/` vẫn sạch), và test mở mượt toàn bộ template trước khi bàn giao.

7. **Kiểm Soát Mật Độ & Độ Tan Vệt `#trails-canvas` (Tránh Nhòe Chủ Thể 3D)**:
   - Không spawn tia sáng `#trails-canvas` đồng loạt trên hàng trăm mảnh cùng lúc khiến `globalCompositeOperation = 'lighter'` cộng dồn thành vệt xám/trắng nhòe chằng chịt đè lên vật thể 3D.
   - Giới hạn pool hạt/tia đang chạy (tối đa `~60` tia), chỉ phát tia tại điểm chạm hoặc Mảnh Khóa Tâm, và giữ độ xóa nền nhanh (`destination-out` alpha `0.35–0.38`, `decay >= 0.055`) để tia tan sắc nét không gây đục khối pha lê.

8. **Ảnh Kỷ Niệm Gắn Trực Tiếp Lên Ô Bề Mặt & Cơ Chế Lật Mở 3D**:
   - Khi thiết kế chủ thể ghép mảnh nhiều ô (Rubik/Pha Lê), ưu tiên gắn ảnh trực tiếp lên **6 ô mặt trước** phân bố đều (kèm dấu ấn phát sáng nhẹ gợi ý chạm) để người dùng chạm lật mở 180° ngay trên khối thay vì để ảnh bay lơ lửng xung quanh.
   - Mặt ảnh ẩn phía sau mảnh phải đặt `rotation.y = Math.PI` với `side: THREE.FrontSide` (và nhô nhẹ `+Z` khi xoay) để khi lật 180° ảnh không va mảnh kề và chữ/ảnh hiển thị thuận chiều, không bị lật gương; đồng bộ trạng thái lật với điều hướng Trước/Tiếp trong Spotlight.

9. **Ô Nhập Tâm Thư & Text Dài Trong Modal Tùy Chỉnh (4–5 Dòng Thoáng Rộng)**:
   - Mọi `<textarea>` nhập lời tâm thư, tin nhắn, hoặc đoạn text dài trong form tùy chỉnh phải đặt `rows="4"` (khi có từ 2 ô dài xếp chồng) đến `rows="5"` (khi chỉ có 1 ô tâm thư) và CSS riêng: `min-height: 110px–118px; line-height: 1.5; resize: vertical; flex-shrink: 0;` — **cấm** đặt `height` cố định nhỏ (`72px–86px`) hoặc để bị co ép trong flex container gây mất chữ khi cuộn.

---

## 11. Bộ Quy Chuẩn Form Tùy Chỉnh & Tạo QR Dùng Chung (38/38 Templates)

1. **Chuẩn Hành Động Ở `.bottom-dock` & Modal Tùy Chỉnh**:
   - Ngoài `.bottom-dock`, luôn hiển thị đủ nút **Xem Tâm Thư**, **🎨 Tùy Chỉnh**, và nút CTA **`✨ Tạo Link & QR`** (kèm giá).
   - Dùng cờ **`hasCustomized`** (bật `true` khi khách đã từng bấm `👁️ Áp Dụng & Xem Thử` hoặc submit form):
     - Khi chưa tùy chỉnh (`!hasCustomized` và không ở chế độ `?edit_token=`): bấm **`✨ Tạo Link & QR`** ở `.bottom-dock` sẽ **mở Modal Tùy Chỉnh (`#modal-customize`)** để khách rà/nhập nội dung & tải ảnh trước khi thanh toán.
     - Khi khách đã bấm **`👁️ Áp Dụng & Xem Thử`** để xem trước trên 3D (`hasCustomized === true`): bấm **`✨ Tạo Link & QR`** ở `.bottom-dock` đi thẳng sang luồng thanh toán (`PaymentQrKit`), không bắt mở lại form.
   - Ở chân Modal Tùy Chỉnh (`#modal-customize`), luôn đặt đúng 2 nút: **`👁️ Áp Dụng & Xem Thử`** (áp dụng nội dung lên 3D ngay để xem trước) và **`✨ Tạo Link & QR`** (lưu dữ liệu form vào state rồi gọi `PaymentQrKit.createOrderAndPay`).

2. **Thứ Tự Các Trường Chuẩn Trong Form Tùy Chỉnh & Quy Tắc Ô Ảnh Trống Khi Khách Đã Tải Ảnh**:
   - **Hàng 1:** Chip Preset nội dung gợi ý theo dịp (3–4 lựa chọn).
   - **Hàng 2:** `Tên người nhận` | `Tên người gửi` (chia 2 cột đối xứng).
   - **Hàng 3:** Trường đặc thù của mẫu (Ngày kỷ niệm / Số ngày / Danh hiệu / Tuổi...).
   - **Hàng 4:** Ô Tâm thư / Text dài (`<textarea rows="4..5">`, `min-height: 110px–118px`, `line-height: 1.5`).
   - **Hàng 5 (nếu mẫu có ảnh):** Khối upload ảnh hiển thị rõ `X/N ảnh riêng`, lưới thumbnail preview (nếu đang dùng ảnh mẫu phải gắn nhãn `Mẫu #1...` rõ ràng), nút `📸 Tải Ảnh Lên` và `🔄 Khôi Phục Ảnh Mẫu`. **100% Tiếng Việt — cấm để lộ thẻ `<input type="file">` mặc định của trình duyệt (`Choose Files / No file chosen`)**: luôn ẩn `<input type="file" style="display:none;" />` và dùng `<label for="...">` tiếng Việt.
   - **Cấm trộn ảnh mẫu người lạ & không lặp 1 ảnh cho tất cả ô:** Chỉ hiển thị ảnh mẫu khi khách chưa tải ảnh nào (`photos.length === 0`). Ngay khi khách tải ít nhất 1 ảnh riêng (`1 <= photos.length < N`), các khung còn lại trong form phải giữ dạng **ô trống sạch (`#2`, `#3`...)**, và trên 3D các ô chưa có ảnh rơi về tranh/đồ họa nghệ thuật vẽ sẵn (`buildDefaultCrystalArt`) — **không lặp 1 ảnh ra 6 ô giống hệt nhau** và tuyệt đối không ghép xen ảnh người mẫu vào cùng sản phẩm của khách.
   - **Lời nhắn riêng cho từng ảnh (đối với mẫu nhiều ảnh có chú thích):** Khi khách tải `K` ảnh lên, tự động hiển thị đúng `K` dòng nhập lời nhắn ngắn gọn (thumbnail nhỏ + `<input>` lời nhắn) ngay dưới lưới ảnh, kèm nút mở rộng để sửa thêm chú thích các khung còn lại nếu muốn; lời nhắn đồng bộ vào `payload.memories`/`caption` và hiển thị ở màn Spotlight phóng to.
   - **Hàng 6:** Chọn sắc màu / Chủ đề (`theme-chips-row`).

3. **Chuẩn Tạo QR, Chọn Gói, Tip & Popup Cảnh Báo Ảnh Mẫu Trước Khi Thanh Toán**:
   - **100% template** bắt buộc dùng `PaymentQrKit.createOrderAndPay(opts)` (dùng chung 4 gói `1m/6m/1y/lifetime`, Tip `5k/10k/20k/50k`, VietQR, Thiệp QR, Link `/q/...` và `?edit_token=` 3 lượt sửa).
   - Với các template có gắn ảnh mẫu mặc định hoặc hỗ trợ tải ảnh kỷ niệm, khi gọi `PaymentQrKit.createOrderAndPay` truyền:
     - `usesSamplePhotos: true` (nếu mẫu đang dùng ảnh mẫu minh họa khi khách chưa up ảnh)
     - `hasCustomPhotos: state.photos.length > 0`
     - `onUploadPhotos: () => { /* mở lại modal tùy chỉnh & cuộn tới ô chọn ảnh */ }`
   - Khi khách bấm thanh toán trong Modal Tùy Chỉnh mà vẫn chưa tải ảnh riêng (`hasCustomPhotos === false`), `PaymentQrKit` sẽ bật **1 popup cảnh báo riêng (`#pqk-step-sample-warn`) TRƯỚC KHI mở popup chọn gói** (tiêu đề *"Bạn chưa tải ảnh riêng"*, mô tả rõ không lặp câu, với 2 lựa chọn: **`Tiếp tục →`** hoặc **`📸 Tải Ảnh Riêng Ngay`**).
   - **Popup chọn gói thanh toán (`#pqk-step-plan`) chỉ hiển thị chọn gói & mức tip, tuyệt đối không nhồi cảnh báo ảnh mẫu vào bên trong.**


