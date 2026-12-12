import { isMissingColumnSchemaError, IMAGE_PATH_PREFIX } from './order-utils';

const STORAGE_BUCKET = 'gift-photos';

function extractStoragePath(url) {
  if (!url || typeof url !== 'string') return '';
  // Dạng mới: `/img/<path>`; dạng cũ: `https://...supabase.co/storage/v1/object/public/gift-photos/<path>`
  if (url.startsWith(IMAGE_PATH_PREFIX)) {
    const path = url.slice(IMAGE_PATH_PREFIX.length).split('?')[0];
    return path ? decodeURIComponent(path) : '';
  }
  const match = url.match(/\/storage\/v1\/object\/public\/gift-photos\/(.+?)(?:\?.*)?$/);
  return match ? decodeURIComponent(match[1]) : '';
}

export async function collectOrderStoragePaths(ordersList, supabaseUrl, supabaseKey) {
  const filePaths = new Set();
  await Promise.all(
    ordersList.map(async (ord) => {
      const payload = ord?.payload || {};
      ['framePhoto', 'photoDataUrl', 'moonPhoto'].forEach((k) => {
        const p = extractStoragePath(payload[k]);
        if (p) filePaths.add(p);
      });

      if (Array.isArray(payload.photos)) {
        payload.photos.forEach((ph) => {
          const rawUrl = typeof ph === 'string' ? ph : ph?.url;
          const path = extractStoragePath(rawUrl);
          if (path) filePaths.add(path);
        });
      }

      if (ord.order_code) {
        try {
          const listFilesRes = await fetch(`${supabaseUrl}/storage/v1/object/list/${STORAGE_BUCKET}`, {
            method: 'POST',
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ prefix: `${ord.order_code}/`, limit: 50, offset: 0 })
          });
          if (listFilesRes.ok) {
            const entries = await listFilesRes.json().catch(() => []);
            if (Array.isArray(entries)) {
              entries.forEach((entry) => {
                if (entry && entry.id && entry.name) {
                  filePaths.add(`${ord.order_code}/${entry.name}`);
                }
              });
            }
          }
        } catch (_) {}
      }
    })
  );
  return Array.from(filePaths);
}

export async function deleteStoragePaths(pathsList, supabaseUrl, supabaseKey) {
  let deletedFiles = 0;
  for (let i = 0; i < pathsList.length; i += 50) {
    const chunk = pathsList.slice(i, i + 50);
    try {
      const delStorageRes = await fetch(`${supabaseUrl}/storage/v1/object/${STORAGE_BUCKET}`, {
        method: 'DELETE',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prefixes: chunk })
      });
      if (delStorageRes.ok) {
        deletedFiles += chunk.length;
      }
    } catch (_) {}
  }
  return deletedFiles;
}

/**
 * Xóa vĩnh viễn ảnh trên Storage và thông tin cá nhân của một đơn hàng
 * nhưng vẫn giữ lại trạng thái & doanh thu (status, amount, paid_at) để thống kê.
 */
export async function purgeOrderContentAndPhotos(
  order,
  {
    supabaseUrl = process.env.SUPABASE_URL,
    supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY,
    deletedBy = 'owner'
  } = {}
) {
  if (!order || !order.order_code) {
    throw new Error('Thiếu thông tin đơn hàng cần xóa');
  }
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');
  }

  const paths = await collectOrderStoragePaths([order], supabaseUrl, supabaseKey);
  const deletedFiles = paths.length > 0 ? await deleteStoragePaths(paths, supabaseUrl, supabaseKey) : 0;

  const nowIso = new Date().toISOString();
  const prevMeta = order.payload && typeof order.payload._meta === 'object' ? { ...order.payload._meta } : {};
  const cleanedPayload = {
    _meta: {
      ...prevMeta,
      deletedAt: nowIso,
      deletedBy
    }
  };

  const basePatch = {
    sender_name: '[Đã xóa]',
    receiver_name: '[Đã xóa]',
    occasion: 'Đã xóa dữ liệu',
    message: '',
    payload: cleanedPayload
  };

  const patchHeaders = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    'Content-Type': 'application/json',
    Prefer: 'return=minimal'
  };

  let patchRes = await fetch(
    `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(order.order_code)}`,
    {
      method: 'PATCH',
      headers: patchHeaders,
      body: JSON.stringify({
        ...basePatch,
        storage_cleaned_at: nowIso
      })
    }
  );

  if (!patchRes.ok) {
    const errTxt = await patchRes.text().catch(() => '');
    if (isMissingColumnSchemaError(patchRes.status, errTxt)) {
      patchRes = await fetch(
        `${supabaseUrl}/rest/v1/orders?order_code=eq.${encodeURIComponent(order.order_code)}`,
        {
          method: 'PATCH',
          headers: patchHeaders,
          body: JSON.stringify(basePatch)
        }
      );
    }
  }

  if (!patchRes.ok) {
    throw new Error('Không thể cập nhật trạng thái xóa trong database');
  }

  return {
    orderCode: order.order_code,
    deletedFiles,
    deletedAt: nowIso
  };
}

/**
 * Xóa các đơn PENDING quá `days` ngày (mặc định 5 ngày) cùng toàn bộ ảnh trong bucket gift-photos.
 */
export async function cleanupExpiredPendingOrders({
  supabaseUrl = process.env.SUPABASE_URL,
  supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY,
  days = 5,
  limit = 50
} = {}) {
  const cleanDays = Math.min(90, Math.max(1, Number(days) || 5));
  const cleanLimit = Math.min(100, Math.max(1, Number(limit) || 50));

  if (!supabaseUrl || !supabaseKey) {
    return { skipped: true, reason: 'missing_supabase_env', deletedOrders: 0, deletedFiles: 0, days: cleanDays };
  }

  const cutoffIso = new Date(Date.now() - cleanDays * 24 * 60 * 60 * 1000).toISOString();
  const listOrdersUrl = `${supabaseUrl}/rest/v1/orders?select=order_code,payload,created_at&status=eq.PENDING&created_at=lt.${encodeURIComponent(cutoffIso)}&order=created_at.asc&limit=${cleanLimit}`;

  const ordersRes = await fetch(listOrdersUrl, {
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`
    },
    cache: 'no-store'
  });

  if (!ordersRes.ok) {
    const errText = await ordersRes.text().catch(() => '');
    throw new Error(`Không truy vấn được đơn PENDING quá hạn: ${errText}`);
  }

  const expiredOrders = await ordersRes.json().catch(() => []);
  if (!Array.isArray(expiredOrders) || expiredOrders.length === 0) {
    return { deletedOrders: 0, deletedFiles: 0, cutoffIso, days: cleanDays };
  }

  const pathsList = await collectOrderStoragePaths(expiredOrders, supabaseUrl, supabaseKey);
  const deletedFiles = await deleteStoragePaths(pathsList, supabaseUrl, supabaseKey);

  // Chỉ xóa những đơn vẫn đang ở trạng thái PENDING (an toàn nếu có đơn vừa chuyển PAID)
  const orderCodes = expiredOrders.map((o) => o.order_code).filter(Boolean);
  let deletedOrders = 0;
  if (orderCodes.length > 0) {
    const inClause = orderCodes.map((c) => encodeURIComponent(c)).join(',');
    const delOrdersRes = await fetch(
      `${supabaseUrl}/rest/v1/orders?status=eq.PENDING&order_code=in.(${inClause})`,
      {
        method: 'DELETE',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: 'return=representation'
        }
      }
    );
    if (delOrdersRes.ok) {
      const deletedRows = await delOrdersRes.json().catch(() => []);
      deletedOrders = Array.isArray(deletedRows) ? deletedRows.length : orderCodes.length;
    }
  }

  return {
    deletedOrders,
    deletedFiles,
    cutoffIso,
    days: cleanDays
  };
}

/**
 * Tự động xóa ảnh trên Storage cho các đơn PAID đã quá `expires_at + graceDays` ngày.
 * KHÔNG xóa dòng đơn hàng trong DB để bảo toàn thống kê doanh thu & tiền Tip.
 */
export async function cleanupExpiredPaidPhotos({
  supabaseUrl = process.env.SUPABASE_URL,
  supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY,
  graceDays = 7,
  limit = 100
} = {}) {
  const cleanGrace = Math.min(90, Math.max(0, Number(graceDays ?? 7)));
  const cleanLimit = Math.min(100, Math.max(1, Number(limit) || 100));

  if (!supabaseUrl || !supabaseKey) {
    return { skipped: true, reason: 'missing_supabase_env', cleanedOrders: 0, deletedFiles: 0, graceDays: cleanGrace };
  }

  const cutoffIso = new Date(Date.now() - cleanGrace * 24 * 60 * 60 * 1000).toISOString();
  const listUrl =
    `${supabaseUrl}/rest/v1/orders?select=order_code,payload,expires_at` +
    `&status=eq.PAID&storage_cleaned_at=is.null&expires_at=lt.${encodeURIComponent(cutoffIso)}` +
    `&order=expires_at.asc&limit=${cleanLimit}`;

  const res = await fetch(listUrl, {
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`
    },
    cache: 'no-store'
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (isMissingColumnSchemaError(res.status, errText)) {
      return {
        skipped: true,
        reason: 'missing_expiry_columns',
        cleanedOrders: 0,
        deletedFiles: 0,
        graceDays: cleanGrace
      };
    }
    throw new Error(`Không truy vấn được đơn PAID hết hạn dọn ảnh: ${errText}`);
  }

  const expiredPaidOrders = await res.json().catch(() => []);
  if (!Array.isArray(expiredPaidOrders) || expiredPaidOrders.length === 0) {
    return { cleanedOrders: 0, deletedFiles: 0, cutoffIso, graceDays: cleanGrace };
  }

  const pathsList = await collectOrderStoragePaths(expiredPaidOrders, supabaseUrl, supabaseKey);
  const deletedFiles = await deleteStoragePaths(pathsList, supabaseUrl, supabaseKey);

  const orderCodes = expiredPaidOrders.map((o) => o.order_code).filter(Boolean);
  let cleanedOrders = 0;
  if (orderCodes.length > 0) {
    const inClause = orderCodes.map((c) => encodeURIComponent(c)).join(',');
    const patchRes = await fetch(
      `${supabaseUrl}/rest/v1/orders?status=eq.PAID&order_code=in.(${inClause})`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: 'return=representation'
        },
        body: JSON.stringify({
          storage_cleaned_at: new Date().toISOString()
        })
      }
    );
    if (patchRes.ok) {
      const patchedRows = await patchRes.json().catch(() => []);
      cleanedOrders = Array.isArray(patchedRows) ? patchedRows.length : orderCodes.length;
    }
  }

  return {
    cleanedOrders,
    deletedFiles,
    cutoffIso,
    graceDays: cleanGrace
  };
}
