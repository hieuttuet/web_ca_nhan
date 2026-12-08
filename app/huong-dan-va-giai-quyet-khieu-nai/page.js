import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Hướng dẫn mua hàng & Giải quyết khiếu nại | Món Quà 3D',
  description:
    'Hướng dẫn 4 bước tạo quà tặng 3D, quy trình tiếp nhận giải quyết khiếu nại và công cụ tự quản lý/xóa dữ liệu bằng Mã bảo mật PIN.'
};

export default function GuideAndComplaintsPage() {
  return (
    <LegalPageLayout
      title="Hướng dẫn mua hàng & Quy trình giải quyết khiếu nại"
      subtitle={`Hướng dẫn sử dụng dịch vụ và quy trình hỗ trợ khách hàng tại ${LEGAL_INFO.domain}`}
      activePath="/huong-dan-va-giai-quyet-khieu-nai"
    >
      <LegalSection heading="Phần A: Hướng dẫn tạo và nhận link quà tặng 3D">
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

      <LegalSection heading="Phần B: Quy trình tiếp nhận và giải quyết khiếu nại">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Bước 1 – Tiếp nhận phản ánh:</b> Khi gặp sự cố về thanh toán, lỗi hiển thị link hoặc chất lượng dịch vụ,
            khách hàng gửi phản ánh qua một trong các kênh chính thức:
            <ul style={{ marginTop: '6px', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>
                <b>Phiếu khiếu nại trực tuyến:</b> Bấm mục &ldquo;Gửi phiếu khiếu nại trực tuyến&rdquo; ở chân trang
                website.
              </li>
              <li>
                <b>Hotline / Zalo CSKH:</b> {LEGAL_INFO.hotline} (Trực hỗ trợ từ {LEGAL_INFO.supportHours} hàng ngày).
              </li>
              <li>
                <b>Email:</b> {LEGAL_INFO.email}.
              </li>
            </ul>
          </li>
          <li>
            <b>Bước 2 – Xác minh và phản hồi:</b> Bộ phận CSKH tiếp nhận thông tin, đối soát mã đơn hàng (
            <code>LOVE...</code>) và phản hồi phương án xử lý cho khách hàng trong vòng <b>5 – 15 phút</b> (tối đa không
            quá 24 giờ).
          </li>
          <li>
            <b>Bước 3 – Giải quyết dứt điểm:</b> Thực hiện mở khóa link thủ công, sửa lỗi kỹ thuật hoặc hoàn tiền 100%
            theo đúng Chính sách đổi trả và hoàn tiền. Mọi tranh chấp phát sinh (nếu có) sẽ được ưu tiên giải quyết trên
            tinh thần thương lượng, hòa giải và bảo vệ quyền lợi hợp pháp của người tiêu dùng.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="Mục 5: Phương tiện và công cụ để người dùng tiếp cận, chỉnh sửa và xóa dữ liệu">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Website không yêu cầu đăng ký tài khoản. Ngay sau khi thanh toán thành công, hệ thống cấp cho người mua{' '}
            <b>Mã đơn hàng</b> (<code>LOVE...</code>) kèm <b>Mã bảo mật quản lý (PIN)</b> riêng biệt.
          </li>
          <li>
            Khách hàng có thể chủ động truy cập mục <b>&ldquo;Tra Cứu &amp; Tự Mở Khóa&rdquo;</b> ngay trên website,
            nhập đồng thời Mã đơn hàng và Mã bảo mật để kiểm tra hoặc thực hiện xóa vĩnh viễn toàn bộ hình ảnh, lời chúc
            khỏi cơ sở dữ liệu ngay lập tức mà không cần chờ duyệt.
          </li>
          <li>
            Trường hợp làm mất mã bảo mật, khách hàng có thể gửi yêu cầu kèm ảnh chụp biên lai giao dịch qua mục Phiếu
            Khiếu Nại hoặc Zalo <b>{LEGAL_INFO.hotline}</b> để được kỹ thuật viên hỗ trợ xác minh và xóa dữ liệu trong
            vòng 24 giờ.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
