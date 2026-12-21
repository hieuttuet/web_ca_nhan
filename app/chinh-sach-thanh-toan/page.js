import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách thanh toán | Món Quà 3D',
  description:
    'Quy trình mua hàng và hình thức thanh toán trực tuyến qua VietQR cho sản phẩm số quà tặng 3D cá nhân hóa.'
};

export default function PaymentDeliveryPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách thanh toán"
      subtitle={`Áp dụng cho dịch vụ tạo thiệp điện tử và quà tặng 3D cá nhân hóa tại ${LEGAL_INFO.domain}`}
      activePath="/chinh-sach-thanh-toan"
    >
      <LegalSection heading="1. Quy trình mua hàng và thanh toán">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Bước 1 – Chọn mẫu quà tặng:</b> Truy cập trang chủ <b>{LEGAL_INFO.domain}</b>, duyệt danh sách các mẫu
            quà tặng 3D theo chủ đề (Tỏ tình, Sinh nhật, Kỷ niệm, Lễ Tết...) và nhấn chọn mẫu ưng ý.
          </li>
          <li>
            <b>Bước 2 – Cá nhân hóa nội dung:</b> Nhập tên người nhận, lời chúc, tải lên hình ảnh kỷ niệm, chọn nhạc nền
            và xem trước giao diện hiển thị.
          </li>
          <li>
            <b>Bước 3 – Thanh toán VietQR:</b> Hệ thống hiển thị mã QR thanh toán kèm mã đơn hàng riêng (
            <code>LOVE...</code>). Khách hàng dùng ứng dụng ngân hàng quét mã và giữ nguyên nội dung chuyển khoản mặc
            định.
          </li>
          <li>
            <b>Bước 4 – Nhận Link &amp; Mã QR:</b> Sau khi chuyển khoản thành công khoảng 3 giây, màn hình tự động mở
            khóa và cung cấp đường dẫn (URL), mã QR kèm <b>Mã bảo mật quản lý/xóa thiệp</b> để khách hàng lưu giữ hoặc
            sao chép gửi tặng người thân, bạn bè.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Hình thức thanh toán">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Website Món Quà 3D (<b>{LEGAL_INFO.domain}</b>) áp dụng phương thức thanh toán trực tuyến qua chuyển khoản
            ngân hàng <b>VietQR</b> theo mã QR và nội dung chuyển khoản (mã đơn hàng bắt đầu bằng <code>LOVE...</code>)
            được hệ thống khởi tạo tự động cho từng đơn hàng.
          </li>
          <li>
            Toàn bộ giao dịch thanh toán được xử lý bảo mật thông qua hệ thống ngân hàng tại Việt Nam. Website không thu
            thập hay lưu trữ thông tin thẻ ngân hàng, mật khẩu đăng nhập ngân hàng của khách hàng.
          </li>
          <li>
            <b>Hoàn tiền:</b> Khi đơn hàng đủ điều kiện hoàn tiền hoặc dịch vụ bị chấm dứt do lỗi từ phía chúng tôi, tiền
            được chuyển khoản về đúng tài khoản đã thanh toán trong 01 – 03 ngày làm việc (chi tiết tại Chính sách cung cấp dịch vụ,
            chấm dứt và hoàn tiền).
          </li>
          <li>Website không áp dụng chương trình tích điểm hay ví điện tử nội bộ.</li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
