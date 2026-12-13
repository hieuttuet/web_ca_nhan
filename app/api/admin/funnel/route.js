import { NextResponse } from 'next/server';
import '../../../../templates-catalog.js';
import { isAdminAuthorized, unauthorizedResponse, getSupabaseConfig } from '../../../../lib/admin-auth';

export const dynamic = 'force-dynamic';

const STEPS = ['home_view', 'view', 'customize', 'checkout', 'order', 'gift_view'];
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// Mốc bắt đầu = 00:00 giờ Việt Nam của (days - 1) ngày trước
function computeRange(days) {
  const now = Date.now();
  const vnMidnight = Math.floor((now + VN_OFFSET_MS) / DAY_MS) * DAY_MS - VN_OFFSET_MS;
  return {
    since: new Date(vnMidnight - (days - 1) * DAY_MS).toISOString(),
    until: new Date(now + 60 * 1000).toISOString()
  };
}

async function callRpc(cfg, name, args) {
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: cfg.supabaseKey,
      Authorization: `Bearer ${cfg.supabaseKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args),
    cache: 'no-store'
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const missing = res.status === 404 || /could not find|does not exist|PGRST202/i.test(text);
    throw new Error(
      missing
        ? 'Chưa tạo bảng/hàm phễu bán hàng. Hãy chạy phần "PHỄU BÁN HÀNG" trong supabase_schema.sql trên Supabase.'
        : `Lỗi đọc thống kê (${res.status})`
    );
  }
  const rows = await res.json().catch(() => []);
  return Array.isArray(rows) ? rows : [];
}

function emptyCounts() {
  const c = { paid: 0, revenue: 0 };
  STEPS.forEach((s) => (c[s] = 0));
  return c;
}

export async function GET(req) {
  if (!isAdminAuthorized(req)) return unauthorizedResponse();
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return NextResponse.json({ error: 'Chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY' }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const days = Math.min(365, Math.max(1, parseInt(searchParams.get('days') || '7', 10) || 7));
    const { since, until } = computeRange(days);
    const args = { p_since: since, p_until: until };

    const [eventRows, paidRows] = await Promise.all([
      callRpc(cfg, 'funnel_summary', args),
      callRpc(cfg, 'funnel_paid_orders', args)
    ]);

    const catalog = globalThis.TEMPLATES_CATALOG || [];
    const byTemplate = new Map();
    const bySource = new Map();
    const byDevice = new Map();
    const totals = emptyCounts();

    const bucket = (map, key) => {
      if (!map.has(key)) map.set(key, emptyCounts());
      return map.get(key);
    };

    for (const r of eventRows) {
      const n = Number(r.sessions) || 0;
      if (!STEPS.includes(r.event)) continue;
      totals[r.event] += n;
      bucket(bySource, r.source || 'other')[r.event] += n;
      bucket(byDevice, r.device || 'mobile')[r.event] += n;
      if (r.template_id) bucket(byTemplate, r.template_id)[r.event] += n;
    }

    for (const r of paidRows) {
      const paid = Number(r.paid) || 0;
      const revenue = Number(r.revenue) || 0;
      totals.paid += paid;
      totals.revenue += revenue;
      const row = bucket(byTemplate, r.template_id || 'khac');
      row.paid += paid;
      row.revenue += revenue;
    }

    const templates = Array.from(byTemplate.entries())
      .map(([id, c]) => {
        const t = catalog.find((x) => x.id === id);
        return { id, title: t ? t.title : id, category: t ? t.category : '', ...c };
      })
      .sort((a, b) => b.revenue - a.revenue || b.view - a.view);

    const toList = (map) =>
      Array.from(map.entries())
        .map(([key, c]) => ({ key, ...c }))
        .sort((a, b) => b.view + b.home_view - (a.view + a.home_view));

    return NextResponse.json({
      days,
      since,
      until,
      totals,
      templates,
      sources: toList(bySource),
      devices: toList(byDevice)
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Không thể tải thống kê phễu.' }, { status: 500 });
  }
}
