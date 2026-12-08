import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách đổi trả và hoàn tiền | Món Quà 3D',
  description:
    'Quy định đổi trả, hỗ trợ chỉnh sửa và hoàn tiền 100% đối với sản phẩm số thiệp điện tử 3D cá nhân hóa tại Món Quà 3D.'
};

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách đổi trả và hoàn tiền"
      subtitle={`Cam kết bảo vệ quyền lợi khách hàng khi sử dụng dịch vụ tại ${LEGAL_INFO.domain}`}
      activePath="/chinh-sach-doi-tra-hoan-tien"
    >
      <LegalSection heading="1. Quy định chung đối với sản phẩm số cá nhân hóa">
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          <li>
            Vì sản phẩm là thiệp điện tử 3D được khởi tạo tự động theo nội dung (tên, lời chúc, hình ảnh, nhạc nền) do
            chính khách hàng thiết kế, xem trước và tự động kích hoạt ngay sau khi thanh toán, Món Quà 3D không áp dụng
            chính sách đổi trả hoặc hoàn tiền đối với các đơn hàng đã mở khóa đường link thành công và hoạt động bình
            thường.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Các trường hợp được hỗ trợ chỉnh sửa hoặc hoàn tiền 100%">
        <p style={{ margin: 0 }}>
          Khách hàng được quyền yêu cầu hỗ trợ kỹ thuật miễn phí hoặc hoàn tiền 100% giá trị đơn hàng trong các trường
          hợp sau:
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Lỗi kỹ thuật từ hệ thống:</b> Khách hàng đã chuyển khoản thành công đúng cú pháp nhưng đường link quà tặng
            không thể truy cập, hiển thị sai mẫu 3D đã chọn hoặc bị mất dữ liệu hình ảnh/lời chúc đã tải lên.
          </li>
          <li>
            <b>Lỗi giao dịch thanh toán:</b> Khách hàng bị trừ tiền nhiều lần cho cùng một mã đơn hàng do lỗi kết nối từ
            phía ngân hàng hoặc cổng thanh toán.
          </li>
          <li>
            <b>Hỗ trợ chỉnh sửa nội dung:</b> Ngoài quyền tự chỉnh sửa bằng link/mã bảo mật (tối đa 3 lần), trường hợp
            khách hàng cần hỗ trợ thêm hoặc gặp sự cố khi nhập sai chính tả lời chúc, muốn thay đổi ảnh sau khi đã mở
            khóa, vui lòng gửi yêu cầu qua mục Phiếu Khiếu Nại hoặc Zalo CSKH trong vòng 24 giờ kể từ lúc tạo đơn để được
            kỹ thuật viên hỗ trợ chỉnh sửa thủ công miễn phí 01 lần.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Quy trình và thời gian hoàn tiền">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Bước 1:</b> Khách hàng gửi yêu cầu hoàn tiền kèm mã đơn hàng (<code>LOVE...</code>) và ảnh chụp biên lai
            giao dịch qua Trung Tâm Xử Lý Khiếu Nại trên web, email <b>{LEGAL_INFO.email}</b> hoặc Zalo{' '}
            <b>{LEGAL_INFO.hotline}</b>.
          </li>
          <li>
            <b>Bước 2:</b> Bộ phận kỹ thuật kiểm tra đối soát giao dịch trong vòng <b>15 – 30 phút</b> (trong khung giờ
            làm việc {LEGAL_INFO.supportHours} hàng ngày).
          </li>
          <li>
            <b>Bước 3:</b> Nếu xác nhận đủ điều kiện hoàn tiền, Món Quà 3D sẽ chuyển hoàn 100% số tiền trực tiếp về tài
            khoản ngân hàng khách hàng đã sử dụng thanh toán trong vòng <b>1 – 3 ngày làm việc</b>.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
