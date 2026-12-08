import { NextResponse } from 'next/server';
import { isOrderDeleted, verifyEditToken } from '../../../lib/order-utils';
import { purgeOrderContentAndPhotos } from '../../../lib/cleanup-pending';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const orderCode = String(body.orderCode || '').trim().toUpperCase();
    const editToken = String(body.editToken || '').trim();

    if (!orderCode) {
      return NextResponse.json({ error: 'Vui lòng nhập mã đơn hàng (VD: LOVE...).' }, { status: 400 });
    }
    if (!editToken) {
      return NextResponse.json({ error: 'Vui lòng nhập mã bảo mật quản lý/xóa thiệp.' }, { status: 400 });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: 'Thiếu cấu hình kết nối máy chủ.' }, { status: 500 });
    }

    const orderRes = await fetch(
      `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(orderCode)}&select=*`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        cache: 'no-store'
      }
    );

    if (!orderRes.ok) {
      return NextResponse.json({ error: 'Không thể truy vấn dữ liệu đơn hàng.' }, { status: 500 });
    }

    const rows = await orderRes.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Không tìm thấy đơn hàng với mã này.' }, { status: 404 });
    }

    const order = rows[0];
    const expectedHash = order.payload?._meta?.editTokenHash || '';
    if (!expectedHash || !verifyEditToken(editToken, expectedHash)) {
      return NextResponse.json(
        { error: 'Mã bảo mật không chính xác. Vui lòng kiểm tra lại đúng mã đã được cấp.' },
        { status: 403 }
      );
    }

    if (isOrderDeleted(order)) {
      return NextResponse.json({
        success: true,
        alreadyDeleted: true,
        orderCode,
        deletedFiles: 0
      });
    }

    const result = await purgeOrderContentAndPhotos(order, {
      supabaseUrl,
      supabaseKey,
      deletedBy: 'owner'
    });

    return NextResponse.json({
      success: true,
      orderCode: result.orderCode,
      deletedFiles: result.deletedFiles,
      deletedAt: result.deletedAt
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Lỗi máy chủ khi xóa dữ liệu thiệp.' },
      { status: 500 }
    );
  }
}
