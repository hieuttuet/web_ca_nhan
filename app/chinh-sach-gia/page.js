import LegalPageLayout, { LegalSection } from '../../components/LegalPageLayout';
import { LEGAL_INFO } from '../../lib/legal-config';

export const metadata = {
  title: 'Chính sách giá | Món Quà 3D',
  description: 'Quy định về giá niêm yết, phụ phí gói lưu trữ và các khoản phí của sản phẩm số quà tặng 3D cá nhân hóa.'
};

export default function PricePolicyPage() {
  return (
    <LegalPageLayout
      title="Chính sách giá"
      subtitle={`Áp dụng cho dịch vụ tạo thiệp điện tử và quà tặng 3D cá nhân hóa tại ${LEGAL_INFO.domain}`}
      activePath="/chinh-sach-gia"
    >
      <LegalSection heading="Quy định về giá">
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            Giá từng mẫu quà tặng được niêm yết bằng Việt Nam Đồng (VNĐ) và là <b>giá cuối cùng khách hàng phải trả</b>,
            đã bao gồm các loại thuế theo quy định (nếu có).
          </li>
          <li>
            Sản phẩm số nên <b>không phát sinh phí vận chuyển</b> hay phí dịch vụ nào khác ngoài các khoản hiển thị
            trước khi thanh toán.
          </li>
          <li>
            Phụ phí theo gói thời hạn lưu trữ (hiển thị rõ khi chọn gói): Gói 1 tháng +0đ, Gói 6 tháng +20.000đ, Gói 1
            năm +30.000đ, Gói Vĩnh viễn +50.000đ.
          </li>
          <li>Khoản ủng hộ thêm (nếu có) hoàn toàn do khách hàng tự nguyện lựa chọn.</li>
          <li>
            Phí chuyển khoản liên ngân hàng (nếu ngân hàng của khách hàng thu) do khách hàng chịu. Số tiền trên mã QR
            đúng bằng tổng tiền hiển thị trên màn hình thanh toán.
          </li>
        </ul>
      </LegalSection>
    </LegalPageLayout>
  );
}
