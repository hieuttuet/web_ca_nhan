---
paths:
  - "templates/**"
  - "shared/**"
  - "templates-catalog.js"
  - "index.html"
---

# Quy tắc Template quà tặng

Nguồn chuẩn chi tiết (đọc khi tạo hoặc sửa template):
- Phần **Tiêu Chuẩn** trong `README.md` (§1–§4). Code có trích dẫn kiểu “README §4.3”, nên **không đánh số lại** các mục này.
- `.agents/rules/3d-visual.md`: render/camera/hiệu năng, ánh sáng, hạt, HUD, `PaymentQrKit`, quy tắc thực chiến (§10) và form tùy chỉnh (§11).
- Template tham chiếu: `templates/holiday/christmas-tree-3d`, `templates/anniversary/love-tree-3d`, `templates/holiday/tet-fireworks`.

## Cấu trúc bắt buộc
- Nạp `../../../shared/payment-qr-kit.js`, ngay sau đó `../../../shared/audio-policy-kit.js` (phải đứng trước script của template), và `../../../shared/tiktok-mode.js`. Three.js nạp từ `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`.
- Khởi tạo bằng `PaymentQrKit.init({ templateId, onGiftLoaded, onDemoMode, onCreateMode })`. Tạo đơn **chỉ** qua `PaymentQrKit.createOrderAndPay({...})`. Không gọi `/api/create-order` trực tiếp, không dùng `gift-sdk.js` / `GiftSDK`.
- `templateId` trong template = `id` trong `templates-catalog.js`. Tên biến trạng thái có thể là `appState` hoặc `state` tùy template.
- Mọi nút, link, modal chỉ dành cho người mua phải có class **`creator-only`**.
- Dùng ID chuẩn để `PaymentQrKit` tự xử lý chế độ sửa sau mua: mở form `#btn-customize` / `#btn-open-customize` / `#btn-open-creator`; lưu/thanh toán `#btn-pay` / `#btn-open-payment` / `#btn-create-order` / `#btn-submit-creator`. Mỗi lần mở form phải đồng bộ ngược state lên các ô nhập (`syncModalInputsFromState()`).
- Form tùy chỉnh:
  - Gọi `createOrderAndPay` với đúng tên trường `senderName`, `receiverName`, `occasion`, `message`, `payload`. Không dùng `sender` / `receiver` / `customData`: kit vẫn tự đổi tên nhưng sẽ cảnh báo trên console.
  - Nút `#btn-modal-pay` nằm trong form: `tiktok-mode.js` tự bấm `#btn-apply-custom` trước rồi mới bấm nút thanh toán ở dock. Nếu form không có nút "Áp dụng" thì nút thanh toán trong form phải tự đọc các ô nhập trước khi tạo đơn.
  - **Không tự ẩn `.creator-only`** khi có `?id=`: `tiktok-mode.js` ẩn ở chế độ người nhận, `PaymentQrKit` giữ form ở chế độ sửa. Template tự ẩn bằng `style.display`/`.hidden` sẽ làm người mua không mở được form khi sửa sau mua.
- Phải hoạt động đúng ở 4 chế độ URL: bình thường, `?id=…` (người nhận, ẩn `.creator-only`), `?id=…&edit_token=…` (sửa, form có sẵn dữ liệu cũ), `?preview=1` (ẩn HUD, tắt tiếng).

## Ảnh mẫu (bắt buộc cho mọi template có ảnh)
- Ảnh demo **luôn lấy từ kho `shared/sample-photos/`** (người Việt 18–23 tuổi, webp 512×512) qua `shared/sample-photo-kit.js`. Không dùng tranh vẽ emoji/gradient, ảnh stock ngoài hay ảnh tự vẽ làm ảnh demo chính.
- Nạp `<script src="../../../shared/sample-photo-kit.js"></script>` ngay sau `payment-qr-kit.js`. Nhóm ảnh theo sự kiện: `couple` (kỷ niệm, valentine, lễ hội, 8/3, 20/10, 19/11), `couple_teen` (tỏ tình), `birthday` (sinh nhật).
- API: `SamplePhotoKit.list(set, n)`, `.url(set, idx)`, `.or(set, mảngCũ)`, `.wrapCanvasBuilder(set, hàmVẽ, { when, onReady })`, `.stripSamples(photos)`, `.isSample(url)`.
- Ảnh mẫu **chỉ để hiển thị**: không ghi vào payload đơn hàng. Nếu template lưu ảnh mặc định trong `appState.photos`, phải gắn `fallbackUrl` và gửi đơn qua `SamplePhotoKit.stripSamples(...)`; lần tải ảnh thật đầu tiên phải bỏ hết ảnh mẫu.
- Chỉ dùng ảnh mẫu khi người mua **chưa tải ảnh nào** (không trộn ảnh người lạ với ảnh khách). Người nhận (`?id=` không kèm `edit_token`) không bao giờ thấy ảnh mẫu: kit tự tắt, template quay về tranh vẽ mặc định.
- Thêm ảnh mới vào kho: webp 512×512 (cắt vuông giữa, `quality` ~82), đặt tên `<nhóm>-NN.webp`, rồi khai báo trong `SETS` của `sample-photo-kit.js`.

## Code dùng chung (tách dần khỏi template)
- Việc đã có trong `shared/` thì **gọi kit, không viết lại trong template**:
  - `PaymentQrKit`: tạo đơn/QR, sửa sau mua, chế độ người nhận, nén ảnh (`compressImageFile(file, 720, 0.78)` trả về data URL hoặc `''` khi lỗi, `bindPhotoUploader`).
  - `SamplePhotoKit`: ảnh mẫu.
  - `funnel-track.js`: thống kê phễu, `payment-qr-kit.js` tự nạp nên template không cần làm gì. Muốn nút tùy chỉnh được đếm thì dùng ID chuẩn `#btn-customize` / `#btn-open-customize` / `#btn-open-creator`.
  - `audio-policy-kit.js`: pill mở khóa autoplay, tự tắt tiếng khi mở Studio (bắt nút mở form ID chuẩn, bật lại khi form đóng). Form mở bằng nút khác thì gọi `AudioPolicyKit.studioOpened()` / `.studioClosed()`. Template chỉ lo bộ âm thanh riêng và nút loa.
  - `tiktok-mode.js`: nút quay, `?preview=1`.
- Khi sửa một template mà gặp đoạn trùng với kit (FileReader + resize, tự gọi API đơn hàng…), chuyển sang dùng kit luôn trong lần sửa đó.
- Chỉ đưa vào `shared/` những hành vi **mọi template phải giống nhau** (chuẩn kỹ thuật, dữ liệu, thanh toán). Phần hình ảnh/cảnh 3D riêng của từng mẫu giữ trong template.

## HUD & âm thanh
- `.top-hud`: bên trái `← Trang chủ` (`creator-only`). Bên phải là các nút phụ, nút loa `🔊`/`🔇` (không dùng `🎵`) và nút `📹`. Trên mobile các nút bên phải xếp thành cột dọc, chỉ hiện icon.
- `.bottom-dock`: một hàng ngang gồm `💌 Tâm Thư`, `🎨 Tùy Chỉnh` và **duy nhất một** CTA `✨ Tạo Link & QR`.
- Âm thanh bật sẵn khi mở demo: template thử phát ngay lúc tải trang. Bị chặn autoplay thì `AudioPolicyKit` tự hiện pill và mở khóa ở lần chạm đầu. **Tắt tiếng khi mở Studio do kit lo**, không viết thêm trong template.
- Nút chuyển ảnh chỉ hiện mũi tên (giữ `aria-label`). `<textarea>` tâm thư dùng `rows="4"`–`"5"`, `min-height` ~110px.

## Khi thêm / đổi giá template
1. Copy một template tham chiếu cùng thể loại, hoặc `_starter-template`. Lưu ý starter đang dùng đường dẫn tuyệt đối `/shared/...` và chưa có HUD chuẩn, nên phải sửa sang đường dẫn tương đối `../../../`.
2. Thêm mục vào mảng `*_TEMPLATES` đúng sự kiện trong `templates-catalog.js` (`id`, `category`, `title`, `subtitle`, `badge`, `price` chẵn nghìn, `oldPrice`, `engineUrl`, `features`, `preset`, `previewEmoji`, `previewGradient`, `isHot`/`hotRank`, `salesCount`).
3. **Đồng bộ giá trong `CATALOG_BASE_PRICES` ở `shared/payment-qr-kit.js`.** Bảng này chép lại giá từ catalog để hiển thị phía client. Server luôn tính theo catalog, nên nếu hai nơi lệch nhau, số tiền khách thấy sẽ khác số tiền trong mã QR.
4. Chạy `node scripts/sync-public.js` rồi kiểm tra theo checklist trong `coding-style.md`.

## Mâu thuẫn đã biết giữa các tài liệu
- Breakpoint mobile và kích thước nút HUD: README §1.1 ghi `<= 768px`, nút `38px`; `3d-visual.md` §7/§10 ghi `<= 520px`, nút `34px`. Khi sửa một template, giữ theo giá trị template đó đang dùng. Khi tạo template mới, hỏi người dùng nên theo chuẩn nào nếu chưa có quyết định.
