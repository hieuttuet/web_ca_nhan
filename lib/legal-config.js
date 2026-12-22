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
  supportHours: '8h00 – 17h30 (Thứ 2 – Thứ 7, giờ hành chính)',
  // Trang thông tin website trên Cổng online.gov.vn (logo Đã thông báo Bộ Công Thương)
  bctUrl: 'https://online.gov.vn/nen-tang/5f684ed2-6a20-466a-82d7-21e4de4ef1a9'
};

/**
 * Phiên bản điều khoản khách đồng ý khi thanh toán (lưu vào payload._meta.termsVersion của đơn).
 * Cập nhật giá trị này (ngày YYYY-MM-DD) mỗi khi sửa Điều khoản dịch vụ,
 * Chính sách bảo mật hoặc Chính sách cung cấp dịch vụ, chấm dứt & hoàn tiền.
 */
export const TERMS_VERSION = '2026-12-21';

// Thứ tự theo danh mục hồ sơ khai báo Bộ Công Thương
export const POLICY_LINKS = [
  {
    href: '/chinh-sach-bao-mat',
    label: 'Chính sách bảo mật thông tin cá nhân',
    shortLabel: 'Bảo mật thông tin'
  },
  {
    href: '/chinh-sach-giai-quyet-khieu-nai',
    label: 'Chính sách tiếp nhận và giải quyết khiếu nại',
    shortLabel: 'Giải quyết khiếu nại'
  },
  {
    href: '/chinh-sach-gia',
    label: 'Chính sách giá',
    shortLabel: 'Chính sách giá'
  },
  {
    href: '/chinh-sach-thanh-toan',
    label: 'Chính sách thanh toán',
    shortLabel: 'Mua hàng & Thanh toán'
  },
  {
    href: '/dieu-kien-cung-cap-dich-vu',
    label: 'Điều kiện và hạn chế cung cấp dịch vụ',
    shortLabel: 'Điều kiện dịch vụ'
  },
  {
    href: '/chinh-sach-cung-cap-dich-vu-va-hoan-tien',
    label: 'Chính sách cung cấp dịch vụ, chấm dứt và hoàn tiền',
    shortLabel: 'Cung cấp dịch vụ & Hoàn tiền'
  },
  {
    href: '/ho-tro-truc-tuyen',
    label: 'Hình thức hỗ trợ trực tuyến',
    shortLabel: 'Hỗ trợ trực tuyến'
  },
  {
    href: '/dieu-khoan-dich-vu',
    label: 'Điều khoản sử dụng dịch vụ',
    shortLabel: 'Điều khoản dịch vụ'
  }
];
