import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách cung cấp dịch vụ, chấm dứt và hoàn tiền | Món Quà 3D',
  description:
    'Phương thức cung cấp dịch vụ, chính sách chấm dứt dịch vụ và hoàn tiền đối với sản phẩm số thiệp điện tử 3D cá nhân hóa tại Món Quà 3D.'
};

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách cung cấp dịch vụ, chấm dứt dịch vụ và hoàn tiền"
      subtitle="Cập nhật lần cuối: 21/12/2026"
      activePath="/chinh-sach-cung-cap-dich-vu-va-hoan-tien"
    >
      <LegalSection heading="Thông Báo Quan Trọng">
        <p style={{ margin: 0 }}>
          Chính sách này quy định phương thức cung cấp dịch vụ, việc chấm dứt dịch vụ và các điều kiện, quy trình chỉnh sửa, hoàn tiền đối với các sản phẩm số
          trên website Món Quà 3D, được vận hành bởi <b>{LEGAL_INFO.hkdName}</b>. Vui lòng đọc kỹ trước khi thực hiện
          thanh toán đơn hàng.
        </p>
      </LegalSection>

      <LegalSection heading="1. Phương Thức Cung Cấp Dịch Vụ">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Đặc thù sản phẩm:</b> Thiệp điện tử / quà tặng 3D cá nhân hóa (sản phẩm số), không giao nhận hàng hóa
            vật lý.
          </li>
          <li>
            <b>Cách sử dụng:</b> Chọn mẫu quà tặng, nhập tên, lời chúc, tải ảnh, chọn nhạc và xem trước; thanh toán
            VietQR; nhận đường link, mã QR quà tặng và mã bảo mật quản lý để gửi tặng, chỉnh sửa hoặc xóa thiệp.
          </li>
          <li>
            <b>Thời gian bàn giao:</b> Ngay sau khi ngân hàng xác nhận thanh toán thành công đúng số tiền và nội dung
            chuyển khoản, website tự động mở khóa và hiển thị đường link cùng mã QR quà tặng trên màn hình trong vòng{' '}
            <b>3 – 5 giây</b>.
          </li>
          <li>
            <b>Tra cứu lại đường dẫn:</b> Không cần tài khoản. Nếu lỡ đóng trình duyệt sau khi thanh toán, khách hàng
            nhập mã đơn hàng (<code>LOVE...</code>) tại mục <b>&ldquo;Tra Cứu &amp; Tự Mở Khóa&rdquo;</b> để nhận lại
            đường link ngay lập tức.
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
            <b>Điều kiện sử dụng:</b> Thiết bị, phạm vi và nội dung theo trang Điều kiện và hạn chế cung cấp dịch vụ.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Chấm Dứt Dịch Vụ">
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
            hotline hoặc phiếu khiếu nại trực tuyến). Chúng tôi phản hồi xác nhận trong vòng 01 ngày làm việc. Việc hoàn
            phí (nếu có) áp dụng theo Mục 3 – Mục 6 của chính sách này.
          </li>
          <li>
            <b>Hoàn tiền do lỗi kỹ thuật:</b> Đường link quà tặng bị vô hiệu hóa sau khi hoàn tiền thành công.
          </li>
          <li>
            <b>Vi phạm quy định nội dung:</b> Chúng tôi gỡ bỏ, vô hiệu hóa đường link vi phạm và không hoàn phí.
          </li>
          <li>
            <b>Website ngừng hoạt động:</b> Chúng tôi thông báo trên website ít nhất 30 ngày trước khi ngừng cung cấp
            dịch vụ.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Điều Kiện Được Hoàn Tiền 100%">
        <p style={{ margin: 0 }}>
          Chúng tôi luôn nỗ lực đảm bảo trải nghiệm tốt nhất cho mọi món quà bạn gửi đi. Bạn đủ điều kiện yêu cầu hoàn
          tiền 100% giá trị đơn hàng trong các trường hợp sau:
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Lỗi kỹ thuật từ hệ thống:</b> Bạn đã chuyển khoản thành công đúng số tiền và nội dung mã đơn hàng (
            <code>LOVE...</code>) nhưng đường dẫn (link) quà tặng không thể truy cập, hiển thị sai mẫu 3D đã chọn hoặc
            bị mất dữ liệu hình ảnh, lời chúc đã tải lên.
          </li>
          <li>
            <b>Lỗi giao dịch thanh toán:</b> Bạn bị trừ tiền nhiều lần cho cùng một mã đơn hàng do lỗi kết nối từ phía
            ngân hàng hoặc hệ thống thanh toán.
          </li>
          <li>
            <b>Sản phẩm không hoạt động đúng mô tả:</b> Hiệu ứng 3D hoặc tính năng cốt lõi của mẫu thiệp bị lỗi hiển
            thị nghiêm trọng mà bộ phận kỹ thuật không thể khắc phục được.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. Các Trường Hợp Không Áp Dụng Hoàn Tiền">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Sản phẩm số cá nhân hóa đã kích hoạt thành công:</b> Vì thiệp điện tử 3D được chính bạn thiết kế, xem
            trước nội dung và hệ thống tự động mở khóa đường dẫn ngay lập tức sau khi thanh toán VietQR thành công,
            chúng tôi không áp dụng hoàn tiền với lý do thay đổi ý định, không còn nhu cầu tặng quà hoặc tự nhập sai
            thông tin cá nhân sau khi link đã hoạt động bình thường.
          </li>
          <li>
            <b>Tự chỉnh sửa miễn phí:</b> Trường hợp bạn lỡ gõ sai chính tả lời chúc hoặc muốn đổi ảnh sau khi đã
            mở khóa, bạn có thể tự chỉnh sửa miễn phí tối đa 03 lần bằng đường dẫn quản lý được cấp sau khi thanh toán
            (trong thời hạn gói). Nếu làm mất đường dẫn quản lý hoặc gặp khó khăn, vui lòng liên hệ CSKH để được hỗ
            trợ.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Thời Hạn & Quy Trình Yêu Cầu Hoàn Tiền">
        <p style={{ margin: 0 }}>
          Để được hỗ trợ hoàn tiền đối với các đơn hàng đủ điều kiện tại Mục 3, bạn vui lòng gửi yêu cầu trong vòng{' '}
          <b>07 ngày</b> kể từ thời điểm thanh toán theo 4 bước sau:
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Bước 1 – Liên hệ hỗ trợ:</b> Gửi yêu cầu qua mục Gửi phiếu khiếu nại ở chân trang website, email{' '}
            <b>{LEGAL_INFO.email}</b> hoặc hotline CSKH <b>{LEGAL_INFO.hotline}</b>.
          </li>
          <li>
            <b>Bước 2 – Cung cấp thông tin đơn hàng:</b> Ghi rõ Mã đơn hàng (<code>LOVE...</code>), thời gian chuyển
            khoản và lý do chi tiết cần hoàn tiền.
          </li>
          <li>
            <b>Bước 3 – Gửi tài liệu đối soát:</b> Đính kèm ảnh chụp biên lai chuyển khoản thành công và ảnh chụp màn
            hình lỗi hiển thị (nếu có).
          </li>
          <li>
            <b>Bước 4 – Xác minh và phản hồi:</b> Bộ phận kỹ thuật tiếp nhận, đối soát giao dịch và phản hồi kết quả xử
            lý trong giờ hành chính (tối đa không quá 01 ngày làm việc).
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="6. Phương Thức & Thời Gian Hoàn Tiền">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Phương thức hoàn tiền:</b> Tiền được hoàn trả trực tiếp qua hình thức chuyển khoản ngân hàng về đúng số
            tài khoản ngân hàng bạn đã sử dụng để thanh toán VietQR ban đầu (trường hợp tài khoản cũ không còn hoạt
            động, hai bên sẽ xác minh và thống nhất tài khoản nhận thay thế).
          </li>
          <li>
            <b>Thời gian xử lý:</b> Trong vòng 01 – 03 ngày làm việc kể từ khi yêu cầu hoàn tiền được xác nhận hợp lệ.
            Sau khi hoàn tiền thành công, đường dẫn quà tặng của đơn hàng đó sẽ tự động bị vô hiệu hóa trên hệ thống.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="7. Thay Đổi Đối Với Chính Sách Này">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Hộ kinh doanh Mon Qua 3D có thể cập nhật chính sách này theo tình hình vận hành thực tế.
            Mọi thay đổi sẽ được công bố công khai trên trang này kèm ngày cập nhật và chỉ áp dụng cho các đơn hàng phát
            sinh sau thời điểm cập nhật.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
