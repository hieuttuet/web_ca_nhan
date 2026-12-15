import { NextResponse } from 'next/server';
import '../../../../templates-catalog.js';
import { getSupabaseConfig, isAdminAuthorized, unauthorizedResponse } from '../../../../lib/admin-auth';
import { fetchTemplatePriceOverrides } from '../../../../lib/template-prices';

export const dynamic = 'force-dynamic';

const MAX_PRICE = 10000000;

function findTemplate(templateId) {
  return (globalThis.TEMPLATES_CATALOG || []).find((t) => t.id === templateId) || null;
}

// Làm tròn bội 1.000đ; trả 0 nếu không hợp lệ
function normalizePrice(raw) {
  const value = Math.round(Number(raw) / 1000) * 1000;
  return Number.isFinite(value) && value > 0 && value <= MAX_PRICE ? value : 0;
}

export async function GET(req) {
  if (!isAdminAuthorized(req)) return unauthorizedResponse();
  try {
    const overrides = await fetchTemplatePriceOverrides();
    const categories = globalThis.EVENT_CATEGORIES || [];
    const templates = (globalThis.TEMPLATES_CATALOG || []).map((t) => {
      const cat = categories.find((c) => c.id === t.category);
      const custom = overrides[t.id];
      return {
        id: t.id,
        title: t.title,
        category: cat ? `${cat.icon || ''} ${cat.name}`.trim() : t.category,
        defaultPrice: Number(t.price) || 0,
        defaultOldPrice: Number(t.oldPrice) || null,
        price: custom ? custom.price : Number(t.price) || 0,
        oldPrice: custom ? custom.oldPrice : Number(t.oldPrice) || null,
        custom: Boolean(custom)
      };
    });
    return NextResponse.json({ templates });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  if (!isAdminAuthorized(req)) return unauthorizedResponse();
  const cfg = getSupabaseConfig();
  if (!cfg) return NextResponse.json({ error: 'Thiếu cấu hình Supabase' }, { status: 500 });

  try {
    const { templateId, price, oldPrice } = await req.json();
    if (!findTemplate(templateId)) {
      return NextResponse.json({ error: 'Không tìm thấy mẫu trong catalog' }, { status: 400 });
    }
    const cleanPrice = normalizePrice(price);
    if (!cleanPrice) {
      return NextResponse.json({ error: 'Giá bán phải từ 1.000đ đến 10.000.000đ' }, { status: 400 });
    }
    const cleanOldPrice = oldPrice ? normalizePrice(oldPrice) : 0;
    if (oldPrice && cleanOldPrice <= cleanPrice) {
      return NextResponse.json({ error: 'Giá gạch phải lớn hơn giá bán (bỏ trống nếu không dùng)' }, { status: 400 });
    }

    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/template_prices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.supabaseKey,
        Authorization: `Bearer ${cfg.supabaseKey}`,
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify({
        template_id: templateId,
        price: cleanPrice,
        old_price: cleanOldPrice || null,
        updated_at: new Date().toISOString()
      })
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      const missingTable = /template_prices/.test(detail) && /does not exist|schema cache/i.test(detail);
      return NextResponse.json(
        { error: missingTable ? 'Chưa tạo bảng template_prices: chạy đoạn SQL trong supabase_schema.sql' : 'Lưu giá thất bại' },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true, templateId, price: cleanPrice, oldPrice: cleanOldPrice || null });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Về giá mặc định trong templates-catalog.js
export async function DELETE(req) {
  if (!isAdminAuthorized(req)) return unauthorizedResponse();
  const cfg = getSupabaseConfig();
  if (!cfg) return NextResponse.json({ error: 'Thiếu cấu hình Supabase' }, { status: 500 });

  try {
    const templateId = new URL(req.url).searchParams.get('templateId');
    if (!templateId) return NextResponse.json({ error: 'Thiếu templateId' }, { status: 400 });
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/template_prices?template_id=eq.${encodeURIComponent(templateId)}`, {
      method: 'DELETE',
      headers: { apikey: cfg.supabaseKey, Authorization: `Bearer ${cfg.supabaseKey}` }
    });
    if (!res.ok) return NextResponse.json({ error: 'Đặt lại giá thất bại' }, { status: 500 });
    return NextResponse.json({ success: true, templateId });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
