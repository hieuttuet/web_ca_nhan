import { NextResponse } from 'next/server';
import {
  DEFAULT_EDITS_LIMIT,
  isOrderDeleted,
  isOrderExpired,
  stripPrivateOrderMeta,
  verifyEditToken
} from '../../../lib/order-utils';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Chưa cấu hình Supabase trên Vercel' }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const code = String(searchParams.get('code') || '').toUpperCase().trim();
    const editToken = String(searchParams.get('edit_token') || '').trim();
    if (!code) {
      return NextResponse.json({ error: 'Thiếu mã đơn hàng (code)' }, { status: 400 });
    }

    const findRes = await fetch(
      `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(code)}&select=*`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        cache: 'no-store'
      }
    );

    const rows = await findRes.json();
    if (!Array.isArray(rows)) {
      return NextResponse.json({ error: 'Không đọc được đơn hàng' }, { status: 500 });
    }
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Không tìm thấy đơn hàng' }, { status: 404 });
    }

    const order = rows[0];
    if (isOrderDeleted(order)) {
      return NextResponse.json({
        status: 'DELETED',
        deleted: true,
        order: {
          order_code: order.order_code,
          status: 'DELETED',
          deleted_at: order.payload?._meta?.deletedAt || null
        }
      });
    }

    if (order.status === 'PAID' && isOrderExpired(order)) {
      return NextResponse.json({
        status: 'EXPIRED',
        expired: true,
        order: {
          order_code: order.order_code,
          status: 'EXPIRED'
        }
      });
    }

    const meta = order.payload?._meta || null;
    const isValidEditor =
      order.status === 'PAID' &&
      Boolean(editToken) &&
      Boolean(meta?.editTokenHash) &&
      verifyEditToken(editToken, meta.editTokenHash);

    const responseBody = {
      status: order.status,
      order:
        order.status === 'PAID'
          ? stripPrivateOrderMeta(order)
          : {
              order_code: order.order_code,
              amount: order.amount,
              status: order.status
            }
    };

    if (editToken) {
      responseBody.canEdit = isValidEditor;
      if (isValidEditor) {
        responseBody.editsRemaining =
          typeof meta.editsRemaining === 'number' ? meta.editsRemaining : DEFAULT_EDITS_LIMIT;
        responseBody.maxEdits = DEFAULT_EDITS_LIMIT;
      }
    }

    return NextResponse.json(responseBody);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
