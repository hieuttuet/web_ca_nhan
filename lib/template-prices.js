// Giá mẫu chỉnh từ trang admin (bảng template_prices).
// Mẫu không có dòng trong bảng (hoặc chưa tạo bảng) thì dùng giá trong templates-catalog.js.

// Trả về { [templateId]: { price, oldPrice } }; truyền templateId để chỉ đọc 1 mẫu.
export async function fetchTemplatePriceOverrides(templateId = '') {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) return {};
  const filter = templateId ? `&template_id=eq.${encodeURIComponent(templateId)}` : '';
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/template_prices?select=template_id,price,old_price${filter}`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
      cache: 'no-store'
    });
    if (!res.ok) return {};
    const rows = await res.json().catch(() => []);
    const map = {};
    for (const row of Array.isArray(rows) ? rows : []) {
      const price = Number(row.price) || 0;
      if (price <= 0) continue;
      map[row.template_id] = { price, oldPrice: Number(row.old_price) > 0 ? Number(row.old_price) : null };
    }
    return map;
  } catch (_) {
    return {};
  }
}
