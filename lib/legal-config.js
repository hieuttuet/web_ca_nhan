export const LEGAL_INFO = {
  brandName: 'MÓN QUÀ 3D',
  domain: 'dieubatngo.ap.vn',
  hkdName: 'HỘ KINH DOANH MON QUA 3D',
  hkdShortName: 'Hộ kinh doanh MON QUA 3D',
  taxId: '026099003928',
  licenseNumber: '026099003928',
  licenseIssuer: 'Phòng Kinh tế – UBND xã Sơn Đông, tỉnh Phú Thọ',
  licenseDate: '10/12/2026',
  address: 'thôn Lam Hùng, xã Sơn Đông, tỉnh Phú Thọ',
  representative: 'Trần Trung Hiếu',
  hotline: '0349561936',
  email: 'hotro.dieubatngo@gmail.com',
  supportHours: '8h00 – 17h30 (Thứ 2 – Thứ 7, giờ hành chính)'
};

/**
 * Phiên bản điều khoản khách đồng ý khi thanh toán (lưu vào payload._meta.termsVersion của đơn).
 * Cập nhật giá trị này (ngày YYYY-MM-DD) mỗi khi sửa Điều khoản dịch vụ,
 * Chính sách bảo mật hoặc Chính sách đổi trả & hoàn tiền.
 */
export const TERMS_VERSION = '2026-12-14';

export const POLICY_LINKS = [
  {
    href: '/dieu-khoan-dich-vu',
    label: 'Điều khoản sử dụng dịch vụ',
    shortLabel: 'Điều khoản dịch vụ'
  },
  {
    href: '/chinh-sach-thanh-toan-giao-nhan',
    label: 'Chính sách giá, thanh toán và giao nhận',
    shortLabel: 'Giá, Thanh toán & Giao nhận'
  },
  {
    href: '/chinh-sach-doi-tra-hoan-tien',
    label: 'Chính sách đổi trả và hoàn tiền',
    shortLabel: 'Đổi trả & Hoàn tiền'
  },
  {
    href: '/chinh-sach-bao-mat',
    label: 'Chính sách bảo mật thông tin cá nhân',
    shortLabel: 'Bảo mật thông tin'
  },
  {
    href: '/huong-dan-va-giai-quyet-khieu-nai',
    label: 'Hướng dẫn mua hàng & Giải quyết khiếu nại',
    shortLabel: 'Hướng dẫn & Khiếu nại'
  }
];
