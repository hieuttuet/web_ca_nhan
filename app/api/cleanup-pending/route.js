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
      paidCleanupReason: paidResult.reason || null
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
