import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Hình thức hỗ trợ trực tuyến | Món Quà 3D',
  description: 'Các kênh hỗ trợ trực tuyến: hotline/Zalo, email, phiếu khiếu nại và công cụ tự tra cứu đơn hàng.'
};

const LIST_STYLE = { margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' };

export default function OnlineSupportPage() {
  return (
    <LegalPageLayout
      title="Hình thức hỗ trợ trực tuyến"
      subtitle={`Các kênh hỗ trợ khách hàng của ${LEGAL_INFO.hkdName}`}
      activePath="/ho-tro-truc-tuyen"
    >
      <LegalSection heading="1. Kênh liên hệ trực tiếp">
        <ul style={LIST_STYLE}>
          <li>
            <b>Hotline / Zalo CSKH:</b> {LEGAL_INFO.hotline}.
          </li>
          <li>
            <b>Email:</b> {LEGAL_INFO.email}.
          </li>
          <li>
            <b>Giờ trực hỗ trợ:</b> {LEGAL_INFO.supportHours}. Tin nhắn ngoài giờ được phản hồi vào đầu ngày làm việc
            kế tiếp.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. Công cụ trực tuyến trên website (24/7)">
        <ul style={LIST_STYLE}>
          <li>
            <b>Phiếu khiếu nại trực tuyến:</b> Gửi phản ánh, yêu cầu kèm mã đơn hàng và ảnh chụp tại{' '}
            <a href="/ho-tro?tab=form" style={{ color: '#f9a8d4' }}>
              Trung tâm hỗ trợ
            </a>
            .
          </li>
          <li>
            <b>Tra cứu đơn &amp; tự quản lý thiệp:</b> Nhập mã đơn hàng (<code>LOVE...</code>) để nhận lại link quà
            tặng; nhập thêm mã bảo mật để tự chỉnh sửa hoặc xóa thiệp tại{' '}
            <a href="/ho-tro?tab=lookup" style={{ color: '#f9a8d4' }}>
              Tra cứu đơn
            </a>
            .
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Thời hạn phản hồi">
        <ul style={LIST_STYLE}>
          <li>
            Thời hạn phản hồi và xử lý theo từng loại sự cố được quy định tại{' '}
            <a href="/chinh-sach-giai-quyet-khieu-nai" style={{ color: '#f9a8d4' }}>
              Chính sách tiếp nhận và giải quyết khiếu nại
            </a>
            .
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
