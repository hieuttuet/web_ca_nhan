import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách bảo mật thông tin cá nhân | Món Quà 3D',
  description:
    'Chính sách bảo mật thông tin cá nhân, cơ sở xử lý, lưu trữ, công cụ tự xóa dữ liệu và quyền riêng tư theo quy định pháp luật.'
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách bảo mật thông tin cá nhân"
      subtitle="Cập nhật lần cuối: 15/12/2026"
      activePath="/chinh-sach-bao-mat"
    >
      <LegalSection heading="1. Đơn vị thu thập và quản lý thông tin">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <li>
            <b>Đơn vị chủ quản:</b> {LEGAL_INFO.hkdName}
          </li>
          <li>
            <b>Mã số hộ kinh doanh / Mã số thuế:</b> {LEGAL_INFO.taxId}
          </li>
          <li>
            <b>Giấy chứng nhận đăng ký hộ kinh doanh:</b> số {LEGAL_INFO.licenseNumber}, cấp lần đầu ngày{' '}
            {LEGAL_INFO.licenseDate} bởi {LEGAL_INFO.licenseIssuer}
          </li>
          <li>
            <b>Địa chỉ trụ sở:</b> Thôn Lam Hùng, xã Sơn Đông, tỉnh Phú Thọ
          </li>
          <li>
            <b>Người đại diện:</b> {LEGAL_INFO.representative}
          </li>
          <li>
            <b>Điện thoại / Zalo hỗ trợ:</b> {LEGAL_INFO.hotline}
          </li>
          <li>
            <b>Email liên hệ:</b> {LEGAL_INFO.email}
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Dữ liệu chúng tôi thu thập và mục đích sử dụng">
        <p style={{ margin: 0 }}>
          Website Món Quà 3D hoạt động theo cơ chế mua nhanh, không yêu cầu người dùng đăng ký tài khoản. Chúng tôi
          chỉ thu thập các dữ liệu tối thiểu phục vụ việc cung cấp dịch vụ:
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Nội dung cá nhân hóa do bạn tải lên</b> (tên hiển thị, lời chúc, hình ảnh, lựa chọn nhạc nền): Để khởi tạo,
            hiển thị và lưu trữ thiệp điện tử/quà tặng 3D theo yêu cầu của bạn.
          </li>
          <li>
            <b>Dữ liệu đơn hàng và thanh toán</b> (mã đơn hàng <code>LOVE...</code>, sản phẩm đã chọn, số tiền, trạng
            thái giao dịch): Để tự động mở khóa đường dẫn quà tặng, hỗ trợ đối soát, giải quyết khiếu nại, hoàn tiền và
            thực hiện nghĩa vụ kế toán, thuế. Chúng tôi không thu thập hay lưu trữ thông tin thẻ hoặc tài khoản ngân
            hàng của bạn; giao dịch được xử lý qua hệ thống chuyển khoản ngân hàng VietQR.
          </li>
          <li>
            <b>Thông tin liên hệ</b> (Số điện thoại/Zalo, Email): Chỉ thu thập khi bạn chủ động cung cấp trong mục Gửi
            phiếu khiếu nại để nhận phản hồi hỗ trợ kỹ thuật hoặc xử lý hoàn tiền.
          </li>
          <li>
            <b>Dữ liệu kỹ thuật</b> (địa chỉ IP, loại trình duyệt, thiết bị, bộ nhớ đệm cục bộ): Để duy trì ổn định hệ
            thống, bảo mật và ngăn chặn hành vi truy cập trái phép. Ngoài ra, chúng tôi ghi nhận thống kê ẩn danh về lượt xem
            và các bước tạo quà (mã phiên ngẫu nhiên, nguồn truy cập, loại thiết bị; không kèm IP, tên hay nội dung quà) để
            cải thiện sản phẩm. Dữ liệu này được tự động xóa sau 180 ngày.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Cơ sở xử lý, phạm vi sử dụng và lưu trữ dữ liệu">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Sự đồng ý tự nguyện:</b> Việc xử lý dữ liệu dựa trên sự tự nguyện đồng ý của bạn khi chủ động nhập nội
            dung tạo quà và xác nhận thanh toán. Chúng tôi cam kết không bán, trao đổi hoặc chia sẻ dữ liệu và hình ảnh
            của bạn cho bất kỳ bên thứ ba nào vì mục đích thương mại, trừ trường hợp có yêu cầu hợp pháp từ cơ quan nhà
            nước có thẩm quyền.
          </li>
          <li>
            <b>Hạ tầng lưu trữ:</b> Dữ liệu website và nội dung quà tặng được lưu trữ trên hạ tầng điện toán đám mây
            (Vercel – lưu trữ website; Supabase – cơ sở dữ liệu và lưu trữ hình ảnh) có đặt máy chủ tại nước ngoài. Bằng việc sử dụng dịch vụ, bạn
            đồng ý việc dữ liệu được truyền tải và lưu trữ trên hạ tầng này. Chúng tôi chỉ chuyển dữ liệu ra nước ngoài
            trong phạm vi cần thiết để vận hành dịch vụ, chỉ hợp tác với các nhà cung cấp đáp ứng tiêu chuẩn bảo mật và
            tuân thủ quy định về chuyển dữ liệu cá nhân xuyên biên giới theo Luật Bảo vệ dữ liệu cá nhân số
            91/2025/QH15.
          </li>
          <li>
            <b>Người được tiếp cận dữ liệu:</b> Chủ hộ kinh doanh (người trực tiếp vận hành website); các nhà cung cấp
            hạ tầng xử lý dữ liệu thay mặt chúng tôi gồm Vercel (lưu trữ website), Supabase (cơ sở dữ liệu, lưu trữ hình
            ảnh) và SePay (nhận thông báo giao dịch chuyển khoản để xác nhận đơn hàng); cơ quan nhà nước có thẩm quyền
            khi có yêu cầu hợp pháp. Ngoài ra, bất kỳ ai có đường link hoặc mã QR quà tặng đều xem được nội dung quà.
          </li>
          <li>
            <b>Thời gian lưu trữ:</b> Nội dung thiệp 3D (hình ảnh, lời chúc) được lưu trữ theo đúng gói thời hạn bạn
            lựa chọn khi thanh toán (30 ngày, 180 ngày, 365 ngày hoặc vĩnh viễn) hoặc cho đến khi bạn chủ động xóa dữ
            liệu trên hệ thống. Dữ liệu giao dịch thanh toán và phiếu khiếu nại được lưu trữ tối thiểu 12 tháng (hoặc
            theo thời hạn luật kế toán, thuế quy định).
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. Quyền của bạn và công cụ tự quản lý, xóa dữ liệu">
        <p style={{ margin: 0 }}>
          Theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, bạn có quyền được biết, truy cập, chỉnh sửa, rút lại sự đồng
          ý và yêu cầu xóa dữ liệu cá nhân của mình:
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Công cụ tự xóa dữ liệu tức thì (24/7):</b> Ngay sau khi thanh toán thành công, hệ thống cấp cho bạn Mã
            đơn hàng (<code>LOVE...</code>) kèm Mã bảo mật quản lý (PIN 8 ký tự). Bạn có thể truy cập mục{' '}
            <b>&ldquo;Tra cứu đơn &amp; Quản lý/Xóa thiệp&rdquo;</b> trên website, nhập đồng thời hai mã này để xóa vĩnh
            viễn toàn bộ hình ảnh và nội dung lời chúc khỏi cơ sở dữ liệu ngay lập tức.
          </li>
          <li>
            <b>Yêu cầu hỗ trợ qua CSKH:</b> Trường hợp làm mất mã bảo mật hoặc cần hỗ trợ chỉnh sửa/xóa dữ liệu, bạn vui
            lòng gửi yêu cầu kèm ảnh chụp biên lai giao dịch qua mục Gửi phiếu khiếu nại, email{' '}
            <b>{LEGAL_INFO.email}</b> hoặc Zalo <b>{LEGAL_INFO.hotline}</b>. Thời hạn xử lý của chúng tôi tuân thủ Nghị
            định 356/2025/NĐ-CP (xác nhận tiếp nhận trong 02 ngày làm việc; xử lý chỉnh sửa trong 10 ngày; hoàn tất xóa
            dữ liệu tối đa không quá 20 ngày).
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Lưu ý về hình ảnh tải lên, dữ liệu nhạy cảm và quyền riêng tư của trẻ em">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Tính công khai của đường dẫn:</b> Sản phẩm thiệp 3D sau khi tạo có thể được xem bởi bất kỳ ai sở hữu
            đường liên kết hoặc mã QR. Bạn vui lòng cân nhắc kỹ trước khi tải lên hình ảnh riêng tư hoặc chứa dữ liệu
            nhạy cảm (sức khỏe, tôn giáo, thông tin định danh cá nhân) và đảm bảo đã có sự đồng ý của những người xuất
            hiện trong ảnh.
          </li>
          <li>
            <b>Quyền riêng tư của trẻ em:</b> Dịch vụ không hướng tới người dưới 16 tuổi tự ý giao dịch nếu không có sự
            giám sát của cha, mẹ hoặc người giám hộ. Khi tải lên hình ảnh có trẻ em, người dùng phải có sự đồng ý của
            cha, mẹ/người giám hộ và của chính trẻ em từ đủ 07 tuổi trở lên theo quy định pháp luật. Nếu phát hiện hình
            ảnh của trẻ em bị đăng tải trái phép, phụ huynh vui lòng liên hệ <b>{LEGAL_INFO.email}</b> hoặc Zalo{' '}
            <b>{LEGAL_INFO.hotline}</b> để chúng tôi gỡ bỏ và xóa dữ liệu trong vòng 72 giờ làm việc.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="6. Cookie và lưu trữ trên trình duyệt">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <b>Không dùng cookie quảng cáo hay theo dõi:</b> Website không sử dụng cookie và không gắn công cụ phân tích
            hoặc quảng cáo của bên thứ ba (như Google Analytics, TikTok Pixel, Facebook Pixel).
          </li>
          <li>
            <b>Lưu trữ cục bộ cần thiết cho dịch vụ:</b> Trình duyệt của bạn lưu (bằng <code>localStorage</code> /{' '}
            <code>sessionStorage</code>) đơn hàng đang chờ thanh toán, danh sách quà bạn đã tạo (mã đơn, tên hiển thị,
            mã bảo mật quản lý) để bạn tìm lại và quản lý quà, cảm nhận/ý tưởng bạn vừa gửi và lựa chọn danh mục đang xem. Dữ liệu này nằm trên thiết
            bị của bạn, không gửi cho bên nào khác; bạn có thể xóa bất kỳ lúc nào bằng chức năng xóa dữ liệu duyệt web
            của trình duyệt (khi đó danh sách quà đã lưu trên máy sẽ mất, quà vẫn mở được bằng đường link).
          </li>
          <li>
            <b>Thống kê ẩn danh:</b> Mã phiên ngẫu nhiên dùng cho thống kê lượt xem (mục 2) chỉ tồn tại trong thẻ trình
            duyệt đang mở và tự mất khi bạn đóng thẻ, không dùng để nhận diện cá nhân.
          </li>
          <li>
            Nếu sau này website sử dụng cookie hoặc công cụ phân tích, quảng cáo của bên thứ ba, chúng tôi sẽ cập nhật
            chính sách này và chỉ kích hoạt các công cụ đó sau khi bạn đồng ý.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="7. Cam kết bảo mật và thay đổi chính sách">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Chúng tôi áp dụng giao thức mã hóa kết nối (HTTPS) và kiểm soát truy cập máy chủ chặt chẽ để bảo vệ dữ liệu
            khỏi việc truy cập trái phép. Trường hợp xảy ra sự cố an ninh mạng gây lộ lọt dữ liệu cá nhân, chúng tôi có
            trách nhiệm thông báo cho cơ quan chức năng trong vòng 72 giờ và thông báo kịp thời tới người dùng bị ảnh
            hưởng.
          </li>
          <li>
            Chính sách này có thể được cập nhật để phù hợp với quy định pháp luật mới; mọi thay đổi sẽ được công bố công
            khai trên trang này kèm thời gian cập nhật tương ứng.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
