import { NextResponse } from 'next/server';
import { cleanupExpiredPendingOrders } from '../../../lib/cleanup-pending';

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

async function handleCleanup(req, defaultDays = 5) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { error: 'Không có quyền thực hiện dọn đơn (sai mật khẩu Admin hoặc CRON_SECRET).' },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    let days = Number(searchParams.get('days') || defaultDays);
    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      if (body && body.days !== undefined) days = Number(body.days);
    }
    const result = await cleanupExpiredPendingOrders({ days, limit: 100 });
    return NextResponse.json({
      success: true,
      ...result
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Cleanup failed' }, { status: 500 });
  }
}

export async function GET(req) {
  return handleCleanup(req, 5);
}

export async function POST(req) {
  return handleCleanup(req, 5);
}
