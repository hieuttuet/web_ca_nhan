import { NextResponse } from 'next/server';
import '../../../templates-catalog.js';
import { cleanupExpiredPendingOrders } from '../../../lib/cleanup-pending';
import { TERMS_VERSION } from '../../../lib/legal-config';
import {
  DEFAULT_EDITS_LIMIT,
  generateEditToken,
  hashEditToken,
  isMissingColumnSchemaError,
  normalizeTipAmount,
  resolvePlan,
  uploadPayloadImages
} from '../../../lib/order-utils';
import { fetchTemplatePriceOverrides } from '../../../lib/template-prices';

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      templateId = 'galaxy_love_3d',
      templateType = 'galaxy',
      senderName = 'Anh',
      receiverName = 'Em',
      occasion = 'Kỷ Niệm Đặc Biệt',
      message = '',
      planId = '1m',
      tipAmount = 0,
      termsAccepted = false,
      payload = {}
    } = body || {};

    if (termsAccepted !== true) {
      return NextResponse.json(
        {
          error:
            'Vui lòng tick đồng ý Điều khoản dịch vụ, Chính sách bảo mật và Chính sách hoàn tiền trước khi thanh toán (nếu không thấy ô đồng ý, hãy tải lại trang).'
        },
        { status: 400 }
      );
    }

    const bankId = process.env.BANK_ID || 'MB';
    const accountNo = process.env.ACCOUNT_NO || '';
    const accountName = process.env.ACCOUNT_NAME || 'CHU SHOP';

    const catalog = globalThis.TEMPLATES_CATALOG || [];
    const matchedTemplate = catalog.find((t) => t.id === templateId);
    // Giá chỉnh trong admin (bảng template_prices) được ưu tiên hơn giá trong catalog
    const priceOverride = matchedTemplate ? (await fetchTemplatePriceOverrides(templateId))[templateId] : null;
    const rawBasePrice = priceOverride
      ? priceOverride.price
      : matchedTemplate
        ? Number(matchedTemplate.price)
        : parseInt(process.env.PRICE_VND || '29000', 10);
    // Đảm bảo giá gốc luôn chẵn nghìn (không lẻ 1đ)
    const baseAmount = Math.max(1000, Math.round(rawBasePrice / 1000) * 1000);

    const selectedPlan = resolvePlan(planId);
    const cleanTip = normalizeTipAmount(tipAmount);
    const amount = baseAmount + selectedPlan.addon + cleanTip;

    if (!accountNo) {
      return NextResponse.json(
        { error: 'Chưa cấu hình biến môi trường ACCOUNT_NO trên Vercel Settings.' },
        { status: 500 }
      );
    }

    const timePart = Date.now().toString(36).toUpperCase();
    const randPart = Math.random().toString(36).substring(2, 5).toUpperCase();
    const orderCode = `LOVE${timePart}${randPart}`;

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: 'Chưa cấu hình SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trên Vercel.' },
        { status: 500 }
      );
    }

    const editToken = generateEditToken();
    const uploadedPayload = await uploadPayloadImages(payload, orderCode, supabaseUrl, supabaseKey);
    // Bằng chứng khách đã đồng ý điều khoản trước khi thanh toán (giờ server)
    const termsAcceptedAt = new Date().toISOString();

    const finalPayload = {
      ...uploadedPayload,
      templateId,
      _meta: {
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        durationDays: selectedPlan.durationDays,
        baseAmount,
        addonAmount: selectedPlan.addon,
        tipAmount: cleanTip,
        expiresAt: null,
        editTokenHash: hashEditToken(editToken),
        editsRemaining: DEFAULT_EDITS_LIMIT,
        // Bản dự phòng của cột terms_accepted_at / terms_version
        termsAcceptedAt,
        termsVersion: TERMS_VERSION
      }
    };

    const baseOrderRow = {
      order_code: orderCode,
      template_type: templateId || templateType,
      sender_name: String(senderName).slice(0, 50),
      receiver_name: String(receiverName).slice(0, 50),
      occasion: String(occasion).slice(0, 100),
      message: String(message).slice(0, 2000),
      payload: finalPayload,
      amount,
      status: 'PENDING'
    };

    const insertHeaders = {
      'Content-Type': 'application/json',
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      Prefer: 'return=representation'
    };

    const planOrderRow = {
      ...baseOrderRow,
      plan_id: selectedPlan.id,
      duration_days: selectedPlan.durationDays,
      base_amount: baseAmount,
      tip_amount: cleanTip
    };

    // Thử ghi đầy đủ cột trước; DB chưa chạy migration mới thì lùi dần về bộ cột cũ hơn
    const insertCandidates = [
      { ...planOrderRow, terms_accepted_at: termsAcceptedAt, terms_version: TERMS_VERSION },
      planOrderRow,
      baseOrderRow
    ];

    for (let i = 0; i < insertCandidates.length; i += 1) {
      const response = await fetch(`${supabaseUrl}/rest/v1/orders`, {
        method: 'POST',
        headers: insertHeaders,
        body: JSON.stringify(insertCandidates[i])
      });
      if (response.ok) break;

      const errText = await response.text();
      const canFallback = i < insertCandidates.length - 1 && isMissingColumnSchemaError(response.status, errText);
      if (!canFallback) {
        return NextResponse.json({ error: 'Lỗi lưu đơn hàng Supabase: ' + errText }, { status: 500 });
      }
    }

    // Dọn tự động tối đa 5 đơn PENDING quá 5 ngày (giới hạn 800ms để không làm chậm trả QR)
    await Promise.race([
      cleanupExpiredPendingOrders({ days: 5, limit: 5, supabaseUrl, supabaseKey }).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 800))
    ]);

    const encodedAccName = encodeURIComponent(accountName);
    const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${orderCode}&accountName=${encodedAccName}`;
    const enginePath = matchedTemplate?.engineUrl
      ? '/' + String(matchedTemplate.engineUrl).replace(/^\/+/, '')
      : '';

    return NextResponse.json({
      orderCode,
      templateId,
      enginePath,
      planId: selectedPlan.id,
      baseAmount,
      addonAmount: selectedPlan.addon,
      tipAmount: cleanTip,
      amount,
      editToken,
      editsRemaining: DEFAULT_EDITS_LIMIT,
      bankId,
      accountNo,
      accountName,
      qrUrl,
      qrImageUrl: qrUrl
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
