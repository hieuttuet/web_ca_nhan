import { LEGAL_INFO } from '../lib/legal-config';

export const metadata = {
  // Gốc cho đường dẫn tương đối của og:image / og:url (không có thì Next lấy *.vercel.app hoặc localhost)
  metadataBase: new URL(`https://${LEGAL_INFO.domain}`),
  title: 'Món Quà 3D Cá Nhân Hóa • Gửi Trọn Yêu Thương',
  description: 'Thiết kế thiệp & không gian 3D cá nhân hóa độc bản cho Sinh Nhật, Tỏ Tình, Kỷ Niệm, Lễ Tết & Giáng Sinh.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body style={{ margin: 0, padding: 0, background: '#090406', color: '#fffbeb', fontFamily: 'system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
