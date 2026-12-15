import { NextResponse } from 'next/server';
import { fetchTemplatePriceOverrides } from '../../../lib/template-prices';

export const dynamic = 'force-dynamic';

// Giá đã chỉnh trong admin, để trang chủ và template hiển thị đúng giá (server vẫn tự tính tiền khi tạo đơn).
export async function GET() {
  try {
    const prices = await fetchTemplatePriceOverrides();
    return NextResponse.json(
      { prices },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message, prices: {} }, { status: 500 });
  }
}
