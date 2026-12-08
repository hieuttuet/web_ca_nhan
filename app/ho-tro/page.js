import LegalPageLayout from '../../components/LegalPageLayout';
import SupportCenterClient from '../../components/SupportCenterClient';

export const metadata = {
  title: 'Trung tâm Hỗ trợ, Tra cứu đơn & Quản lý thiệp | Món Quà 3D',
  description:
    'Tra cứu lại link quà tặng 3D, nhập mã bảo mật PIN để tự sửa hoặc xóa vĩnh viễn thiệp, hoặc gửi phiếu khiếu nại trực tuyến.'
};

export default function SupportPage() {
  return (
    <LegalPageLayout
      title="Trung tâm Hỗ trợ & Tra cứu đơn hàng"
      subtitle="Cam kết bảo vệ quyền lợi khách hàng 100% • Tiếp nhận đối soát và phản hồi trong 5 – 15 phút (8h00 – 24h00)."
      activePath="/ho-tro"
    >
      <SupportCenterClient />
    </LegalPageLayout>
  );
}
