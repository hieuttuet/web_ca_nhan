import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách tiếp nhận và giải quyết khiếu nại | Món Quà 3D',
  description:
    'Phương thức tiếp nhận và giải quyết phản ánh, yêu cầu, khiếu nại của khách hàng tại Món Quà 3D.'
};

export default function GuideAndComplaintsPage() {
  return (
    <LegalPageLayout
      title="Chính sách tiếp nhận và giải quyết phản ánh, yêu cầu, khiếu nại"
      subtitle={`Áp dụng cho khách hàng sử dụng dịch vụ tại ${LEGAL_INFO.domain}`}
      activePath="/chinh-sach-giai-quyet-khieu-nai"
    >
      <LegalSection heading="1. Quy trình tiếp nhận và giải quyết">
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
                <b>Hotline / Zalo CSKH:</b> {LEGAL_INFO.hotline} (Trực hỗ trợ: {LEGAL_INFO.supportHours}).
              </li>
              <li>
                <b>Email:</b> {LEGAL_INFO.email}.
              </li>
            </ul>
          </li>
          <li>
            <b>Bước 2 – Xác minh và phản hồi:</b> Bộ phận CSKH tiếp nhận thông tin, đối soát mã đơn hàng (
            <code>LOVE...</code>) và phản hồi phương án xử lý cho khách hàng trong thời hạn nêu tại Mục 2.
          </li>
          <li>
            <b>Bước 3 – Giải quyết dứt điểm:</b> Thực hiện mở khóa link thủ công, sửa lỗi kỹ thuật hoặc hoàn tiền 100%
            theo đúng Chính sách cung cấp dịch vụ, chấm dứt và hoàn tiền. Mọi tranh chấp phát sinh (nếu có) sẽ được ưu tiên giải quyết trên
            tinh thần thương lượng, hòa giải và bảo vệ quyền lợi hợp pháp của người tiêu dùng.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Thời hạn phản hồi và xử lý theo từng loại sự cố">
        <p style={{ margin: '0 0 10px' }}>
          Thời gian tính từ lúc chúng tôi nhận được yêu cầu kèm mã đơn hàng. Giờ làm việc: {LEGAL_INFO.supportHours}.
          Phiếu khiếu nại trực tuyến được tiếp nhận 24/7.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr>
                <th style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.12)', textAlign: 'left' }}>Loại sự cố</th>
                <th style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.12)', textAlign: 'left' }}>Phản hồi ban đầu</th>
                <th style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.12)', textAlign: 'left' }}>Thời hạn xử lý dự kiến</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Đã chuyển khoản nhưng link chưa mở khóa</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>02 giờ làm việc</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>01 ngày làm việc</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Link lỗi, hiển thị sai mẫu hoặc mất ảnh/lời chúc</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>04 giờ làm việc</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>02 ngày làm việc; không khắc phục được thì hoàn tiền 100% trong 01 – 03 ngày làm việc</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Bị trừ tiền nhiều lần cho cùng một đơn</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>01 ngày làm việc</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Hoàn tiền trong 01 – 03 ngày làm việc</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Yêu cầu chỉnh sửa, xóa dữ liệu hoặc mất mã bảo mật</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>02 ngày làm việc</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Chỉnh sửa trong 10 ngày; xóa dữ liệu không quá 20 ngày</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Yêu cầu chấm dứt dịch vụ</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>01 ngày làm việc</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Theo mục Chấm dứt dịch vụ tại Chính sách cung cấp dịch vụ, chấm dứt và hoàn tiền</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Nội dung vi phạm, hình ảnh trẻ em bị đăng tải trái phép</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>24 giờ</td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', verticalAlign: 'top' }}>Gỡ bỏ trong vòng 72 giờ</td>
              </tr>
            </tbody>
          </table>
        </div>
      </LegalSection>
    </LegalPageLayout>
  );
}
