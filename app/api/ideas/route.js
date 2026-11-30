import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const ALLOWED_CATEGORIES = new Set([
  'Mẫu 3D mới',
  'Hiệu ứng & Âm thanh',
  'Tính năng tùy chỉnh',
  'Giao diện & Trải nghiệm'
]);

function isAuthorized(req) {
  const adminKey = (process.env.ADMIN_PASSWORD || process.env.SEPAY_API_KEY || '').trim();
  if (!adminKey) return true;
  return (req.headers.get('x-admin-key') || '').trim() === adminKey;
}

export async function GET(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ ideas: [] });
  }

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/feature_ideas?select=id,author_contact,category,idea_text,status,created_at&order=created_at.desc&limit=50`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        cache: 'no-store'
      }
    );
    if (!res.ok) return NextResponse.json({ ideas: [] });
    const rows = await res.json().catch(() => []);
    return NextResponse.json({ ideas: Array.isArray(rows) ? rows : [] });
  } catch {
    return NextResponse.json({ ideas: [] });
  }
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const authorContact = String(body.authorContact || '').trim().slice(0, 80);
    const rawCat = String(body.category || 'Mẫu 3D mới').trim();
    const category = ALLOWED_CATEGORIES.has(rawCat) ? rawCat : 'Mẫu 3D mới';
    const ideaText = String(body.ideaText || '').trim().slice(0, 1000);

    if (ideaText.length < 5) {
      return NextResponse.json(
        { error: 'Vui lòng mô tả ý tưởng mong muốn tối thiểu 5 ký tự.' },
        { status: 400 }
      );
    }

    const idea = {
      author_contact: authorContact,
      category,
      idea_text: ideaText,
      status: 'NEW',
      created_at: new Date().toISOString()
    };

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    let persisted = 'local';

    if (supabaseUrl && supabaseKey) {
      try {
        const dbRes = await fetch(`${supabaseUrl}/rest/v1/feature_ideas`, {
          method: 'POST',
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          },
          body: JSON.stringify(idea)
        });
        if (dbRes.ok) {
          persisted = 'supabase';
        }
      } catch (err) {
        console.warn('Cảnh báo lưu feature_ideas lên Supabase:', err);
      }
    }

    return NextResponse.json({
      success: true,
      persisted,
      idea,
      message: 'Cảm ơn bạn đã đóng góp ý tưởng! Đội ngũ sẽ nghiên cứu để sớm hiện thực hóa trên web.'
    });
  } catch {
    return NextResponse.json(
      { error: 'Không thể gửi ý tưởng lúc này, vui lòng thử lại sau.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Thiếu cấu hình Supabase' }, { status: 500 });
  }
  try {
    const { id, status } = await req.json();
    if (!id || !['NEW', 'PLANNED', 'DONE'].includes(status)) {
      return NextResponse.json({ error: 'Thiếu id hoặc status không hợp lệ' }, { status: 400 });
    }
    const res = await fetch(`${supabaseUrl}/rest/v1/feature_ideas?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      },
      body: JSON.stringify({ status })
    });
    if (!res.ok) {
      return NextResponse.json({ error: 'Cập nhật trạng thái ý tưởng thất bại' }, { status: 500 });
    }
    return NextResponse.json({ success: true, id, status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Thiếu cấu hình Supabase' }, { status: 500 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Thiếu id ý tưởng' }, { status: 400 });

    const res = await fetch(`${supabaseUrl}/rest/v1/feature_ideas?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      }
    });
    if (!res.ok) {
      return NextResponse.json({ error: 'Xóa ý tưởng thất bại' }, { status: 500 });
    }
    return NextResponse.json({ success: true, id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
