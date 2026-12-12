/** @type {import('next').NextConfig} */
// Ảnh khách được lưu trong đơn dưới dạng `/img/<đường-dẫn>` (không lưu địa chỉ Supabase).
// Đổi nơi lưu ảnh sau này chỉ cần sửa `destination` bên dưới, không phải sửa dữ liệu đơn.
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');

const nextConfig = {
  reactStrictMode: false,
  async rewrites() {
    if (!SUPABASE_URL) return [];
    return [
      {
        source: '/img/:path*',
        destination: `${SUPABASE_URL}/storage/v1/object/public/gift-photos/:path*`
      }
    ];
  },
  async redirects() {
    return [
      {
        source: '/index.html',
        destination: '/',
        permanent: false
      }
    ];
  }
};

export default nextConfig;
