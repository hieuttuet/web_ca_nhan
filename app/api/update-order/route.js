import { NextResponse } from 'next/server';
import {
  DEFAULT_EDITS_LIMIT,
  isOrderExpired,
  uploadPayloadImages,
  verifyEditToken
} from '../../../lib/order-utils';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Chưa cấu hình Supabase trên Vercel' }, { status: 500 });
  }

  try {
    const body = await req.json();
    const code = String(body?.orderCode || '').toUpperCase().trim();
    const editToken = String(body?.editToken || '').trim();

    if (!code || !editToken) {
      return NextResponse.json({ error: 'Thiếu mã đơn hàng hoặc mã bảo mật chỉnh sửa.' }, { status: 400 });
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
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Không tìm thấy đơn hàng.' }, { status: 404 });
    }

    const order = rows[0];
    if (order.status !== 'PAID') {
      return NextResponse.json({ error: 'Đơn hàng chưa hoàn tất thanh toán.' }, { status: 403 });
    }

    if (isOrderExpired(order)) {
      return NextResponse.json({ error: 'Món quà đã hết thời hạn lưu trữ.' }, { status: 403 });
    }

    const meta = order.payload?._meta;
    if (!meta || !meta.editTokenHash || !verifyEditToken(editToken, meta.editTokenHash)) {
      return NextResponse.json({ error: 'Link chỉnh sửa không hợp lệ hoặc không đúng mã bảo mật.' }, { status: 403 });
    }

    const currentRemaining =
      typeof meta.editsRemaining === 'number' ? meta.editsRemaining : DEFAULT_EDITS_LIMIT;
    if (currentRemaining <= 0) {
      return NextResponse.json(
        { error: `Bạn đã sử dụng hết ${DEFAULT_EDITS_LIMIT}/${DEFAULT_EDITS_LIMIT} lượt chỉnh sửa miễn phí cho đơn này.` },
        { status: 403 }
      );
    }

    const versionTag = Date.now().toString(36);
    const incomingPayload = body?.payload && typeof body.payload === 'object' ? body.payload : {};
    const uploadedPayload = await uploadPayloadImages(
      incomingPayload,
      code,
      supabaseUrl,
      supabaseKey,
      versionTag
    );

    const nextRemaining = Math.max(0, currentRemaining - 1);
    const existingCleanPayload = order.payload && typeof order.payload === 'object' ? { ...order.payload } : {};
    delete existingCleanPayload._meta;

    const mergedPayload = {
      ...existingCleanPayload,
      ...uploadedPayload,
      templateId: uploadedPayload.templateId || existingCleanPayload.templateId || order.template_type,
      _meta: {
        ...meta,
        editsRemaining: nextRemaining,
        lastEditedAt: new Date().toISOString()
      }
    };

    const nextSender =
      body?.senderName !== undefined ? String(body.senderName).slice(0, 50) : order.sender_name;
    const nextReceiver =
      body?.receiverName !== undefined ? String(body.receiverName).slice(0, 50) : order.receiver_name;
    const nextOccasion =
      body?.occasion !== undefined ? String(body.occasion).slice(0, 100) : order.occasion;
    const nextMessage =
      body?.message !== undefined ? String(body.message).slice(0, 2000) : order.message;

    const patchRes = await fetch(
      `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(code)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        body: JSON.stringify({
          sender_name: nextSender,
          receiver_name: nextReceiver,
          occasion: nextOccasion,
          message: nextMessage,
          payload: mergedPayload
        })
      }
    );

    if (!patchRes.ok) {
      const errText = await patchRes.text();
      return NextResponse.json({ error: 'Không lưu được chỉnh sửa: ' + errText }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      orderCode: code,
      editsRemaining: nextRemaining,
      maxEdits: DEFAULT_EDITS_LIMIT
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
