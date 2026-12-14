import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách đổi trả và hoàn tiền | Món Quà 3D',
  description:
    'Chính sách đổi trả, chỉnh sửa và hoàn tiền 100% đối với sản phẩm số thiệp điện tử 3D cá nhân hóa tại Món Quà 3D.'
};

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách đổi trả và hoàn tiền"
      subtitle="Cập nhật lần cuối: 14/12/2026"
      activePath="/chinh-sach-doi-tra-hoan-tien"
    >
      <LegalSection heading="Thông Báo Quan Trọng">
        <p style={{ margin: 0 }}>
          Chính sách này quy định rõ các điều kiện, quy trình đổi trả, chỉnh sửa và hoàn tiền đối với các sản phẩm số
          trên website Món Quà 3D, được vận hành bởi <b>{LEGAL_INFO.hkdName}</b>. Vui lòng đọc kỹ trước khi thực hiện
          thanh toán đơn hàng.
        </p>
      </LegalSection>

      <LegalSection heading="1. Điều Kiện Được Hoàn Tiền 100%">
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

      <LegalSection heading="2. Các Trường Hợp Không Áp Dụng Đổi Trả / Hoàn Tiền">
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

      <LegalSection heading="3. Thời Hạn & Quy Trình Yêu Cầu Hoàn Tiền">
        <p style={{ margin: 0 }}>
          Để được hỗ trợ hoàn tiền đối với các đơn hàng đủ điều kiện tại Mục 1, bạn vui lòng gửi yêu cầu trong vòng{' '}
          <b>07 ngày</b> kể từ thời điểm thanh toán theo 4 bước sau:
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Bước 1 – Liên hệ hỗ trợ:</b> Gửi yêu cầu qua mục Gửi phiếu khiếu nại ở chân trang website, email{' '}
            <b>{LEGAL_INFO.email}</b> hoặc Zalo CSKH <b>{LEGAL_INFO.hotline}</b>.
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

      <LegalSection heading="4. Phương Thức & Thời Gian Hoàn Tiền">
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

      <LegalSection heading="5. Thay Đổi Đối Với Chính Sách Này">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Hộ kinh doanh Mon Qua 3D có thể cập nhật Chính sách đổi trả và hoàn tiền theo tình hình vận hành thực tế.
            Mọi thay đổi sẽ được công bố công khai trên trang này kèm ngày cập nhật và chỉ áp dụng cho các đơn hàng phát
            sinh sau thời điểm cập nhật.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
