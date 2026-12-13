import '../../../templates-catalog.js';

export const dynamic = 'force-dynamic';

// Nhận sự kiện phễu bán hàng ẩn danh từ shared/funnel-track.js (sendBeacon, text/plain JSON)
const EVENTS = new Set(['home_view', 'view', 'customize', 'checkout', 'order', 'gift_view']);
const SOURCES = new Set(['tiktok', 'facebook', 'zalo', 'search', 'direct', 'other']);
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|facebookexternalhit|preview|curl|wget|python|axios/i;

let pageToTemplate = null;

function normalizePage(page) {
  let p = String(page || '').split('?')[0].split('#')[0].trim().toLowerCase();
  p = p.replace(/^\/+/, '');
  if (!p || p.endsWith('/')) p += 'index.html';
  else if (!/\.html$/.test(p)) p += '/index.html';
  return p;
}

function resolveTemplateId(page) {
  if (!pageToTemplate) {
    pageToTemplate = new Map();
    for (const t of globalThis.TEMPLATES_CATALOG || []) {
      if (t && t.id && t.engineUrl) pageToTemplate.set(normalizePage(t.engineUrl), t.id);
    }
  }
  return pageToTemplate.get(normalizePage(page)) || '';
}

const noContent = () => new Response(null, { status: 204 });

export async function POST(req) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (!ua || BOT_UA.test(ua)) return noContent();

    const raw = (await req.text()).slice(0, 1000);
    const body = JSON.parse(raw || '{}');

    const event = String(body.event || '');
    const sid = String(body.sid || '');
    if (!EVENTS.has(event) || !/^[a-z0-9]{8,32}$/.test(sid)) return noContent();

    let templateId = '';
    if (event !== 'home_view') {
      templateId = resolveTemplateId(body.page);
      if (!templateId) return noContent();
    }

    const source = SOURCES.has(body.source) ? body.source : 'other';
    const device = body.device === 'desktop' ? 'desktop' : 'mobile';

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) return noContent();

    await fetch(`${supabaseUrl}/rest/v1/funnel_events`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ event, template_id: templateId, session_id: sid, source, device })
    }).catch(() => null);
  } catch {
    // Bỏ qua mọi lỗi: thống kê không được làm ảnh hưởng trải nghiệm người dùng
  }
  return noContent();
}
