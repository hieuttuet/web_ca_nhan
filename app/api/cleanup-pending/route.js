import { NextResponse } from 'next/server';
import { cleanupExpiredPaidPhotos, cleanupExpiredPendingOrders } from '../../../lib/cleanup-pending';

export const dynamic = 'force-dynamic';

function isAuthorized(req) {
  const adminKey = (process.env.ADMIN_PASSWORD || process.env.SEPAY_API_KEY || '').trim();
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const providedAdmin = (req.headers.get('x-admin-key') || '').trim();
  const authHeader = (req.headers.get('authorization') || '').trim();

  if (cronSecret && authHeader === `Bearer ${cronSecret}`) return true;
  if (!adminKey) return true;
  if (providedAdmin === adminKey) return true;
  if (authHeader === `Bearer ${adminKey}`) return true;
  return false;
}

// Xóa sự kiện phễu bán hàng cũ hơn 180 ngày (bỏ qua lỗi nếu chưa tạo bảng)
async function cleanupOldFunnelEvents(retentionDays = 180) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) return false;
  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString();
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/funnel_events?created_at=lt.${encodeURIComponent(cutoff)}`, {
      method: 'DELETE',
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, Prefer: 'return=minimal' }
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function handleCleanup(req, defaultDays = 5, defaultGraceDays = 7) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { error: 'Không có quyền thực hiện dọn đơn (sai mật khẩu Admin hoặc CRON_SECRET).' },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    let days = Number(searchParams.get('days') || defaultDays);
    let graceDays = searchParams.get('graceDays') !== null ? Number(searchParams.get('graceDays')) : defaultGraceDays;
    let includePaid = searchParams.get('includePaid') !== 'false';

    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      if (body && body.days !== undefined) days = Number(body.days);
      if (body && body.graceDays !== undefined) graceDays = Number(body.graceDays);
      if (body && body.includePaid === false) includePaid = false;
    }

    const pendingResult = await cleanupExpiredPendingOrders({ days, limit: 100 });
    const paidResult = includePaid
      ? await cleanupExpiredPaidPhotos({ graceDays, limit: 100 })
      : { cleanedOrders: 0, deletedFiles: 0, skipped: true, graceDays };
    const funnelCleaned = await cleanupOldFunnelEvents();

    return NextResponse.json({
      success: true,
      deletedOrders: pendingResult.deletedOrders || 0,
      deletedPendingFiles: pendingResult.deletedFiles || 0,
      cleanedPaidOrders: paidResult.cleanedOrders || 0,
      deletedPaidFiles: paidResult.deletedFiles || 0,
      deletedFiles: (pendingResult.deletedFiles || 0) + (paidResult.deletedFiles || 0),
      days: pendingResult.days,
      graceDays: paidResult.graceDays,
      paidCleanupSkipped: Boolean(paidResult.skipped),
      paidCleanupReason: paidResult.reason || null,
      funnelEventsCleaned: funnelCleaned
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Cleanup failed' }, { status: 500 });
  }
}

export async function GET(req) {
  return handleCleanup(req, 5, 7);
}

export async function POST(req) {
  return handleCleanup(req, 5, 7);
}
