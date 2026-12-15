// Worker chính trên Cloudflare: dùng handler do OpenNext sinh ra, thêm 2 việc riêng cho Cloudflare.
import { default as handler } from './.open-next/worker.js';

export default {
  async fetch(request, env, ctx) {
    // Trang chủ: trên Vercel do app/route.js đọc file bằng fs; Workers không có ổ đĩa nên lấy thẳng từ static assets.
    const url = new URL(request.url);
    if (url.pathname === '/') {
      return env.ASSETS.fetch(new Request(new URL('/home.html', url), request));
    }
    return handler.fetch(request, env, ctx);
  },

  // Thay cron trong vercel.json: dọn đơn PENDING lúc 03:00 UTC.
  async scheduled(event, env, ctx) {
    const req = new Request('https://dieubatngo.ap.vn/api/cleanup-pending', {
      headers: { authorization: `Bearer ${env.CRON_SECRET || ''}` }
    });
    ctx.waitUntil(handler.fetch(req, env, ctx));
  }
};
