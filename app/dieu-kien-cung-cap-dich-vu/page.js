import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Điều kiện và hạn chế cung cấp dịch vụ | Món Quà 3D',
  description:
    'Các điều kiện về khách hàng, thiết bị, phạm vi, thời gian và nội dung khi sử dụng dịch vụ quà tặng 3D cá nhân hóa.'
};

const LIST_STYLE = { margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' };

export default function ServiceConditionsPage() {
  return (
    <LegalPageLayout
      title="Điều kiện và hạn chế cung cấp dịch vụ"
      subtitle={`Áp dụng cho dịch vụ tạo thiệp điện tử và quà tặng 3D cá nhân hóa tại ${LEGAL_INFO.domain}`}
      activePath="/dieu-kien-cung-cap-dich-vu"
    >
      <LegalSection heading="1. Đối tượng khách hàng">
        <ul style={LIST_STYLE}>
          <li>
            <b>Độ tuổi:</b> Từ đủ 16 tuổi. Người dưới 16 tuổi chỉ được sử dụng dịch vụ và thanh toán khi có sự đồng ý
            và giám sát của cha, mẹ hoặc người giám hộ hợp pháp.
          </li>
          <li>
            <b>Không yêu cầu tài khoản:</b> Khách hàng tự bảo mật Mã đơn hàng (<code>LOVE...</code>) và Mã bảo mật quản
            lý (PIN 8 ký tự) do hệ thống cấp để chỉnh sửa hoặc xóa thiệp.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Phạm vi, số lượng và thời gian">
        <ul style={LIST_STYLE}>
          <li>
            <b>Phạm vi địa lý:</b> Thanh toán bằng tài khoản ngân hàng tại Việt Nam có hỗ trợ VietQR. Người nhận quà xem
            được ở bất kỳ đâu có kết nối internet.
          </li>
          <li><b>Số lượng:</b> Không giới hạn số đơn hàng.</li>
          <li>
            <b>Thời gian:</b> Website hoạt động 24/7. Dịch vụ có thể tạm gián đoạn khi bảo trì (được thông báo trước
            trên website nếu có kế hoạch), khi nhà cung cấp hạ tầng hoặc ngân hàng gặp sự cố, hoặc do sự kiện bất khả
            kháng.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Thiết bị sử dụng">
        <ul style={LIST_STYLE}>
          <li>
            <b>Thiết bị phù hợp:</b> Điện thoại, máy tính bảng hoặc máy tính có trình duyệt phiên bản mới (Chrome,
            Safari, Edge, Firefox) hỗ trợ WebGL và có kết nối internet.
          </li>
          <li>
            <b>Số thiết bị sử dụng đồng thời:</b> Không giới hạn; bất kỳ ai có đường link hoặc mã QR đều xem được quà
            tặng.
          </li>
          <li>
            <b>Hạn chế:</b> Thiết bị cũ hoặc cấu hình thấp có thể hiển thị hiệu ứng 3D chậm hoặc giản lược.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. Hạn chế về nội dung">
        <p style={{ margin: 0 }}>Khi sử dụng dịch vụ, khách hàng cam kết:</p>
        <ul style={LIST_STYLE}>
          <li>
            Không vi phạm pháp luật Việt Nam, không xâm phạm quyền, lợi ích hợp pháp của cá nhân, tổ chức khác; không
            mạo danh bất kỳ cá nhân hoặc tổ chức nào.
          </li>
          <li>
            Không phát tán mã độc, tấn công kỹ thuật, can thiệp làm gián đoạn hệ thống hoặc khai thác trái phép dữ liệu
            của người dùng khác.
          </li>
          <li>
            <b>Bản quyền hình ảnh &amp; âm thanh:</b> Là chủ sở hữu hợp pháp hoặc đã được sự đồng ý của chủ sở
            hữu/người xuất hiện trong hình ảnh, tệp âm thanh tải lên (theo Điều 32 Bộ luật Dân sự 2015).
          </li>
          <li>
            <b>Nội dung nghiêm cấm:</b> Hình ảnh, lời chúc có nội dung khiêu dâm, khỏa thân, bạo lực, kích động thù
            ghét, cổ xúy tệ nạn, vi phạm thuần phong mỹ tục, hoặc dùng hình ảnh người khác để bôi nhọ, quấy rối, lừa
            đảo.
          </li>
          <li>
            <b>Bảo vệ trẻ em:</b> Không tải lên hình ảnh trẻ em (dưới 16 tuổi) khi chưa có sự đồng ý của cha, mẹ/người
            giám hộ (và của trẻ từ đủ 07 tuổi trở lên theo Luật Trẻ em 2016); không đính kèm thông tin nhạy cảm như địa
            chỉ nhà, trường học, số điện thoại của trẻ.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Xử lý vi phạm">
        <ul style={LIST_STYLE}>
          <li>
            Chúng tôi có quyền gỡ bỏ, vô hiệu hóa đường link thiệp vi phạm mà không cần báo trước và không hoàn lại phí
            nếu phát hiện nội dung trái pháp luật, đồng thời phối hợp với cơ quan chức năng khi có yêu cầu.
          </li>
          <li>
            Phụ huynh hoặc cá nhân phát hiện nội dung vi phạm có thể yêu cầu gỡ bỏ qua email <b>{LEGAL_INFO.email}</b>{' '}
            hoặc hotline <b>{LEGAL_INFO.hotline}</b> (xử lý trong vòng 72 giờ làm việc).
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
