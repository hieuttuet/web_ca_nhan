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
      },
      // Địa chỉ chính sách cũ (trước khi tách theo danh mục Bộ Công Thương)
      { source: '/chinh-sach-thanh-toan-giao-nhan', destination: '/chinh-sach-thanh-toan', permanent: true },
      { source: '/chinh-sach-doi-tra-hoan-tien', destination: '/chinh-sach-cung-cap-dich-vu-va-hoan-tien', permanent: true },
      { source: '/huong-dan-va-giai-quyet-khieu-nai', destination: '/chinh-sach-giai-quyet-khieu-nai', permanent: true },
      { source: '/huong-dan-mua-hang', destination: '/chinh-sach-thanh-toan', permanent: true }
    ];
  }
};

export default nextConfig;
