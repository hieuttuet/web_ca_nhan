import crypto from 'crypto';

export const ORDER_PLANS = {
  '1m': {
    id: '1m',
    name: 'Gói 1 tháng',
    addon: 0,
    durationDays: 30,
    desc: 'Hiệu lực 30 ngày'
  },
  '6m': {
    id: '6m',
    name: 'Gói 6 tháng',
    addon: 20000,
    durationDays: 180,
    desc: 'Hiệu lực 180 ngày'
  },
  '1y': {
    id: '1y',
    name: 'Gói 1 năm',
    addon: 30000,
    durationDays: 365,
    desc: 'Hiệu lực 365 ngày'
  },
  lifetime: {
    id: 'lifetime',
    name: 'Gói Vĩnh viễn',
    addon: 50000,
    durationDays: null,
    desc: 'Lưu giữ lâu dài, không giới hạn ngày'
  }
};

export const DEFAULT_EDITS_LIMIT = 3;

export function resolvePlan(planId) {
  if (planId && Object.prototype.hasOwnProperty.call(ORDER_PLANS, planId)) {
    return ORDER_PLANS[planId];
  }
  return ORDER_PLANS['1m'];
}

/**
 * Chuẩn hóa tiền tip: số nguyên chẵn (không lẻ 1đ), từ 0đ đến 5.000.000đ.
 * Làm tròn về bội số 1.000đ để tránh số lẻ gây lỗi chuyển khoản.
 */
export function normalizeTipAmount(rawTip) {
  const num = Number(rawTip);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const capped = Math.min(5000000, Math.max(0, Math.round(num)));
  if (capped < 1000) return 0;
  return Math.round(capped / 1000) * 1000;
}

const PIN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateEditToken() {
  let pin = '';
  for (let i = 0; i < 8; i += 1) {
    pin += PIN_ALPHABET[crypto.randomInt(0, PIN_ALPHABET.length)];
  }
  return pin;
}

export function hashEditToken(token) {
  if (!token || typeof token !== 'string') return '';
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

export function verifyEditToken(token, expectedHash) {
  if (!token || !expectedHash || typeof token !== 'string' || typeof expectedHash !== 'string') {
    return false;
  }
  const trimmed = token.trim();
  const candidates = [trimmed];
  if (trimmed.length <= 12 && trimmed.toUpperCase() !== trimmed) {
    candidates.push(trimmed.toUpperCase());
  }
  for (const candidate of candidates) {
    const actualHash = hashEditToken(candidate);
    if (actualHash.length !== expectedHash.length) continue;
    try {
      if (crypto.timingSafeEqual(Buffer.from(actualHash, 'utf8'), Buffer.from(expectedHash, 'utf8'))) {
        return true;
      }
    } catch (_) {}
  }
  return false;
}

export function isOrderDeleted(order) {
  return Boolean(order?.payload?._meta?.deletedAt);
}

export function isMissingColumnSchemaError(status, bodyText = '') {
  if (status !== 400 && status !== 404) return false;
  return /PGRST204|Could not find .* column|column .* does not exist/i.test(String(bodyText || ''));
}

export function computeExpiresAtIso(durationDays, paidAtIso) {
  if (!durationDays || Number(durationDays) <= 0) return null;
  const baseMs = paidAtIso ? Date.parse(paidAtIso) : Date.now();
  const startMs = Number.isFinite(baseMs) ? baseMs : Date.now();
  return new Date(startMs + Number(durationDays) * 86400 * 1000).toISOString();
}

export function isOrderExpired(order) {
  if (!order) return false;
  const expiresAt = order.expires_at || order.payload?._meta?.expiresAt || null;
  if (!expiresAt) return false;
  const expMs = Date.parse(expiresAt);
  if (!Number.isFinite(expMs)) return false;
  return Date.now() > expMs;
}

export function computePayloadWithPaidExpiry(order, paidAtIso) {
  const rawPayload = order?.payload && typeof order.payload === 'object' ? { ...order.payload } : {};
  const meta = rawPayload._meta && typeof rawPayload._meta === 'object' ? { ...rawPayload._meta } : null;
  if (!meta) return rawPayload;

  const days = meta.durationDays ?? order?.duration_days;
  if (days && Number(days) > 0 && !meta.expiresAt) {
    meta.expiresAt = computeExpiresAtIso(days, paidAtIso);
  }
  rawPayload._meta = meta;
  return rawPayload;
}

/**
 * Loại bỏ hoàn toàn `_meta` khỏi `order.payload` trước khi trả về cho người nhận
 * (không lộ gói, ngày hết hạn hay mã hash chỉnh sửa).
 */
export function stripPrivateOrderMeta(order) {
  if (!order || typeof order !== 'object') return order;
  const cleanOrder = { ...order };
  if (cleanOrder.payload && typeof cleanOrder.payload === 'object') {
    const cleanPayload = { ...cleanOrder.payload };
    delete cleanPayload._meta;
    cleanOrder.payload = cleanPayload;
  }
  return cleanOrder;
}

// Tiền tố đường dẫn ảnh lưu trong đơn: `/img/<orderCode>/<file>`.
// next.config.mjs chuyển tiếp `/img/*` tới nơi lưu ảnh thật (hiện là Supabase Storage).
export const IMAGE_PATH_PREFIX = '/img/';

export function buildImagePath(storagePath, cacheBust = '') {
  const suffix = cacheBust ? `?v=${encodeURIComponent(cacheBust)}` : '';
  return `${IMAGE_PATH_PREFIX}${storagePath}${suffix}`;
}

export async function uploadDataUrlToStorage(dataUrl, filePath, supabaseUrl, supabaseKey, cacheBust = '') {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }
  try {
    const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
    if (!matches) return dataUrl;
    const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
    const buffer = Buffer.from(matches[2], 'base64');
    const fullPath = `${filePath}.${ext}`;

    const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/gift-photos/${fullPath}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': `image/${matches[1]}`,
        'x-upsert': 'true'
      },
      body: buffer
    });

    if (uploadRes.ok) {
      return buildImagePath(fullPath, cacheBust);
    }
  } catch (err) {
    console.error('Supabase Storage upload error:', err);
  }
  return dataUrl;
}

export async function uploadPayloadImages(rawPayload, orderCode, supabaseUrl, supabaseKey, versionTag = '') {
  const finalPayload = rawPayload && typeof rawPayload === 'object' ? { ...rawPayload } : {};
  delete finalPayload._meta;

  const singleImageKeys = ['framePhoto', 'photoDataUrl', 'moonPhoto'];
  for (const key of singleImageKeys) {
    if (finalPayload[key] && typeof finalPayload[key] === 'string' && finalPayload[key].startsWith('data:image/')) {
      finalPayload[key] = await uploadDataUrlToStorage(
        finalPayload[key],
        `${orderCode}/${key}`,
        supabaseUrl,
        supabaseKey,
        versionTag
      );
    }
  }

  if (Array.isArray(finalPayload.photos)) {
    finalPayload.photos = await Promise.all(
      finalPayload.photos.map(async (photo, idx) => {
        if (typeof photo === 'string') {
          if (!photo.startsWith('data:image/')) return photo;
          const url = await uploadDataUrlToStorage(
            photo,
            `${orderCode}/photo_${idx + 1}`,
            supabaseUrl,
            supabaseKey,
            versionTag
          );
          return { url };
        }
        if (photo && typeof photo === 'object' && typeof photo.url === 'string' && photo.url.startsWith('data:image/')) {
          const url = await uploadDataUrlToStorage(
            photo.url,
            `${orderCode}/photo_${idx + 1}`,
            supabaseUrl,
            supabaseKey,
            versionTag
          );
          return { ...photo, url };
        }
        return photo;
      })
    );
  }

  return finalPayload;
}
