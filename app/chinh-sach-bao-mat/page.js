import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách bảo mật thông tin cá nhân | Món Quà 3D',
  description:
    'Chính sách thu thập, sử dụng, lưu trữ, bảo mật và công cụ tự xóa dữ liệu cá nhân của khách hàng trên Món Quà 3D.'
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách bảo mật thông tin cá nhân"
      subtitle={`Cam kết bảo vệ dữ liệu hình ảnh, lời chúc và thông tin liên hệ của khách hàng tại ${LEGAL_INFO.domain}`}
      activePath="/chinh-sach-bao-mat"
    >
      <LegalSection heading="1. Mục đích và phạm vi thu thập thông tin">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>Website Món Quà 3D hoạt động theo cơ chế mua nhanh không yêu cầu người dùng đăng ký tài khoản.</li>
          <li>
            Khi khách hàng sử dụng dịch vụ tạo quà và gửi yêu cầu hỗ trợ, hệ thống chỉ thu thập các thông tin cần thiết
            bao gồm: Tên hiển thị, lời chúc, hình ảnh do khách hàng tự tải lên để khởi tạo thiệp 3D; số điện thoại/Zalo
            hoặc email (khi khách hàng chủ động cung cấp để nhận hỗ trợ hoặc khiếu nại).
          </li>
          <li>
            <b>Mục đích sử dụng:</b> Khởi tạo nội dung quà tặng 3D theo yêu cầu của khách hàng; đối soát giao dịch thanh
            toán; hỗ trợ khôi phục đường link quà tặng và giải quyết khiếu nại phát sinh.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Phạm vi sử dụng thông tin">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Thông tin và dữ liệu hình ảnh của khách hàng chỉ được sử dụng nội bộ cho mục đích vận hành dịch vụ trên
            website <b>{LEGAL_INFO.domain}</b>.
          </li>
          <li>
            Chúng tôi cam kết không bán, trao đổi hoặc chia sẻ thông tin cá nhân và hình ảnh của khách hàng cho bất kỳ
            bên thứ ba nào vì mục đích thương mại, ngoại trừ trường hợp có yêu cầu bằng văn bản từ cơ quan nhà nước có
            thẩm quyền theo quy định pháp luật.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Thời gian lưu trữ thông tin">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Dữ liệu nội dung thiệp 3D (hình ảnh, tên, lời chúc) được lưu trữ trên máy chủ bảo mật trong suốt thời hạn
            hiệu lực của đường dẫn quà tặng hoặc cho đến khi khách hàng thực hiện/gửi yêu cầu xóa dữ liệu.
          </li>
          <li>
            Thông tin liên hệ phục vụ đối soát giao dịch và khiếu nại được lưu trữ tối thiểu 12 tháng để đảm bảo quyền
            lợi hậu mãi cho khách hàng.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. Địa chỉ của đơn vị thu thập và quản lý thông tin">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <li>
            <b>Đơn vị chủ quản:</b> {LEGAL_INFO.hkdName}
          </li>
          <li>
            <b>Mã số thuế / Mã số HKD:</b> {LEGAL_INFO.taxId}
          </li>
          <li>
            <b>Địa chỉ trụ sở:</b> {LEGAL_INFO.address}
          </li>
          <li>
            <b>Điện thoại / Zalo hỗ trợ:</b> {LEGAL_INFO.hotline}
          </li>
          <li>
            <b>Email liên hệ:</b> {LEGAL_INFO.email}
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Phương tiện và công cụ để người dùng tiếp cận, chỉnh sửa và xóa dữ liệu">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Website không yêu cầu đăng ký tài khoản. Ngay sau khi thanh toán thành công, hệ thống cấp cho người mua{' '}
            <b>Mã đơn hàng</b> (<code>LOVE...</code>) kèm <b>Mã bảo mật quản lý (PIN)</b> riêng biệt.
          </li>
          <li>
            Khách hàng có thể chủ động truy cập mục <b>&ldquo;Tra Cứu &amp; Tự Mở Khóa&rdquo;</b> ngay trên website,
            nhập đồng thời Mã đơn hàng và Mã bảo mật để kiểm tra, chỉnh sửa nội dung hoặc thực hiện{' '}
            <b>xóa vĩnh viễn toàn bộ hình ảnh, lời chúc</b> khỏi cơ sở dữ liệu ngay lập tức mà không cần chờ duyệt.
          </li>
          <li>
            Trường hợp làm mất mã bảo mật, khách hàng có thể gửi yêu cầu kèm ảnh chụp biên lai giao dịch qua mục{' '}
            <b>Gửi Phiếu Khiếu Nại</b> trên website <b>{LEGAL_INFO.domain}</b>, Email <b>{LEGAL_INFO.email}</b> hoặc
            Hotline/Zalo <b>{LEGAL_INFO.hotline}</b> để được kỹ thuật viên hỗ trợ xác minh và xóa dữ liệu trong vòng 24
            giờ.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="6. Cam kết bảo mật thông tin cá nhân khách hàng">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Chúng tôi áp dụng các biện pháp kỹ thuật và mã hóa đường truyền (HTTPS) để bảo vệ dữ liệu hình ảnh và thông
            tin giao dịch của khách hàng khỏi việc truy cập trái phép.
          </li>
          <li>
            Trong trường hợp máy chủ lưu trữ thông tin bị tấn công dẫn đến nguy cơ mất mát dữ liệu cá nhân của khách
            hàng, Món Quà 3D có trách nhiệm thông báo vụ việc cho cơ quan chức năng điều tra xử lý kịp thời và thông báo
            công khai trên website để khách hàng nắm bắt.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
