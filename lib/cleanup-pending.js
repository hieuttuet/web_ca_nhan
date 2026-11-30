const STORAGE_BUCKET = 'gift-photos';

function extractStoragePath(url) {
  if (!url || typeof url !== 'string') return '';
  const match = url.match(/\/storage\/v1\/object\/public\/gift-photos\/(.+?)(?:\?.*)?$/);
  return match ? decodeURIComponent(match[1]) : '';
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

  // Thu thập toàn bộ đường dẫn ảnh trên Storage (từ payload + quét folder orderCode/)
  const filePaths = new Set();
  await Promise.all(
    expiredOrders.map(async (ord) => {
      const payload = ord?.payload || {};
      const p1 = extractStoragePath(payload.framePhoto);
      if (p1) filePaths.add(p1);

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

  // Xóa batch ảnh trên bucket gift-photos (mỗi lượt tối đa 50 file)
  const pathsList = Array.from(filePaths);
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
