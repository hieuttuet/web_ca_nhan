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
  amount integer not null default 29000,    -- Số tiền tổng thanh toán = base_amount + gói + tip_amount (VNĐ)
  plan_id text not null default 'lifetime', -- '1m' | '6m' | '1y' | 'lifetime'
  duration_days integer,                    -- 30 | 180 | 365 | NULL (vĩnh viễn)
  base_amount integer,                      -- Giá gốc của mẫu (VNĐ)
  tip_amount integer not null default 0,    -- Tiền Tip trà đá (VNĐ)
  status text not null default 'PENDING',   -- 'PENDING' (Chờ TT) hoặc 'PAID' (Đã thanh toán)
  transaction_id text,                      -- Mã giao dịch ngân hàng từ SePay
  paid_at timestamptz,                      -- Thời điểm thanh toán thành công
  expires_at timestamptz,                   -- Hạn dùng (tính từ paid_at + duration_days; NULL nếu vĩnh viễn)
  storage_cleaned_at timestamptz,           -- Thời điểm đã dọn ảnh Storage khi quá hạn grace period
  terms_accepted_at timestamptz,            -- Thời điểm khách tick đồng ý điều khoản (giờ server, bằng chứng đối soát)
  terms_version text,                       -- Phiên bản điều khoản đã đồng ý (TERMS_VERSION trong lib/legal-config.js)
  created_at timestamptz default now()
);

-- Nâng cấp an toàn cho bảng orders đang chạy sẵn (không làm mất dữ liệu cũ)
alter table public.orders
  add column if not exists plan_id text not null default 'lifetime',
  add column if not exists duration_days integer,
  add column if not exists base_amount integer,
  add column if not exists tip_amount integer not null default 0,
  add column if not exists expires_at timestamptz,
  add column if not exists storage_cleaned_at timestamptz,
  add column if not exists terms_accepted_at timestamptz,
  add column if not exists terms_version text;

-- Tạo index tra cứu đơn hàng, dọn ảnh hết hạn và thống kê doanh thu cực nhanh
create index if not exists idx_orders_order_code on public.orders (order_code);
create index if not exists idx_orders_paid_expired_uncleaned
  on public.orders (expires_at)
  where status = 'PAID' and expires_at is not null and storage_cleaned_at is null;
create index if not exists idx_orders_paid_at
  on public.orders (paid_at desc)
  where status = 'PAID';

-- Đồng bộ dữ liệu từ payload._meta (nếu có đơn tạo trước khi thêm cột) sang các cột riêng
update public.orders
set
  plan_id = coalesce(payload->'_meta'->>'planId', plan_id, 'lifetime'),
  duration_days = coalesce((payload->'_meta'->>'durationDays')::integer, duration_days),
  base_amount = coalesce((payload->'_meta'->>'baseAmount')::integer, base_amount, amount),
  tip_amount = coalesce((payload->'_meta'->>'tipAmount')::integer, tip_amount, 0),
  expires_at = coalesce((payload->'_meta'->>'expiresAt')::timestamptz, expires_at)
where payload ? '_meta';

-- Bật Row Level Security (RLS) để bảo mật tuyệt đối:
-- Toàn bộ đọc/ghi bảng orders đều thực hiện qua Next.js Server API (SUPABASE_SERVICE_ROLE_KEY),
-- không mở public select trực tiếp trên PostgREST để bảo vệ payload._meta (editTokenHash, gói, hạn dùng).
alter table public.orders enable row level security;
drop policy if exists "Allow public read paid orders" on public.orders;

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

-- ============================================================================
-- PHỄU BÁN HÀNG (FUNNEL EVENTS): thống kê ẩn danh, không lưu IP / tên / nội dung quà
-- Bước: home_view → view → customize → checkout → order; số đơn đã trả lấy từ bảng orders.
-- gift_view = người nhận mở quà. Ghi qua POST /api/track, đọc qua GET /api/admin/funnel.
-- ============================================================================
create table if not exists public.funnel_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null,                      -- home_view | view | customize | checkout | order | gift_view
  template_id text not null default '',     -- id trong templates-catalog.js ('' với home_view)
  session_id text not null,                 -- mã phiên ngẫu nhiên theo tab (sessionStorage)
  source text not null default 'direct',    -- tiktok | facebook | zalo | search | direct | other
  device text not null default 'mobile'     -- mobile | desktop
);

create index if not exists idx_funnel_events_created_at on public.funnel_events (created_at desc);

-- Chỉ server (service role) đọc/ghi
alter table public.funnel_events enable row level security;

-- Gom số phiên duy nhất theo mẫu / bước / nguồn / thiết bị trong khoảng thời gian
create or replace function public.funnel_summary(p_since timestamptz, p_until timestamptz)
returns table (template_id text, event text, source text, device text, sessions bigint)
language sql stable
set search_path = public
as $$
  select e.template_id, e.event, e.source, e.device, count(distinct e.session_id)::bigint
  from public.funnel_events e
  where e.created_at >= p_since and e.created_at < p_until
  group by 1, 2, 3, 4;
$$;

-- Đơn đã thanh toán và doanh thu theo mẫu (tính theo thời điểm thanh toán)
create or replace function public.funnel_paid_orders(p_since timestamptz, p_until timestamptz)
returns table (template_id text, paid bigint, revenue bigint)
language sql stable
set search_path = public
as $$
  select o.template_type, count(*)::bigint, coalesce(sum(o.amount), 0)::bigint
  from public.orders o
  where o.status = 'PAID' and o.paid_at >= p_since and o.paid_at < p_until
  group by 1;
$$;

revoke execute on function public.funnel_summary(timestamptz, timestamptz) from public, anon, authenticated;
revoke execute on function public.funnel_paid_orders(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.funnel_summary(timestamptz, timestamptz) to service_role;
grant execute on function public.funnel_paid_orders(timestamptz, timestamptz) to service_role;





-- ==========================================
-- BẢNG GIÁ MẪU CHỈNH TỪ ADMIN (tab 💰 Giá mẫu)
-- Mẫu không có dòng ở đây dùng giá trong templates-catalog.js.
-- ==========================================
create table if not exists public.template_prices (
  template_id text primary key,             -- id trong templates-catalog.js
  price integer not null check (price > 0), -- giá bán (VNĐ, bội 1.000)
  old_price integer,                        -- giá gạch ngang, null = không hiện
  updated_at timestamptz not null default now()
);

-- Chỉ server (service role) đọc/ghi
alter table public.template_prices enable row level security;

-- ==========================================
-- MIGRATION MỘT LẦN: ĐỔI ĐỊA CHỈ ẢNH SUPABASE -> /img/...
-- Chỉ chạy SAU KHI bản code có rewrite `/img/:path*` (next.config.mjs) đã chạy trên Vercel.
-- Chạy lại nhiều lần vẫn an toàn (lần sau không còn dòng nào khớp).
-- ==========================================
-- Xem trước số dòng sẽ đổi:
-- select count(*) from public.orders where payload::text like '%/storage/v1/object/public/gift-photos/%';
-- select count(*) from public.complaints where evidence_url like '%/storage/v1/object/public/gift-photos/%';
update public.orders
set payload = regexp_replace(
  payload::text,
  'https?://[^"/]+/storage/v1/object/public/gift-photos/',
  '/img/',
  'g'
)::jsonb
where payload::text like '%/storage/v1/object/public/gift-photos/%';

update public.complaints
set evidence_url = regexp_replace(
  evidence_url,
  '^https?://[^/]+/storage/v1/object/public/gift-photos/',
  '/img/'
)
where evidence_url like '%/storage/v1/object/public/gift-photos/%';
