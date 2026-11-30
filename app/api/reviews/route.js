import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ reviews: [] });
  }

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/reviews?select=id,author_name,template_id,template_title,rating,comment,created_at&is_visible=eq.true&order=created_at.desc&limit=12`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        cache: 'no-store'
      }
    );

    if (!res.ok) {
      return NextResponse.json({ reviews: [] });
    }

    const rows = await res.json().catch(() => []);
    return NextResponse.json({ reviews: Array.isArray(rows) ? rows : [] });
  } catch {
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const authorName = String(body.authorName || '').trim().slice(0, 60);
    const templateId = String(body.templateId || '').trim().slice(0, 80);
    const templateTitle = String(body.templateTitle || '').trim().slice(0, 120);
    const rating = Math.round(Number(body.rating));
    const comment = String(body.comment || '').trim().slice(0, 500);

    if (!authorName) {
      return NextResponse.json(
        { error: 'Vui lòng nhập tên của bạn.' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Vui lòng chọn số sao đánh giá từ 1 đến 5.' },
        { status: 400 }
      );
    }

    if (comment.length < 5) {
      return NextResponse.json(
        { error: 'Vui lòng nhập cảm nhận tối thiểu 5 ký tự.' },
        { status: 400 }
      );
    }

    const review = {
      author_name: authorName,
      template_id: templateId,
      template_title: templateTitle,
      rating,
      comment,
      is_visible: true,
      created_at: new Date().toISOString()
    };

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    let persisted = 'local';

    if (supabaseUrl && supabaseKey) {
      try {
        const dbRes = await fetch(`${supabaseUrl}/rest/v1/reviews`, {
          method: 'POST',
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          },
          body: JSON.stringify(review)
        });
        if (dbRes.ok) {
          persisted = 'supabase';
        }
      } catch (err) {
        console.warn('Cảnh báo lưu review lên Supabase:', err);
      }
    }

    return NextResponse.json({
      success: true,
      persisted,
      review
    });
  } catch {
    return NextResponse.json(
      { error: 'Không thể gửi đánh giá lúc này, vui lòng thử lại sau.' },
      { status: 500 }
    );
  }
}
