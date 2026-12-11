---
paths:
  - "app/**"
  - "lib/**"
  - "components/**"
  - "supabase_schema.sql"
  - "vercel.json"
---

# Quy tắc API & Backend

## Mẫu route handler
- File `app/api/<tên>/route.js` export `GET`/`POST`/`PATCH`/`DELETE(req)`. Route đọc DB khai báo `export const dynamic = 'force-dynamic';`. Riêng `og` chạy `runtime = 'edge'`, không dùng được `fs` hay `crypto` của Node.
- Toàn bộ thân handler bọc trong `try/catch`, trả về `NextResponse.json({ error: '<thông báo tiếng Việt>' }, { status })`.
- Đọc `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` ngay trong handler. Thiếu thì trả 500 kèm thông báo cấu hình (có thể dùng `getSupabaseConfig()` trong `lib/admin-auth.js`).
- Gọi Supabase REST bằng `fetch`, header `apikey` + `Authorization: Bearer <key>`. Truy vấn dạng `/rest/v1/<bảng>?<cột>=eq.${encodeURIComponent(v)}&select=*`. Lúc đọc dùng `cache: 'no-store'`, lúc ghi cần dữ liệu trả về thì thêm `Prefer: 'return=representation'`.
- **Tương thích schema cũ**: nếu ghi cột mới bị lỗi `isMissingColumnSchemaError(...)`, thử lại không có cột đó (xem `create-order`, `sepay-webhook`). Thêm cột mới thì giữ nguyên mẫu này và cập nhật `supabase_schema.sql`.
- Cần catalog phía server thì `import '../../../templates-catalog.js';` rồi đọc `globalThis.TEMPLATES_CATALOG`.

## Bảo mật & dữ liệu đơn
- Admin: kiểm tra `isAdminAuthorized(req)` (header `x-admin-key` so với `ADMIN_PASSWORD`, nếu không có thì so với `SEPAY_API_KEY`). Không có khóa nào thì **mở tự do**, không được dựa vào hành vi này.
- Webhook SePay kiểm tra `SEPAY_API_KEY` (header `Apikey`/`Bearer`, query hoặc body). Cron kiểm tra `CRON_SECRET`.
- Edit token: chỉ lưu `hashEditToken(...)` trong `payload._meta.editTokenHash`, so sánh bằng `verifyEditToken` (timing-safe). Mỗi đơn có tối đa `DEFAULT_EDITS_LIMIT` = 3 lượt sửa.
- Dữ liệu trả cho người nhận phải đi qua `stripPrivateOrderMeta`. Đơn đã xóa (`_meta.deletedAt`) và đơn hết hạn (`isOrderExpired`) phải được xử lý riêng.
- Giá luôn tính phía server từ catalog. Không tin `amount` client gửi lên. Tiền làm tròn bội 1.000đ (`normalizeTipAmount`).
- Ảnh: data URL được upload vào bucket `gift-photos` tại `<orderCode>/<key>.<ext>` qua `uploadPayloadImages`. Các key ảnh đơn đã biết: `framePhoto`, `photoDataUrl`, `moonPhoto`, `photos[]`. Template thêm key ảnh mới thì phải bổ sung vào đây.

## Trang Next.js
- Trang pháp lý dùng `LegalPageLayout` + `LegalSection`, export `metadata` tiếng Việt, lấy thông tin từ `LEGAL_INFO`.
- Mỗi API mới hoặc biến môi trường mới phải được cập nhật trong `README.md` (mục Luồng Đơn Hàng / Biến Môi Trường).
