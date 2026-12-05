import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  const pubHome = path.join(process.cwd(), 'public', 'home.html');
  const rootHome = path.join(process.cwd(), 'index.html');
  const filePath =
    process.env.NODE_ENV === 'production' && fs.existsSync(pubHome) ? pubHome : rootHome;
  const html = fs.readFileSync(filePath, 'utf8');
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate'
    }
  });
}
