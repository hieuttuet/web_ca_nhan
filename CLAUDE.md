# CLAUDE.md

Website bán quà tặng số 3D cá nhân hóa (tiếng Việt). Next.js 14 lo API, trang pháp lý, admin và link chia sẻ; mỗi template là một trang HTML/CSS/JS thuần (Three.js r128, Canvas). Dữ liệu ở Supabase (REST), thanh toán VietQR + webhook SePay, deploy Vercel.

## Lệnh

```bash
npm run dev                    # đồng bộ nguồn -> public/ rồi next dev :3000
npm run build                  # đồng bộ + mã hóa public/ rồi next build
node scripts/sync-public.js    # chỉ đồng bộ (đưa public/ về bản chưa mã hóa để test tĩnh)
```

## Ba điều quan trọng nhất

1. Chỉ sửa file nguồn (`templates/`, `shared/`, `index.html`, `templates-catalog.js`), **không sửa bản sao trong `public/`**. Bản sao này sinh lúc `dev`/`build` và không nằm trong git.
2. `templateId` trong template = `id` trong `templates-catalog.js`. Khi đổi giá, sửa cả `CATALOG_BASE_PRICES` trong `shared/payment-qr-kit.js`.
3. Template tạo đơn chỉ qua `PaymentQrKit`; phần dành cho người mua gắn class `creator-only`. Việc đã có trong `shared/` (nén ảnh, ảnh mẫu, phễu, thanh toán) thì gọi kit, không viết lại trong template.

## Nguyên tắc làm việc

1. **Nghĩ trước khi code.** Nói rõ giả định. Yêu cầu có nhiều cách hiểu thì nêu ra rồi hỏi, không tự chọn ngầm. Có cách đơn giản hơn thì đề xuất. Chỗ nào chưa rõ thì dừng lại hỏi.
2. **Đơn giản trước.** Viết ít code nhất mà vẫn giải quyết được vấn đề. Không thêm tính năng, lớp trừu tượng hay tùy biến không ai yêu cầu. Không xử lý lỗi cho tình huống không thể xảy ra.
3. **Sửa đúng chỗ.** Chỉ đụng tới phần cần sửa. Không "cải thiện" code, comment hay format bên cạnh. Không refactor thứ đang chạy đúng. Bám theo style sẵn có. Thấy code chết không liên quan thì báo, không tự xóa. Chỉ dọn những biến/hàm mà chính thay đổi của mình làm thừa ra. Mỗi dòng thay đổi phải truy được về yêu cầu của người dùng.
4. **Làm theo mục tiêu kiểm chứng được.** Đổi việc thành tiêu chí đo được. Ví dụ "sửa lỗi" thành "dựng lại lỗi bằng test rồi làm test đó qua"; "refactor" thành "test qua cả trước và sau khi sửa". Việc nhiều bước thì nêu kế hoạch ngắn kèm cách kiểm tra từng bước, rồi lặp tới khi kiểm chứng xong.

## Quy tắc chi tiết

Nằm trong `.claude/rules/` (tự nạp):
- `architecture.md`: tech stack, cấu trúc thư mục, cơ chế `public/`, luồng đơn hàng, biến môi trường.
- `coding-style.md`: quy ước code, nội dung tiếng Việt, checklist kiểm tra.
- `templates.md`: quy tắc template, HUD, PaymentQrKit (nạp khi làm việc với `templates/`, `shared/`, catalog, `index.html`).
- `api-backend.md`: mẫu route handler, Supabase, bảo mật đơn hàng (nạp khi làm việc với `app/`, `lib/`, `components/`).

Tài liệu gốc của dự án: [README.md](README.md) (tổng quan + Tiêu Chuẩn template §1–§4) và [.agents/rules/3d-visual.md](.agents/rules/3d-visual.md) (chuẩn đồ họa 3D).
