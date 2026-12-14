import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Điều khoản sử dụng dịch vụ | Món Quà 3D',
  description:
    'Điều khoản sử dụng dịch vụ tạo thiệp điện tử và quà tặng 3D cá nhân hóa tại Món Quà 3D (Hộ kinh doanh Mon Qua 3D).'
};

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      title="Điều khoản sử dụng dịch vụ"
      subtitle={`Cập nhật lần cuối: 14/12/2026 • Vui lòng đọc kỹ các Điều Khoản Dịch Vụ này trước khi sử dụng website Món Quà 3D, được vận hành bởi ${LEGAL_INFO.hkdName} (Địa chỉ: ${LEGAL_INFO.address}).`}
      activePath="/dieu-khoan-dich-vu"
    >
      <LegalSection heading="1. Chấp Nhận Điều Khoản">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Bằng việc truy cập và sử dụng dịch vụ tạo thiệp điện tử, quà tặng 3D trên nền tảng của chúng tôi, bạn đồng ý
            bị ràng buộc bởi các Điều Khoản Dịch Vụ này và pháp luật hiện hành của Việt Nam. Nếu không đồng ý với bất kỳ
            nội dung nào, vui lòng ngừng sử dụng dịch vụ.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Cơ Chế Sử Dụng & Độ Tuổi Người Dùng">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Không yêu cầu tài khoản:</b> Website hoạt động theo cơ chế mua nhanh, không yêu cầu đăng ký tài khoản.
            Sau khi thanh toán thành công, bạn chịu trách nhiệm tự bảo mật Mã đơn hàng (<code>LOVE...</code>) và Mã
            bảo mật quản lý (PIN 8 ký tự) do hệ thống cấp để quản lý hoặc xóa dữ liệu thiệp.
          </li>
          <li>
            <b>Độ tuổi sử dụng:</b> Dịch vụ dành cho người dùng từ đủ 16 tuổi trở lên. Người dưới 16 tuổi chỉ được sử
            dụng dịch vụ và thực hiện giao dịch thanh toán khi có sự đồng ý và giám sát của cha, mẹ hoặc người giám hộ
            hợp pháp.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Quy Tắc Ứng Xử Của Người Dùng">
        <p style={{ margin: 0 }}>Khi sử dụng dịch vụ, bạn cam kết không:</p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>Vi phạm pháp luật Việt Nam hoặc xâm phạm quyền, lợi ích hợp pháp của cá nhân, tổ chức khác.</li>
          <li>
            Phát tán mã độc, tấn công kỹ thuật, can thiệp làm gián đoạn hệ thống máy chủ hoặc khai thác trái phép dữ
            liệu của người dùng khác.
          </li>
          <li>Mạo danh bất kỳ cá nhân hoặc tổ chức nào.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. Quyền Sở Hữu Trí Tuệ">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Toàn bộ giao diện, mã nguồn, hiệu ứng 3D, thiết kế mẫu thiệp và nội dung gốc trên website <b>Món Quà 3D</b>{' '}
            thuộc quyền sở hữu của Hộ kinh doanh Mon Qua 3D và được bảo hộ theo Luật Sở hữu trí tuệ. Bạn không được sao
            chép, trích xuất mã nguồn hoặc khai thác thương mại trái phép khi chưa có sự đồng ý bằng văn bản của chúng
            tôi.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Quy Định Về Nội Dung Do Người Dùng Tải Lên">
        <p style={{ margin: 0 }}>
          Bạn giữ quyền sở hữu đối với hình ảnh, lời chúc và nội dung cá nhân tải lên để tạo thiệp, đồng thời cấp cho
          chúng tôi quyền lưu trữ và hiển thị kỹ thuật nhằm vận hành đường dẫn quà tặng theo yêu cầu của bạn. Bạn cam
          kết:
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Bản quyền hình ảnh &amp; âm thanh:</b> Bạn là chủ sở hữu hợp pháp hoặc đã được sự đồng ý của chủ sở
            hữu/người xuất hiện trong hình ảnh, tệp âm thanh tải lên (theo Điều 32 Bộ luật Dân sự 2015). Chúng tôi không
            kiểm duyệt trước toàn bộ nội dung do người dùng tự tạo và bạn tự chịu mọi trách nhiệm pháp lý nếu phát sinh
            tranh chấp bản quyền với bên thứ ba.
          </li>
          <li>
            <b>Nội dung nghiêm cấm:</b> Nghiêm cấm tải lên hình ảnh, lời chúc có nội dung khiêu dâm, khỏa thân, bạo
            lực, kích động thù ghét, cổ xúy tệ nạn, vi phạm thuần phong mỹ tục, hoặc dùng hình ảnh người khác để bôi
            nhọ, quấy rối, lừa đảo.
          </li>
          <li>
            <b>Bảo vệ trẻ em:</b> Không tải lên hình ảnh trẻ em (dưới 16 tuổi) khi chưa có sự đồng ý của cha, mẹ/người
            giám hộ (và của trẻ từ đủ 07 tuổi trở lên theo Luật Trẻ em 2016); không đính kèm thông tin nhạy cảm như địa
            chỉ nhà, trường học, số điện thoại của trẻ.
          </li>
          <li>
            <b>Quyền xử lý vi phạm:</b> Chúng tôi có quyền gỡ bỏ, vô hiệu hóa đường link thiệp vi phạm mà không cần báo
            trước và không hoàn lại phí nếu phát hiện nội dung trái pháp luật, đồng thời phối hợp với cơ quan chức năng
            khi có yêu cầu. Phụ huynh hoặc cá nhân phát hiện nội dung vi phạm có thể yêu cầu gỡ bỏ qua email{' '}
            <b>{LEGAL_INFO.email}</b> hoặc Zalo <b>{LEGAL_INFO.hotline}</b> (xử lý trong vòng 72 giờ làm việc).
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="6. Thanh Toán & Hoàn Tiền">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Sản phẩm số được bán theo từng đơn hàng lẻ (không tự động gia hạn). Giá bán được niêm yết rõ bằng Việt Nam
            Đồng (VNĐ) trước bước thanh toán, chi tiết tại Chính sách giá, thanh toán và giao nhận.
          </li>
          <li>
            Thanh toán được thực hiện qua chuyển khoản ngân hàng VietQR. Ngay khi giao dịch thành công, hệ thống tự động
            mở khóa đường dẫn quà tặng trong vòng 3 – 5 giây.
          </li>
          <li>
            Việc đổi trả, chỉnh sửa và hoàn tiền được thực hiện theo Chính sách đổi trả và hoàn tiền công bố tại chân
            trang website.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="7. Phương Thức Cung Cấp Dịch Vụ">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Cách sử dụng:</b> Chọn mẫu quà tặng, nhập tên, lời chúc, tải ảnh, chọn nhạc và xem trước; thanh toán
            VietQR; nhận đường link, mã QR quà tặng và mã bảo mật quản lý để gửi tặng, chỉnh sửa hoặc xóa thiệp.
          </li>
          <li>
            <b>Tính năng chính:</b> Quà tặng 3D tương tác có nhạc nền và ảnh kỷ niệm; người mua tự chỉnh sửa miễn phí tối
            đa 03 lần; tự xóa dữ liệu bất cứ lúc nào.
          </li>
          <li>
            <b>Thời hạn sử dụng:</b> Theo gói khách hàng chọn (30 ngày, 180 ngày, 365 ngày hoặc Vĩnh viễn), tính từ thời
            điểm thanh toán thành công. Gói Vĩnh viễn được lưu giữ không giới hạn thời gian trong suốt thời gian website
            còn hoạt động.
          </li>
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

      <LegalSection heading="8. Điều Kiện & Hạn Chế Cung Cấp Dịch Vụ">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Khách hàng:</b> Từ đủ 16 tuổi; người dưới 16 tuổi cần có sự đồng ý và giám sát của cha, mẹ hoặc người
            giám hộ hợp pháp.
          </li>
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
          <li><b>Nội dung:</b> Theo quy định tại Mục 3 và Mục 5 của Điều khoản này.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="9. Chấm Dứt Dịch Vụ">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Hết thời hạn gói:</b> Đường link ngừng truy cập và nội dung quà tặng bị xóa theo chu kỳ dọn dữ liệu của
            hệ thống.
          </li>
          <li>
            <b>Người mua tự xóa thiệp:</b> Có hiệu lực ngay khi xác nhận xóa bằng mã đơn hàng và mã bảo mật; nội dung bị
            xóa vĩnh viễn và không hoàn phí do sản phẩm số cá nhân hóa đã được bàn giao.
          </li>
          <li>
            <b>Người mua yêu cầu chấm dứt qua kênh hỗ trợ:</b> Có hiệu lực từ thời điểm người mua gửi yêu cầu (email,
            Zalo hoặc phiếu khiếu nại trực tuyến). Chúng tôi phản hồi xác nhận trong vòng 01 ngày làm việc. Việc hoàn
            phí (nếu có) áp dụng theo Chính sách đổi trả và hoàn tiền.
          </li>
          <li>
            <b>Hoàn tiền do lỗi kỹ thuật:</b> Đường link quà tặng bị vô hiệu hóa sau khi hoàn tiền thành công.
          </li>
          <li>
            <b>Vi phạm Điều khoản:</b> Chúng tôi gỡ bỏ, vô hiệu hóa đường link vi phạm và không hoàn phí (Mục 5).
          </li>
          <li>
            <b>Website ngừng hoạt động:</b> Chúng tôi thông báo trên website ít nhất 30 ngày trước khi ngừng cung cấp
            dịch vụ.
          </li>
          <li>
            <b>Phương thức hoàn tiền:</b> Chuyển khoản về đúng tài khoản đã thanh toán trong 01 – 03 ngày làm việc.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="10. Giới Hạn Trách Nhiệm">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Chúng tôi nỗ lực duy trì hệ thống hoạt động ổn định 24/7, nhưng không chịu trách nhiệm đối với các gián đoạn
            gián tiếp do sự cố đường truyền internet của người dùng, lỗi hệ thống ngân hàng trung gian hoặc các sự kiện
            bất khả kháng. Quy định này không ảnh hưởng đến quyền lợi chính đáng của người tiêu dùng theo Luật Bảo vệ
            quyền lợi người tiêu dùng 2023.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="11. Thay Đổi Điều Khoản & Luật Điều Chỉnh">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Chúng tôi có quyền cập nhật Điều Khoản Dịch Vụ này theo tình hình vận hành thực tế và sẽ công bố công khai
            ngày cập nhật trên website (không áp dụng hồi tố với các đơn hàng đã thanh toán trước đó).
          </li>
          <li>
            Mọi tranh chấp phát sinh sẽ được ưu tiên giải quyết bằng thương lượng hòa giải; trường hợp không đạt được
            thỏa thuận sẽ được giải quyết theo pháp luật Việt Nam.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
