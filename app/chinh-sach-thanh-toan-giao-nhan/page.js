import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách giá, thanh toán và giao nhận | Món Quà 3D',
  description:
    'Quy định về giá, hình thức thanh toán trực tuyến qua VietQR và phương thức bàn giao sản phẩm số quà tặng 3D cá nhân hóa.'
};

export default function PaymentDeliveryPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách giá, thanh toán và giao nhận"
      subtitle={`Áp dụng cho dịch vụ tạo thiệp điện tử và quà tặng 3D cá nhân hóa tại ${LEGAL_INFO.domain}`}
      activePath="/chinh-sach-thanh-toan-giao-nhan"
    >
      <LegalSection heading="1. Chính sách giá">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Giá từng mẫu quà tặng được niêm yết bằng Việt Nam Đồng (VNĐ) và là <b>giá cuối cùng khách hàng phải trả</b>,
            đã bao gồm các loại thuế theo quy định (nếu có).
          </li>
          <li>
            Sản phẩm số nên <b>không phát sinh phí vận chuyển</b> hay phí dịch vụ nào khác ngoài các khoản hiển thị
            trước khi thanh toán.
          </li>
          <li>
            Phụ phí theo gói thời hạn lưu trữ (hiển thị rõ khi chọn gói): Gói 1 tháng +0đ, Gói 6 tháng +20.000đ, Gói 1
            năm +30.000đ, Gói Vĩnh viễn +50.000đ.
          </li>
          <li>Khoản ủng hộ thêm (nếu có) hoàn toàn do khách hàng tự nguyện lựa chọn.</li>
          <li>
            Phí chuyển khoản liên ngân hàng (nếu ngân hàng của khách hàng thu) do khách hàng chịu. Số tiền trên mã QR
            đúng bằng tổng tiền hiển thị trên màn hình thanh toán.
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
            được chuyển khoản về đúng tài khoản đã thanh toán trong 01 – 03 ngày làm việc (chi tiết tại Chính sách đổi trả
            và hoàn tiền).
          </li>
          <li>Website không áp dụng chương trình tích điểm hay ví điện tử nội bộ.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Phương thức và thời gian giao nhận sản phẩm">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Đặc thù sản phẩm:</b> Sản phẩm cung cấp là thiệp điện tử / quà tặng 3D cá nhân hóa (sản phẩm số), hoàn
            toàn không giao nhận hàng hóa vật lý.
          </li>
          <li>
            <b>Thời gian bàn giao:</b> Ngay sau khi hệ thống ngân hàng xác nhận thanh toán thành công đúng số tiền và nội
            dung chuyển khoản, website sẽ tự động mở khóa và hiển thị đường dẫn (link) cùng mã QR quà tặng trực tiếp
            trên màn hình trong vòng <b>3 – 5 giây</b>.
          </li>
          <li>
            <b>Tra cứu lại đường dẫn:</b> Khách hàng không cần tạo tài khoản đăng nhập. Trong trường hợp lỡ đóng trình
            duyệt sau khi thanh toán, khách hàng có thể sử dụng tính năng <b>&ldquo;Tra Cứu &amp; Tự Mở Khóa&rdquo;</b>{' '}
            ngay trên website bằng cách nhập mã đơn hàng (<code>LOVE...</code>) để nhận lại đường dẫn quà tặng ngay lập
            tức.
          </li>
          <li>
            <b>Thời hạn lưu trữ:</b> Đường dẫn quà tặng 3D có hiệu lực truy cập và lưu giữ kỷ niệm theo đúng gói thời
            hạn khách hàng lựa chọn khi thanh toán (<b>30 ngày</b>, <b>180 ngày</b>, <b>365 ngày</b> hoặc{' '}
            <b>vĩnh viễn</b>) kể từ thời điểm kích hoạt thành công.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
