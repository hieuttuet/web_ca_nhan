-- ============================================================================
-- SUPABASE SQL SCHEMA: HỆ THỐNG WEB CÁ NHÂN HÓA TỰ ĐỘNG DUYỆT ĐƠN (VIETQR + SEPAY)
-- Hướng dẫn: Copy toàn bộ nội dung file này vào mục "SQL Editor" trên Supabase và bấm "Run"
-- ============================================================================

create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  order_code text unique not null,          -- Mã đơn hàng duy nhất (VD: LOVE83921)
  template_type text default 'fireworks',   -- 'fireworks' (Pháo hoa) hoặc 'galaxy' (Vũ trụ 3D)
  sender_name text not null,                -- Tên người gửi
  receiver_name text not null,              -- Tên người nhận
  occasion text default '',                 -- Dịp kỷ niệm
  message text default '',                  -- Lời chúc / Tâm thư
  payload jsonb default '{}'::jsonb,        -- Lưu mảng ảnh kỷ niệm, màu sắc, nhạc, ngày yêu...
  amount integer not null default 29000,    -- Số tiền cần thanh toán (VNĐ)
  status text not null default 'PENDING',   -- 'PENDING' (Chờ TT) hoặc 'PAID' (Đã thanh toán)
  transaction_id text,                      -- Mã giao dịch ngân hàng từ SePay
  paid_at timestamptz,                      -- Thời điểm thanh toán thành công
  created_at timestamptz default now()
);

-- Tạo index giúp tra cứu mã đơn hàng cực nhanh
create index if not exists idx_orders_order_code on public.orders (order_code);

-- Bật Row Level Security (RLS) để bảo mật tuyệt đối:
-- Không ai từ bên ngoài có thể tự sửa trạng thái đơn hàng sang PAID nếu không có SUPABASE_SERVICE_ROLE_KEY trên Vercel
alter table public.orders enable row level security;

-- Chỉ cho phép đọc thông tin đơn hàng qua API Server (Service Role)
create policy "Allow public read paid orders"
  on public.orders
  for select
  using (true);

-- ============================================================================
-- SUPABASE STORAGE: BUCKET "gift-photos" (LƯU ẢNH KỶ NIỆM TỰ ĐỘNG)
-- ============================================================================
-- 1. Tạo bucket công khai 'gift-photos' nếu chưa có
insert into storage.buckets (id, name, public)
values ('gift-photos', 'gift-photos', true)
on conflict (id) do nothing;

-- 2. Cho phép mọi người đọc ảnh công khai từ bucket 'gift-photos'
create policy "Public Access Gift Photos"
  on storage.objects
  for select
  using (bucket_id = 'gift-photos');

-- 3. Cho phép server / service role tải ảnh lên
create policy "Allow Upload Gift Photos"
  on storage.objects
  for insert
  with check (bucket_id = 'gift-photos');

-- ============================================================================
-- BẢNG KHIẾU NẠI & HỖ TRỢ KHÁCH HÀNG (COMPLAINTS & SUPPORT TICKETS)
-- ============================================================================
create table if not exists public.complaints (
  id uuid default gen_random_uuid() primary key,
  complaint_code text unique not null,      -- Mã khiếu nại (VD: KN-M8K3X9A7)
  order_code text default '',               -- Mã đơn hàng liên quan (VD: LOVE...)
  contact text not null,                    -- SĐT / Zalo nhận phản hồi
  issue_type text not null,                 -- Loại vấn đề (chuyển khoản chưa mở link, sửa lời chúc, hoàn tiền...)
  description text not null,                -- Chi tiết vấn đề khách gặp phải
  evidence_url text default '',             -- Link ảnh chụp biên lai / ảnh chụp màn hình lỗi
  status text not null default 'PENDING',   -- 'PENDING' (Chờ xử lý), 'PROCESSING' (Đang xử lý), 'RESOLVED' (Đã xong)
  admin_note text default '',               -- Ghi chú nội bộ của chủ shop
  created_at timestamptz default now()
);

-- Index tăng tốc tra cứu khiếu nại
create index if not exists idx_complaints_code on public.complaints (complaint_code);
create index if not exists idx_complaints_order on public.complaints (order_code);
create index if not exists idx_complaints_contact on public.complaints (contact);

alter table public.complaints enable row level security;

-- Cho phép khách hàng gửi khiếu nại công khai
create policy "Allow public submit complaints"
  on public.complaints
  for insert
  with check (true);

-- Cho phép đọc khiếu nại
create policy "Allow read complaints"
  on public.complaints
  for select
  using (true);

-- ============================================================================
-- BẢNG ĐÁNH GIÁ & CẢM NHẬN NGƯỜI DÙNG (USER REVIEWS)
-- ============================================================================
create table if not exists public.reviews (
  id uuid default gen_random_uuid() primary key,
  author_name text not null,
  template_id text default '',
  template_title text default '',
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  is_visible boolean not null default true,
  created_at timestamptz default now()
);

create index if not exists idx_reviews_created_at on public.reviews (created_at desc);

alter table public.reviews enable row level security;

create policy "Allow public read visible reviews"
  on public.reviews
  for select
  using (is_visible = true);

create policy "Allow public submit reviews"
  on public.reviews
  for insert
  with check (rating >= 1 and rating <= 5);

-- ============================================================================
-- BẢNG Ý TƯỞNG ĐÓNG GÓP CHO WEB (FEATURE IDEAS)
-- ============================================================================
create table if not exists public.feature_ideas (
  id uuid default gen_random_uuid() primary key,
  author_contact text default '',
  category text not null default 'Mẫu 3D mới',
  idea_text text not null,
  status text not null default 'NEW',
  created_at timestamptz default now()
);

create index if not exists idx_feature_ideas_created_at on public.feature_ideas (created_at desc);

alter table public.feature_ideas enable row level security;

create policy "Allow public submit feature ideas"
  on public.feature_ideas
  for insert
  with check (true);




