import { NextResponse } from 'next/server';
import { getSupabaseConfig, isAdminAuthorized, unauthorizedResponse } from '../../../../lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  if (!isAdminAuthorized(req)) return unauthorizedResponse();
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return NextResponse.json({ error: 'Chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY' }, { status: 500 });
  }

  try {
    const url = `${cfg.supabaseUrl}/rest/v1/reviews?select=id,author_name,template_id,template_title,rating,comment,is_visible,created_at&order=created_at.desc&limit=100`;
    const res = await fetch(url, {
      headers: {
        apikey: cfg.supabaseKey,
        Authorization: `Bearer ${cfg.supabaseKey}`
      },
      cache: 'no-store'
    });
    if (!res.ok) {
      return NextResponse.json({ error: 'Không tải được bảng reviews từ Supabase' }, { status: 500 });
    }
    const rows = await res.json().catch(() => []);
    return NextResponse.json({ reviews: Array.isArray(rows) ? rows : [] });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  if (!isAdminAuthorized(req)) return unauthorizedResponse();
  const cfg = getSupabaseConfig();
  if (!cfg) return NextResponse.json({ error: 'Thiếu cấu hình Supabase' }, { status: 500 });

  try {
    const { id, is_visible } = await req.json();
    if (!id || typeof is_visible !== 'boolean') {
      return NextResponse.json({ error: 'Thiếu id hoặc is_visible không hợp lệ' }, { status: 400 });
    }
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.supabaseKey,
        Authorization: `Bearer ${cfg.supabaseKey}`
      },
      body: JSON.stringify({ is_visible })
    });
    if (!res.ok) {
      return NextResponse.json({ error: 'Cập nhật trạng thái hiển thị thất bại' }, { status: 500 });
    }
    return NextResponse.json({ success: true, id, is_visible });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  if (!isAdminAuthorized(req)) return unauthorizedResponse();
  const cfg = getSupabaseConfig();
  if (!cfg) return NextResponse.json({ error: 'Thiếu cấu hình Supabase' }, { status: 500 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Thiếu id đánh giá' }, { status: 400 });

    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        apikey: cfg.supabaseKey,
        Authorization: `Bearer ${cfg.supabaseKey}`
      }
    });
    if (!res.ok) {
      return NextResponse.json({ error: 'Xóa đánh giá thất bại' }, { status: 500 });
    }
    return NextResponse.json({ success: true, id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
