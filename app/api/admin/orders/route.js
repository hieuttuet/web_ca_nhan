import { NextResponse } from 'next/server';
import {
  ORDER_PLANS,
  computeExpiresAtIso,
  computePayloadWithPaidExpiry,
  isMissingColumnSchemaError
} from '../../../../lib/order-utils';
import { purgeOrderContentAndPhotos } from '../../../../lib/cleanup-pending';

export const dynamic = 'force-dynamic';

function isAuthorized(req) {
  const adminKey = (process.env.ADMIN_PASSWORD || process.env.SEPAY_API_KEY || '').trim();
  if (!adminKey) return true;
  const provided = (req.headers.get('x-admin-key') || '').trim();
  return provided === adminKey;
}

export async function GET(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { error: 'Vui lòng nhập đúng mật khẩu Admin (SEPAY_API_KEY) ở khung phía trên để xem dữ liệu.' },
      { status: 401 }
    );
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY' }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || '';
    const q = (searchParams.get('q') || '').trim();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const pageSize = Math.min(100, Math.max(5, parseInt(searchParams.get('pageSize') || '20', 10)));
    const offset = (page - 1) * pageSize;

    let filterQuery = '';
    if (status === 'PAID' || status === 'PENDING') {
      filterQuery += `&status=eq.${status}`;
    }
    if (q) {
      filterQuery += `&or=(order_code.ilike.*${encodeURIComponent(q)}*,receiver_name.ilike.*${encodeURIComponent(q)}*,sender_name.ilike.*${encodeURIComponent(q)}*)`;
    }

    const baseSelect = 'order_code,template_type,sender_name,receiver_name,occasion,amount,status,created_at,paid_at,payload';
    const richSelect = `${baseSelect},plan_id,duration_days,base_amount,tip_amount,expires_at,storage_cleaned_at`;

    const headersCount = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      Prefer: 'count=exact'
    };
    const headersPlain = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`
    };

    const listBaseUrl = `${supabaseUrl}/rest/v1/orders?order=created_at.desc&limit=${pageSize}&offset=${offset}${filterQuery}`;
    const termsSelect = `${richSelect},terms_accepted_at,terms_version`;

    // Ưu tiên lấy cả cột đồng ý điều khoản; DB chưa có 2 cột này thì dùng bộ cột cũ
    let firstListRes = await fetch(`${listBaseUrl}&select=${termsSelect}`, {
      headers: headersCount,
      cache: 'no-store'
    });
    if (!firstListRes.ok) {
      const termsErr = await firstListRes.text().catch(() => '');
      if (isMissingColumnSchemaError(firstListRes.status, termsErr)) {
        firstListRes = await fetch(`${listBaseUrl}&select=${richSelect}`, { headers: headersCount, cache: 'no-store' });
      }
    }

    let [listRes, paidStatsRes] = await Promise.all([
      Promise.resolve(firstListRes),
      fetch(`${supabaseUrl}/rest/v1/orders?select=amount,plan_id,tip_amount,base_amount,payload&status=eq.PAID`, {
        headers: headersPlain,
        cache: 'no-store'
      })
    ]);

    if (!listRes.ok) {
      const txt = await listRes.text().catch(() => '');
      if (isMissingColumnSchemaError(listRes.status, txt)) {
        [listRes, paidStatsRes] = await Promise.all([
          fetch(`${listBaseUrl}&select=${baseSelect}`, { headers: headersCount, cache: 'no-store' }),
          fetch(`${supabaseUrl}/rest/v1/orders?select=amount,payload&status=eq.PAID`, {
            headers: headersPlain,
            cache: 'no-store'
          })
        ]);
      }
    }

    const orders = await listRes.json().catch(() => []);
    const contentRange = listRes.headers.get('content-range') || '';
    const totalMatch = contentRange.match(/\/(\d+)$/);
    const totalCount = totalMatch ? parseInt(totalMatch[1], 10) : Array.isArray(orders) ? orders.length : 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    const paidRows = await paidStatsRes.json().catch(() => []);
    const safePaidRows = Array.isArray(paidRows) ? paidRows : [];
    const paidCount = safePaidRows.length;

    let totalRevenue = 0;
    let totalTipAmount = 0;
    let tipOrderCount = 0;
    const planStats = {
      '1m': { id: '1m', name: ORDER_PLANS['1m'].name, count: 0, revenue: 0, tip: 0 },
      '6m': { id: '6m', name: ORDER_PLANS['6m'].name, count: 0, revenue: 0, tip: 0 },
      '1y': { id: '1y', name: ORDER_PLANS['1y'].name, count: 0, revenue: 0, tip: 0 },
      lifetime: { id: 'lifetime', name: ORDER_PLANS.lifetime.name, count: 0, revenue: 0, tip: 0 }
    };

    for (const r of safePaidRows) {
      const amt = Number(r?.amount || 0);
      const meta = r?.payload?._meta || null;
      const tip = Number(
        typeof r?.tip_amount === 'number' ? r.tip_amount : meta?.tipAmount || 0
      );
      const rawPlanId = r?.plan_id || meta?.planId || 'lifetime';
      const planKey = Object.prototype.hasOwnProperty.call(planStats, rawPlanId) ? rawPlanId : 'lifetime';

      totalRevenue += amt;
      totalTipAmount += tip;
      if (tip > 0) tipOrderCount += 1;

      planStats[planKey].count += 1;
      planStats[planKey].revenue += amt;
      planStats[planKey].tip += tip;
    }

    const packageRevenue = Math.max(0, totalRevenue - totalTipAmount);

    const cleanOrders = Array.isArray(orders)
      ? orders.map((row) => {
          const meta = row?.payload?._meta || null;
          const { payload: _omit, ...rest } = row;
          const planId = row?.plan_id || meta?.planId || 'lifetime';
          const planDef = ORDER_PLANS[planId];
          return {
            ...rest,
            plan_id: planId,
            plan_name: planDef?.name || meta?.planName || 'Gói Vĩnh viễn',
            tip_amount: typeof row?.tip_amount === 'number' ? row.tip_amount : meta?.tipAmount || 0,
            expires_at: row?.expires_at || meta?.expiresAt || null,
            storage_cleaned_at: row?.storage_cleaned_at || null,
            edits_remaining: typeof meta?.editsRemaining === 'number' ? meta.editsRemaining : null,
            terms_accepted_at: row?.terms_accepted_at || meta?.termsAcceptedAt || null,
            terms_version: row?.terms_version || meta?.termsVersion || null
          };
        })
      : [];

    return NextResponse.json({
      orders: cleanOrders,
      page,
      pageSize,
      totalCount,
      totalPages,
      paidCount,
      totalRevenue,
      totalTipAmount,
      packageRevenue,
      tipOrderCount,
      planStats: Object.values(planStats)
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Sai mật khẩu Admin (SEPAY_API_KEY)' }, { status: 401 });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    const { orderCode, status = 'PAID' } = await req.json();
    if (!orderCode) {
      return NextResponse.json({ error: 'Thiếu orderCode' }, { status: 400 });
    }
    const findRes = await fetch(
      `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(orderCode)}&select=*`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        cache: 'no-store'
      }
    );
    const foundRows = await findRes.json().catch(() => []);
    const existingOrder = Array.isArray(foundRows) && foundRows[0] ? foundRows[0] : null;
    const paidAtIso = status === 'PAID' ? new Date().toISOString() : null;
    const updatedPayload = status === 'PAID' && existingOrder
      ? computePayloadWithPaidExpiry(existingOrder, paidAtIso)
      : undefined;
    const expiresAtIso =
      status === 'PAID' && existingOrder
        ? existingOrder.expires_at ||
          updatedPayload?._meta?.expiresAt ||
          computeExpiresAtIso(existingOrder.duration_days ?? existingOrder.payload?._meta?.durationDays, paidAtIso)
        : null;

    const basePatch = {
      status,
      paid_at: paidAtIso
    };
    if (updatedPayload) basePatch.payload = updatedPayload;

    const patchHeaders = {
      'Content-Type': 'application/json',
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`
    };

    let res = await fetch(
      `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(orderCode)}`,
      {
        method: 'PATCH',
        headers: patchHeaders,
        body: JSON.stringify({
          ...basePatch,
          ...(expiresAtIso ? { expires_at: expiresAtIso } : {})
        })
      }
    );

    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      if (isMissingColumnSchemaError(res.status, errTxt)) {
        res = await fetch(
          `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(orderCode)}`,
          {
            method: 'PATCH',
            headers: patchHeaders,
            body: JSON.stringify(basePatch)
          }
        );
      }
    }

    if (!res.ok) {
      return NextResponse.json({ error: 'Cập nhật thất bại' }, { status: 500 });
    }
    return NextResponse.json({ success: true, orderCode, status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Chưa cấu hình SUPABASE' }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const orderCode = String(body.orderCode || searchParams.get('orderCode') || '').trim().toUpperCase();
    if (!orderCode) {
      return NextResponse.json({ error: 'Thiếu orderCode' }, { status: 400 });
    }

    const fetchRes = await fetch(
      `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(orderCode)}&select=*`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        cache: 'no-store'
      }
    );
    const rows = await fetchRes.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Không tìm thấy đơn hàng' }, { status: 404 });
    }

    const result = await purgeOrderContentAndPhotos(rows[0], {
      supabaseUrl,
      supabaseKey,
      deletedBy: 'admin'
    });

    return NextResponse.json({
      success: true,
      orderCode: result.orderCode,
      deletedFiles: result.deletedFiles,
      deletedAt: result.deletedAt
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message || 'Xóa dữ liệu đơn thất bại' }, { status: 500 });
  }
}
