import { NextResponse } from 'next/server';

/** Validate admin secret passed via x-admin-key header. */
export function isAdminAuthorized(req) {
  const adminKey = (process.env.ADMIN_PASSWORD || process.env.SEPAY_API_KEY || '').trim();
  if (!adminKey) return true;
  return (req.headers.get('x-admin-key') || '').trim() === adminKey;
}

export function unauthorizedResponse() {
  return NextResponse.json(
    { error: 'Vui lòng nhập đúng mật khẩu Admin (SEPAY_API_KEY) ở khung phía trên để xem dữ liệu.' },
    { status: 401 }
  );
}

export function getSupabaseConfig() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) return null;
  return { supabaseUrl, supabaseKey };
}
