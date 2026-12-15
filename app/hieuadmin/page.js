'use client';

import { useState, useEffect } from 'react';

const ISSUE_LABELS = {
  NOT_UNLOCKED: 'Đã CK nhưng chưa mở khóa',
  QR_ERROR: 'Lỗi QR / Link không mở được',
  EDIT_CONTENT: 'Cần sửa tên / lời chúc / ảnh',
  OTHER: 'Vấn đề khác'
};

const IDEA_STATUS_LABELS = {
  NEW: 'Mới gửi',
  PLANNED: 'Đang làm',
  DONE: 'Đã ra mắt'
};

const FUNNEL_STEPS = [
  { key: 'home_view', label: 'Vào trang chủ' },
  { key: 'view', label: 'Xem mẫu' },
  { key: 'customize', label: 'Mở tùy chỉnh' },
  { key: 'checkout', label: 'Bấm Tạo QR' },
  { key: 'order', label: 'Tạo đơn' },
  { key: 'paid', label: 'Đã thanh toán' }
];

const FUNNEL_RANGES = [
  { days: 1, label: 'Hôm nay' },
  { days: 7, label: '7 ngày' },
  { days: 30, label: '30 ngày' },
  { days: 90, label: '90 ngày' }
];

const SOURCE_LABELS = {
  tiktok: 'TikTok',
  facebook: 'Facebook / Messenger',
  zalo: 'Zalo',
  search: 'Google / tìm kiếm',
  direct: 'Gõ link / không rõ',
  other: 'Khác'
};

function formatPercent(part, whole) {
  if (!whole) return '–';
  const v = (part / whole) * 100;
  return `${v >= 10 ? v.toFixed(0) : v.toFixed(1)}%`;
}

const btnBase = {
  padding: '6px 11px',
  borderRadius: 8,
  fontSize: '0.78rem',
  cursor: 'pointer',
  fontWeight: 600
};

export default function HieuAdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('orders');

  // Shared auth & status
  const [adminKey, setAdminKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState('');

  // Tab 1: Orders
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [paidCount, setPaidCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalTipAmount, setTotalTipAmount] = useState(0);
  const [packageRevenue, setPackageRevenue] = useState(0);
  const [tipOrderCount, setTipOrderCount] = useState(0);
  const [planStats, setPlanStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [cleanupDays, setCleanupDays] = useState(5);
  const [cleaning, setCleaning] = useState(false);
  const [cleanupMsg, setCleanupMsg] = useState('');

  // Tab 2: Complaints
  const [complaints, setComplaints] = useState([]);
  const [complaintFilter, setComplaintFilter] = useState('');
  const [loadingComplaints, setLoadingComplaints] = useState(false);

  // Tab 3: Reviews
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Tab 4: Feature Ideas
  const [ideas, setIdeas] = useState([]);
  const [loadingIdeas, setLoadingIdeas] = useState(false);

  // Phễu bán hàng
  const [funnel, setFunnel] = useState(null);
  const [funnelDays, setFunnelDays] = useState(7);
  const [loadingFunnel, setLoadingFunnel] = useState(false);
  const [funnelError, setFunnelError] = useState('');

  // --- Giá mẫu ---
  const [priceRows, setPriceRows] = useState([]);
  const [priceDrafts, setPriceDrafts] = useState({});
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [savingPriceId, setSavingPriceId] = useState('');

  async function loadOrders({
    nextPage = page,
    nextSize = pageSize,
    nextStatus = statusFilter,
    nextQuery = query,
    nextKey = adminKey
  } = {}) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('page', String(nextPage));
      params.set('pageSize', String(nextSize));
      if (nextStatus) params.set('status', nextStatus);
      if (nextQuery) params.set('q', nextQuery);

      const res = await fetch(`/api/admin/orders?${params.toString()}`, {
        headers: { 'x-admin-key': nextKey }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được danh sách đơn');

      setOrders(data.orders || []);
      setPage(data.page || nextPage);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 1);
      setPaidCount(data.paidCount || 0);
      setTotalRevenue(data.totalRevenue || 0);
      setTotalTipAmount(data.totalTipAmount || 0);
      setPackageRevenue(data.packageRevenue || 0);
      setTipOrderCount(data.tipOrderCount || 0);
      setPlanStats(Array.isArray(data.planStats) ? data.planStats : []);
    } catch (err) {
      setOrders([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadComplaints(nextKey = adminKey, nextFilter = complaintFilter) {
    setLoadingComplaints(true);
    try {
      const qs = nextFilter ? `?status=${encodeURIComponent(nextFilter)}` : '';
      const res = await fetch(`/api/admin/complaints${qs}`, {
        headers: { 'x-admin-key': nextKey }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được danh sách khiếu nại');
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingComplaints(false);
    }
  }

  async function loadReviews(nextKey = adminKey) {
    setLoadingReviews(true);
    try {
      const res = await fetch('/api/admin/reviews', {
        headers: { 'x-admin-key': nextKey }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được danh sách cảm nhận');
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingReviews(false);
    }
  }

  async function loadIdeas(nextKey = adminKey) {
    setLoadingIdeas(true);
    try {
      const res = await fetch('/api/ideas', {
        headers: { 'x-admin-key': nextKey }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được danh sách ý tưởng');
      setIdeas(data.ideas || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingIdeas(false);
    }
  }

  async function loadFunnel(nextKey = adminKey, nextDays = funnelDays) {
    setLoadingFunnel(true);
    setFunnelError('');
    try {
      const res = await fetch(`/api/admin/funnel?days=${nextDays}`, {
        headers: { 'x-admin-key': nextKey }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Không thể tải thống kê phễu.');
      setFunnel(data);
    } catch (err) {
      setFunnelError(err.message);
    } finally {
      setLoadingFunnel(false);
    }
  }

  async function loadPrices(nextKey = adminKey) {
    setLoadingPrices(true);
    try {
      const res = await fetch('/api/admin/template-prices', {
        headers: { 'x-admin-key': nextKey }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được bảng giá mẫu');
      const rows = data.templates || [];
      setPriceRows(rows);
      setPriceDrafts(
        Object.fromEntries(rows.map((r) => [r.id, { price: String(r.price || ''), oldPrice: String(r.oldPrice || '') }]))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingPrices(false);
    }
  }

  function updatePriceDraft(id, field, value) {
    setPriceDrafts((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value.replace(/\D/g, '') } }));
  }

  async function saveTemplatePrice(row) {
    const draft = priceDrafts[row.id] || {};
    setSavingPriceId(row.id);
    try {
      const res = await fetch('/api/admin/template-prices', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({ templateId: row.id, price: Number(draft.price), oldPrice: Number(draft.oldPrice) || null })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lưu giá thất bại');
      await loadPrices(adminKey);
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingPriceId('');
    }
  }

  async function resetTemplatePrice(row) {
    if (!window.confirm(`Đưa "${row.title}" về giá mặc định ${Number(row.defaultPrice).toLocaleString('vi-VN')}đ?`)) return;
    setSavingPriceId(row.id);
    try {
      const res = await fetch(`/api/admin/template-prices?templateId=${encodeURIComponent(row.id)}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Đặt lại giá thất bại');
      await loadPrices(adminKey);
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingPriceId('');
    }
  }

  function changeFunnelRange(days) {
    setFunnelDays(days);
    loadFunnel(adminKey, days);
  }

  function loadAllSections(nextKey = adminKey) {
    loadOrders({ nextPage: 1, nextKey });
    loadComplaints(nextKey, complaintFilter);
    loadReviews(nextKey);
    loadIdeas(nextKey);
    loadFunnel(nextKey);
    loadPrices(nextKey);
  }

  useEffect(() => {
    const saved = localStorage.getItem('hieuadmin_key') || sessionStorage.getItem('admin_key') || '';
    setAdminKey(saved);
    if (saved) {
      loadAllSections(saved);
    } else {
      setError('Vui lòng nhập mật khẩu Admin (SEPAY_API_KEY) ở khung bên trên rồi bấm Mở khóa.');
    }
  }, []);

  function handleUnlockSubmit(e) {
    e.preventDefault();
    const clean = adminKey.trim();
    localStorage.setItem('hieuadmin_key', clean);
    sessionStorage.setItem('admin_key', clean);
    loadAllSections(clean);
  }

  async function markOrderPaid(orderCode) {
    if (!confirm(`Xác nhận mở khóa (PAID) cho đơn ${orderCode}?`)) return;
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({ orderCode, status: 'PAID' })
      });
      if (res.ok) loadOrders({ nextPage: page });
    } catch (_) {}
  }

  async function deleteOrderContent(orderCode) {
    if (
      !confirm(
        `Xóa vĩnh viễn toàn bộ ẢNH trên Storage và THÔNG TIN CÁ NHÂN (tên, lời chúc) của đơn ${orderCode}?\n\nDoanh thu thống kê vẫn được giữ nguyên. Hành động này không thể hoàn tác.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/orders?orderCode=${encodeURIComponent(orderCode)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({ orderCode })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        alert(`Đã xóa sạch nội dung & ${data.deletedFiles || 0} file ảnh của đơn ${orderCode}.`);
        loadOrders({ nextPage: page });
      } else {
        alert(data.error || 'Không thể xóa dữ liệu đơn hàng.');
      }
    } catch (_) {
      alert('Lỗi kết nối khi xóa dữ liệu đơn hàng.');
    }
  }

  async function toggleComplaintStatus(item) {
    const nextStatus = item.status === 'RESOLVED' ? 'PENDING' : 'RESOLVED';
    const res = await fetch('/api/admin/complaints', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
      body: JSON.stringify({ id: item.id, status: nextStatus })
    });
    if (res.ok) {
      setComplaints((prev) => prev.map((c) => (c.id === item.id ? { ...c, status: nextStatus } : c)));
    }
  }

  async function deleteComplaint(item) {
    if (!confirm(`Xóa phiếu khiếu nại ${item.complaint_code}?`)) return;
    const res = await fetch(`/api/admin/complaints?id=${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey }
    });
    if (res.ok) {
      setComplaints((prev) => prev.filter((c) => c.id !== item.id));
    }
  }

  async function toggleReviewVisibility(rev) {
    const nextVis = !rev.is_visible;
    const res = await fetch('/api/admin/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
      body: JSON.stringify({ id: rev.id, is_visible: nextVis })
    });
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r.id === rev.id ? { ...r, is_visible: nextVis } : r)));
    }
  }

  async function deleteReview(rev) {
    if (!confirm(`Xóa vĩnh viễn cảm nhận của "${rev.author_name}"?`)) return;
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(rev.id)}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey }
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== rev.id));
    }
  }

  async function changeIdeaStatus(idea, nextStatus) {
    const res = await fetch('/api/ideas', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
      body: JSON.stringify({ id: idea.id, status: nextStatus })
    });
    if (res.ok) {
      setIdeas((prev) => prev.map((it) => (it.id === idea.id ? { ...it, status: nextStatus } : it)));
    }
  }

  async function deleteIdea(idea) {
    if (!confirm('Xóa ý tưởng này khỏi danh sách?')) return;
    const res = await fetch(`/api/ideas?id=${encodeURIComponent(idea.id)}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey }
    });
    if (res.ok) {
      setIdeas((prev) => prev.filter((it) => it.id !== idea.id));
    }
  }

  function copyShortLink(code) {
    const url = `${window.location.origin}/q/${code}`;
    navigator.clipboard.writeText(url);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 1800);
  }

  function goToPage(targetPage) {
    const p = Math.max(1, Math.min(totalPages, targetPage));
    setPage(p);
    loadOrders({ nextPage: p });
  }

  async function handleCleanupPending() {
    if (
      !confirm(
        `Dọn toàn bộ đơn PENDING quá ${cleanupDays} ngày VÀ xóa ảnh Storage của đơn PAID đã hết hạn quá 7 ngày (giữ nguyên doanh thu)?`
      )
    ) {
      return;
    }
    setCleaning(true);
    setCleanupMsg('');
    try {
      const res = await fetch('/api/cleanup-pending', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({ days: cleanupDays, graceDays: 7, includePaid: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Dọn đơn thất bại');
      const paidNote = data.paidCleanupSkipped
        ? ' • (Chưa thêm cột expires_at nên bỏ qua dọn đơn PAID hết hạn)'
        : ` • Đã dọn ảnh ${data.cleanedPaidOrders || 0} đơn PAID hết hạn (${data.deletedPaidFiles || 0} ảnh)`;
      setCleanupMsg(
        `🧹 Đã xóa ${data.deletedOrders || 0} đơn PENDING quá ${data.days || cleanupDays} ngày (${data.deletedPendingFiles ?? data.deletedFiles ?? 0} ảnh)${paidNote}.`
      );
      loadOrders({ nextPage: 1 });
    } catch (err) {
      setCleanupMsg('⚠️ ' + err.message);
    } finally {
      setCleaning(false);
    }
  }

  const pendingComplaintsCount = complaints.filter((c) => c.status !== 'RESOLVED').length;

  const tabs = [
    { id: 'orders', label: '📦 Đơn hàng', count: totalCount },
    { id: 'funnel', label: '📈 Phễu bán hàng', count: funnel ? funnel.totals.paid : 0 },
    { id: 'complaints', label: '🛡️ Khiếu nại', count: pendingComplaintsCount || complaints.length, highlight: pendingComplaintsCount > 0 },
    { id: 'reviews', label: '⭐ Cảm nhận', count: reviews.length },
    { id: 'prices', label: '💰 Giá mẫu', count: priceRows.filter((r) => r.custom).length },
    { id: 'ideas', label: '💡 Ý tưởng đóng góp', count: ideas.length }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#0c0608', color: '#fffbeb', padding: '24px 16px' }}>
      <div style={{ maxWidth: 1140, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#fef08a' }}>🛠️ Quản Trị Hệ Thống Quà 3D (/hieuadmin)</h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#fde68a', opacity: 0.85 }}>
              Quản lý đơn hàng, xử lý khiếu nại, kiểm duyệt cảm nhận &amp; tiếp nhận ý tưởng đóng góp.
            </p>
          </div>
          <a
            href="/"
            style={{
              padding: '9px 16px',
              borderRadius: 999,
              border: '1px solid rgba(251,191,36,0.45)',
              color: '#fef08a',
              textDecoration: 'none',
              fontSize: '0.84rem',
              fontWeight: 600
            }}
          >
            ← Về Trang Chủ
          </a>
        </div>

        {/* 1. KHUNG NHẬP PASSWORD Ở TRÊN CÙNG */}
        <form
          onSubmit={handleUnlockSubmit}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            padding: '14px 16px',
            borderRadius: 16,
            background: 'linear-gradient(135deg, rgba(185,28,28,0.22), rgba(217,119,6,0.16))',
            border: '1.5px solid rgba(251,191,36,0.5)',
            marginBottom: 16
          }}
        >
          <span style={{ fontWeight: 700, color: '#fde047', fontSize: '0.9rem' }}>
            🔐 Mật khẩu Admin (SEPAY_API_KEY):
          </span>
          <input
            type={showKey ? 'text' : 'password'}
            placeholder="Dán SEPAY_API_KEY vào đây..."
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            style={{
              flex: '1 1 240px',
              padding: '10px 14px',
              borderRadius: 10,
              border: '1px solid rgba(251,191,36,0.45)',
              background: 'rgba(10,4,6,0.85)',
              color: '#fffbeb',
              fontSize: '0.88rem'
            }}
          />
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            style={{
              padding: '10px 13px',
              borderRadius: 10,
              border: '1px solid rgba(251,191,36,0.35)',
              background: 'rgba(255,255,255,0.06)',
              color: '#fde68a',
              cursor: 'pointer',
              fontSize: '0.82rem'
            }}
          >
            {showKey ? '🙈 Ẩn' : '👁️ Hiện'}
          </button>
          <button
            type="submit"
            style={{
              padding: '10px 20px',
              borderRadius: 10,
              border: '1.5px solid #fde047',
              background: 'linear-gradient(135deg, #b91c1c, #d97706)',
              color: '#fffbeb',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.88rem'
            }}
          >
            🔓 Mở khóa &amp; Tải dữ liệu
          </button>
        </form>

        {/* THANH CHUYỂN TAB */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 16px',
                  borderRadius: 12,
                  border: isActive ? '1.5px solid #fde047' : '1px solid rgba(251,191,36,0.28)',
                  background: isActive ? 'linear-gradient(135deg, rgba(185,28,28,0.42), rgba(217,119,6,0.32))' : 'rgba(255,255,255,0.04)',
                  color: isActive ? '#fef08a' : '#fde68a',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  cursor: 'pointer'
                }}
              >
                <span>{tab.label}</span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 999,
                    fontSize: '0.74rem',
                    background: tab.highlight ? '#ef4444' : 'rgba(255,255,255,0.12)',
                    color: '#fff'
                  }}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {error && (
          <div style={{ padding: 12, borderRadius: 12, background: 'rgba(239,68,68,0.18)', border: '1px solid #ef4444', color: '#fca5a5', marginBottom: 16 }}>
            ⚠️ {error}
          </div>
        )}

        {/* ==================== TAB 1: ĐƠN HÀNG ==================== */}
        {activeTab === 'orders' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 14 }}>
              <div style={{ padding: 16, borderRadius: 16, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(251,191,36,0.25)' }}>
                <div style={{ fontSize: '0.78rem', color: '#fde68a' }}>Tổng số đơn (khớp lọc)</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{totalCount}</div>
              </div>
              <div style={{ padding: 16, borderRadius: 16, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.35)' }}>
                <div style={{ fontSize: '0.78rem', color: '#6ee7b7' }}>Tổng đơn PAID toàn hệ thống</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#6ee7b7' }}>{paidCount}</div>
              </div>
              <div style={{ padding: 16, borderRadius: 16, background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.38)' }}>
                <div style={{ fontSize: '0.78rem', color: '#fde047' }}>Tổng doanh thu (PAID)</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#fde047' }}>
                  {totalRevenue.toLocaleString('vi-VN')}đ
                </div>
                <div style={{ fontSize: '0.72rem', color: '#fde68a', opacity: 0.85, marginTop: 2 }}>
                  Tiền gói: {packageRevenue.toLocaleString('vi-VN')}đ
                </div>
              </div>
              <div style={{ padding: 16, borderRadius: 16, background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(251,113,133,0.4)' }}>
                <div style={{ fontSize: '0.78rem', color: '#fda4af' }}>🧊 Tổng tiền Tip trà đá (PAID)</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#fda4af' }}>
                  {totalTipAmount.toLocaleString('vi-VN')}đ
                </div>
                <div style={{ fontSize: '0.72rem', color: '#fecdd3', opacity: 0.88, marginTop: 2 }}>
                  {tipOrderCount} đơn có tip
                </div>
              </div>
            </div>

            {planStats.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10, marginBottom: 16 }}>
                {planStats.map((ps) => {
                  const pct = paidCount > 0 ? Math.round((ps.count / paidCount) * 100) : 0;
                  return (
                    <div
                      key={ps.id}
                      style={{
                        padding: '11px 13px',
                        borderRadius: 14,
                        background: 'rgba(255,255,255,0.035)',
                        border: '1px solid rgba(251,191,36,0.2)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <strong style={{ fontSize: '0.82rem', color: '#fef08a' }}>{ps.name}</strong>
                        <span style={{ fontSize: '0.73rem', color: '#6ee7b7', fontWeight: 700 }}>
                          {ps.count} đơn ({pct}%)
                        </span>
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fde047' }}>
                        {Number(ps.revenue || 0).toLocaleString('vi-VN')}đ
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#fda4af', marginTop: 1 }}>
                        Tip: {Number(ps.tip || 0).toLocaleString('vi-VN')}đ
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <input
                type="text"
                placeholder="Tìm mã LOVE..., tên người nhận/gửi..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadOrders({ nextPage: 1, nextQuery: query })}
                style={{
                  flex: '1 1 240px',
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: '1px solid rgba(251,191,36,0.35)',
                  background: 'rgba(255,255,255,0.05)',
                  color: '#fffbeb'
                }}
              />
              <select
                value={statusFilter}
                onChange={(e) => {
                  const st = e.target.value;
                  setStatusFilter(st);
                  loadOrders({ nextPage: 1, nextStatus: st });
                }}
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: '1px solid rgba(251,191,36,0.35)',
                  background: '#1a0c10',
                  color: '#fef08a'
                }}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="PAID">✅ Đã thanh toán (PAID)</option>
                <option value="PENDING">⏳ Chờ thanh toán (PENDING)</option>
              </select>
              <select
                value={pageSize}
                onChange={(e) => {
                  const sz = Number(e.target.value);
                  setPageSize(sz);
                  loadOrders({ nextPage: 1, nextSize: sz });
                }}
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: '1px solid rgba(251,191,36,0.35)',
                  background: '#1a0c10',
                  color: '#fef08a'
                }}
              >
                <option value={20}>20 đơn / trang</option>
                <option value={50}>50 đơn / trang</option>
                <option value={100}>100 đơn / trang</option>
              </select>
              <button
                type="button"
                onClick={() => loadOrders({ nextPage: 1 })}
                style={{
                  padding: '10px 18px',
                  borderRadius: 12,
                  border: '1px solid #fde047',
                  background: 'rgba(251,191,36,0.16)',
                  color: '#fef08a',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                🔍 Tìm / Làm mới
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
                <select
                  value={cleanupDays}
                  onChange={(e) => setCleanupDays(Number(e.target.value))}
                  style={{
                    padding: '10px 10px',
                    borderRadius: 12,
                    border: '1px solid rgba(248,113,113,0.45)',
                    background: '#1a0c10',
                    color: '#fca5a5',
                    fontSize: '0.82rem'
                  }}
                >
                  <option value={3}>PENDING &gt; 3 ngày</option>
                  <option value={5}>PENDING &gt; 5 ngày</option>
                  <option value={7}>PENDING &gt; 7 ngày</option>
                </select>
                <button
                  type="button"
                  disabled={cleaning}
                  onClick={handleCleanupPending}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 12,
                    border: '1px solid rgba(248,113,113,0.6)',
                    background: 'rgba(239,68,68,0.18)',
                    color: '#fecaca',
                    fontWeight: 700,
                    cursor: cleaning ? 'wait' : 'pointer',
                    fontSize: '0.82rem'
                  }}
                >
                  {cleaning ? '⏳ Đang dọn...' : '🧹 Dọn đơn rác'}
                </button>
              </div>
            </div>

            {cleanupMsg && (
              <div style={{ padding: 11, borderRadius: 12, background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)', color: '#a7f3d0', marginBottom: 14, fontSize: '0.85rem' }}>
                {cleanupMsg}
              </div>
            )}

            <div style={{ overflowX: 'auto', borderRadius: 16, border: '1px solid rgba(251,191,36,0.28)', background: 'rgba(20,9,12,0.85)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(251,191,36,0.25)', color: '#fde047', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px' }}>Mã đơn</th>
                    <th style={{ padding: '12px 14px' }}>Template</th>
                    <th style={{ padding: '12px 14px' }}>Người gửi ➔ Nhận</th>
                    <th style={{ padding: '12px 14px' }}>Số tiền &amp; Gói</th>
                    <th style={{ padding: '12px 14px' }}>Trạng thái &amp; Hạn</th>
                    <th style={{ padding: '12px 14px' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>
                        ⏳ Đang tải danh sách đơn hàng...
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>
                        Chưa có đơn hàng nào khớp bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    orders.map((ord) => (
                      <tr key={ord.order_code} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <td style={{ padding: '11px 14px', fontWeight: 700, color: '#fef08a' }}>
                          {ord.order_code}
                          <div style={{ fontSize: '0.72rem', color: '#a8a29e', fontWeight: 400 }}>
                            {ord.created_at ? new Date(ord.created_at).toLocaleString('vi-VN') : ''}
                          </div>
                          {ord.terms_accepted_at ? (
                            <div
                              style={{ fontSize: '0.7rem', color: '#6ee7b7', fontWeight: 600, marginTop: 3 }}
                              title="Thời điểm khách tick đồng ý Điều khoản, Chính sách bảo mật & hoàn tiền (giờ server)"
                            >
                              ✅ Đồng ý ĐK: {new Date(ord.terms_accepted_at).toLocaleString('vi-VN')}
                              {ord.terms_version ? ` • v${ord.terms_version}` : ''}
                            </div>
                          ) : (
                            <div style={{ fontSize: '0.7rem', color: '#a8a29e', fontWeight: 400, marginTop: 3 }}>
                              Chưa ghi nhận đồng ý ĐK (đơn cũ)
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '11px 14px', color: '#fde68a' }}>{ord.template_type}</td>
                        <td style={{ padding: '11px 14px' }}>
                          <strong>{ord.sender_name}</strong> ➔ <strong style={{ color: '#fda4af' }}>{ord.receiver_name}</strong>
                          <div style={{ fontSize: '0.76rem', opacity: 0.75 }}>{ord.occasion}</div>
                        </td>
                        <td style={{ padding: '11px 14px', color: '#fde047', fontWeight: 700 }}>
                          {Number(ord.amount || 0).toLocaleString('vi-VN')}đ
                          <div style={{ fontSize: '0.73rem', color: '#fda4af', fontWeight: 600 }}>
                            {ord.plan_name || 'Gói Vĩnh viễn'}
                            {Number(ord.tip_amount) > 0 ? ` • Tip +${Number(ord.tip_amount).toLocaleString('vi-VN')}đ` : ''}
                          </div>
                        </td>
                        <td style={{ padding: '11px 14px' }}>
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: 999,
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background: ord.status === 'PAID' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)',
                              color: ord.status === 'PAID' ? '#6ee7b7' : '#fcd34d'
                            }}
                          >
                            {ord.status}
                          </span>
                          <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: 4 }}>
                            {ord.expires_at
                              ? `Hạn: ${new Date(ord.expires_at).toLocaleDateString('vi-VN')}`
                              : ord.plan_id === 'lifetime'
                              ? 'Vĩnh viễn'
                              : ''}
                            {typeof ord.edits_remaining === 'number' ? ` • Sửa: ${ord.edits_remaining}/3` : ''}
                            {ord.storage_cleaned_at ? ' • 🧹 Đã dọn ảnh' : ''}
                          </div>
                        </td>
                        <td style={{ padding: '11px 14px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => copyShortLink(ord.order_code)}
                            style={{
                              ...btnBase,
                              border: '1px solid rgba(251,191,36,0.45)',
                              background: 'rgba(251,191,36,0.12)',
                              color: '#fef08a'
                            }}
                          >
                            {copiedCode === ord.order_code ? '✓ Đã chép' : '📋 Copy /q/'}
                          </button>
                          <a
                            href={`/q/${ord.order_code}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              ...btnBase,
                              border: '1px solid rgba(255,255,255,0.22)',
                              color: '#fffbeb',
                              textDecoration: 'none'
                            }}
                          >
                            👁️ Xem 3D
                          </a>
                          {ord.status !== 'PAID' && (
                            <button
                              type="button"
                              onClick={() => markOrderPaid(ord.order_code)}
                              style={{
                                ...btnBase,
                                border: '1px solid #10b981',
                                background: 'rgba(16,185,129,0.22)',
                                color: '#6ee7b7',
                                fontWeight: 700
                              }}
                            >
                              ✅ Duyệt PAID
                            </button>
                          )}
                          {ord.payload?._meta?.deletedAt ? (
                            <span
                              style={{
                                ...btnBase,
                                cursor: 'default',
                                border: '1px solid rgba(148,163,184,0.35)',
                                background: 'rgba(148,163,184,0.12)',
                                color: '#94a3b8'
                              }}
                              title={`Đã xóa lúc ${new Date(ord.payload._meta.deletedAt).toLocaleString('vi-VN')}`}
                            >
                              🧹 Đã xóa nội dung
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => deleteOrderContent(ord.order_code)}
                              style={{
                                ...btnBase,
                                border: '1px solid rgba(239,68,68,0.55)',
                                background: 'rgba(239,68,68,0.16)',
                                color: '#fca5a5',
                                fontWeight: 700
                              }}
                              title="Xóa sạch ảnh trên Supabase Storage và xóa tên/lời chúc của đơn này"
                            >
                              🗑️ Xóa nội dung & Ảnh
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginTop: 16,
                padding: '12px 16px',
                borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(251,191,36,0.22)'
              }}
            >
              <div style={{ fontSize: '0.84rem', color: '#fde68a' }}>
                Trang <strong>{page}</strong> / <strong>{totalPages}</strong> • Tổng <strong>{totalCount}</strong> đơn hàng
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" disabled={page <= 1 || loading} onClick={() => goToPage(1)} style={{ padding: '7px 11px', borderRadius: 8, border: '1px solid rgba(251,191,36,0.35)', background: 'rgba(255,255,255,0.06)', color: page <= 1 ? '#6b7280' : '#fef08a', cursor: page <= 1 ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}>« Đầu</button>
                <button type="button" disabled={page <= 1 || loading} onClick={() => goToPage(page - 1)} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid rgba(251,191,36,0.35)', background: 'rgba(255,255,255,0.06)', color: page <= 1 ? '#6b7280' : '#fef08a', cursor: page <= 1 ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}>‹ Trước</button>
                <button type="button" disabled={page >= totalPages || loading} onClick={() => goToPage(page + 1)} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid rgba(251,191,36,0.35)', background: 'rgba(255,255,255,0.06)', color: page >= totalPages ? '#6b7280' : '#fef08a', cursor: page >= totalPages ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}>Sau ›</button>
                <button type="button" disabled={page >= totalPages || loading} onClick={() => goToPage(totalPages)} style={{ padding: '7px 11px', borderRadius: 8, border: '1px solid rgba(251,191,36,0.35)', background: 'rgba(255,255,255,0.06)', color: page >= totalPages ? '#6b7280' : '#fef08a', cursor: page >= totalPages ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}>Cuối »</button>
              </div>
            </div>
          </>
        )}

        {/* ==================== TAB 2: KHIẾU NẠI ==================== */}
        {activeTab === 'complaints' && (
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14, alignItems: 'center' }}>
              <select
                value={complaintFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setComplaintFilter(val);
                  loadComplaints(adminKey, val);
                }}
                style={{ padding: '9px 14px', borderRadius: 12, border: '1px solid rgba(251,191,36,0.35)', background: '#1a0c10', color: '#fef08a' }}
              >
                <option value="">Tất cả khiếu nại</option>
                <option value="PENDING">⏳ Chờ xử lý (PENDING)</option>
                <option value="RESOLVED">✅ Đã xử lý (RESOLVED)</option>
              </select>
              <button
                type="button"
                onClick={() => loadComplaints(adminKey, complaintFilter)}
                style={{ padding: '9px 16px', borderRadius: 12, border: '1px solid #fde047', background: 'rgba(251,191,36,0.16)', color: '#fef08a', fontWeight: 700, cursor: 'pointer' }}
              >
                🔄 Làm mới
              </button>
            </div>

            <div style={{ overflowX: 'auto', borderRadius: 16, border: '1px solid rgba(251,191,36,0.28)', background: 'rgba(20,9,12,0.85)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(251,191,36,0.25)', color: '#fde047', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px' }}>Mã KN / Đơn</th>
                    <th style={{ padding: '12px 14px' }}>Liên hệ (Zalo/SĐT)</th>
                    <th style={{ padding: '12px 14px' }}>Nội dung vấn đề</th>
                    <th style={{ padding: '12px 14px' }}>Bằng chứng</th>
                    <th style={{ padding: '12px 14px' }}>Trạng thái</th>
                    <th style={{ padding: '12px 14px' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingComplaints ? (
                    <tr><td colSpan={6} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>⏳ Đang tải khiếu nại...</td></tr>
                  ) : complaints.length === 0 ? (
                    <tr><td colSpan={6} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>Chưa có phiếu khiếu nại nào.</td></tr>
                  ) : (
                    complaints.map((c) => {
                      const isResolved = c.status === 'RESOLVED';
                      return (
                        <tr key={c.id || c.complaint_code} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                          <td style={{ padding: '11px 14px', fontWeight: 700, color: '#fef08a' }}>
                            {c.complaint_code}
                            {c.order_code && <div style={{ fontSize: '0.76rem', color: '#fda4af' }}>Đơn: {c.order_code}</div>}
                            <div style={{ fontSize: '0.72rem', color: '#a8a29e', fontWeight: 400 }}>
                              {c.created_at ? new Date(c.created_at).toLocaleString('vi-VN') : ''}
                            </div>
                          </td>
                          <td style={{ padding: '11px 14px', fontWeight: 600 }}>{c.contact}</td>
                          <td style={{ padding: '11px 14px', maxWidth: 340 }}>
                            <div style={{ fontSize: '0.75rem', color: '#fde047', marginBottom: 4 }}>
                              {ISSUE_LABELS[c.issue_type] || c.issue_type}
                            </div>
                            <div style={{ color: '#e5e7eb', whiteSpace: 'pre-wrap', lineHeight: 1.45 }}>{c.description}</div>
                          </td>
                          <td style={{ padding: '11px 14px' }}>
                            {c.evidence_url ? (
                              <a href={c.evidence_url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd', textDecoration: 'underline', fontSize: '0.8rem' }}>
                                🖼️ Xem ảnh
                              </a>
                            ) : (
                              <span style={{ opacity: 0.45, fontSize: '0.78rem' }}>Không có</span>
                            )}
                          </td>
                          <td style={{ padding: '11px 14px' }}>
                            <span
                              style={{
                                padding: '4px 10px',
                                borderRadius: 999,
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                background: isResolved ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)',
                                color: isResolved ? '#6ee7b7' : '#fcd34d'
                              }}
                            >
                              {c.status || 'PENDING'}
                            </span>
                          </td>
                          <td style={{ padding: '11px 14px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => toggleComplaintStatus(c)}
                              style={{
                                ...btnBase,
                                border: isResolved ? '1px solid #f59e0b' : '1px solid #10b981',
                                background: isResolved ? 'rgba(245,158,11,0.16)' : 'rgba(16,185,129,0.2)',
                                color: isResolved ? '#fcd34d' : '#6ee7b7'
                              }}
                            >
                              {isResolved ? '↺ Chờ xử lý' : '✅ Đã xử lý'}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteComplaint(c)}
                              style={{
                                ...btnBase,
                                border: '1px solid rgba(248,113,113,0.55)',
                                background: 'rgba(239,68,68,0.16)',
                                color: '#fca5a5'
                              }}
                            >
                              🗑️ Xóa
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: CẢM NHẬN & ĐÁNH GIÁ ==================== */}
        {activeTab === 'reviews' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: '0.85rem', color: '#fde68a' }}>
                Tổng <strong>{reviews.length}</strong> cảm nhận trong Supabase (bấm <strong>Ẩn</strong> hoặc <strong>Xóa</strong> để dọn đánh giá test).
              </span>
              <button
                type="button"
                onClick={() => loadReviews(adminKey)}
                style={{ padding: '9px 16px', borderRadius: 12, border: '1px solid #fde047', background: 'rgba(251,191,36,0.16)', color: '#fef08a', fontWeight: 700, cursor: 'pointer' }}
              >
                🔄 Làm mới
              </button>
            </div>

            <div style={{ overflowX: 'auto', borderRadius: 16, border: '1px solid rgba(251,191,36,0.28)', background: 'rgba(20,9,12,0.85)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(251,191,36,0.25)', color: '#fde047', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px' }}>Người gửi</th>
                    <th style={{ padding: '12px 14px' }}>Số sao &amp; Mẫu 3D</th>
                    <th style={{ padding: '12px 14px' }}>Nội dung cảm nhận</th>
                    <th style={{ padding: '12px 14px' }}>Hiển thị</th>
                    <th style={{ padding: '12px 14px' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingReviews ? (
                    <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>⏳ Đang tải cảm nhận...</td></tr>
                  ) : reviews.length === 0 ? (
                    <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>Chưa có cảm nhận nào từ người dùng.</td></tr>
                  ) : (
                    reviews.map((rev) => (
                      <tr key={rev.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', opacity: rev.is_visible ? 1 : 0.65 }}>
                        <td style={{ padding: '11px 14px', fontWeight: 700, color: '#fef08a' }}>
                          {rev.author_name}
                          <div style={{ fontSize: '0.72rem', color: '#a8a29e', fontWeight: 400 }}>
                            {rev.created_at ? new Date(rev.created_at).toLocaleString('vi-VN') : ''}
                          </div>
                        </td>
                        <td style={{ padding: '11px 14px' }}>
                          <div style={{ color: '#fde047', letterSpacing: 1 }}>
                            {'★'.repeat(Math.max(1, Math.min(5, Number(rev.rating) || 5)))}
                          </div>
                          {rev.template_title && <div style={{ fontSize: '0.75rem', color: '#f9a8d4', marginTop: 2 }}>{rev.template_title}</div>}
                        </td>
                        <td style={{ padding: '11px 14px', maxWidth: 380, color: '#e5e7eb', whiteSpace: 'pre-wrap', lineHeight: 1.45 }}>
                          {rev.comment}
                        </td>
                        <td style={{ padding: '11px 14px' }}>
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: 999,
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background: rev.is_visible ? 'rgba(16,185,129,0.2)' : 'rgba(148,163,184,0.2)',
                              color: rev.is_visible ? '#6ee7b7' : '#cbd5e1'
                            }}
                          >
                            {rev.is_visible ? 'Đang hiện' : 'Đang ẩn'}
                          </span>
                        </td>
                        <td style={{ padding: '11px 14px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => toggleReviewVisibility(rev)}
                            style={{
                              ...btnBase,
                              border: '1px solid rgba(251,191,36,0.45)',
                              background: 'rgba(251,191,36,0.12)',
                              color: '#fef08a'
                            }}
                          >
                            {rev.is_visible ? '🙈 Ẩn' : '👁️ Hiện'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteReview(rev)}
                            style={{
                              ...btnBase,
                              border: '1px solid rgba(248,113,113,0.6)',
                              background: 'rgba(239,68,68,0.18)',
                              color: '#fca5a5'
                            }}
                          >
                            🗑️ Xóa
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB: GIÁ MẪU ==================== */}
        {activeTab === 'prices' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: '0.85rem', color: '#fde68a' }}>
                Giá áp dụng ngay cho đơn mới (làm tròn 1.000đ). Giá gạch bỏ trống = không hiện.
              </span>
              <button
                type="button"
                onClick={() => loadPrices(adminKey)}
                style={{ padding: '9px 16px', borderRadius: 12, border: '1px solid #fde047', background: 'rgba(251,191,36,0.16)', color: '#fef08a', fontWeight: 700, cursor: 'pointer' }}
              >
                🔄 Làm mới
              </button>
            </div>

            <div style={{ overflowX: 'auto', borderRadius: 16, border: '1px solid rgba(251,191,36,0.28)', background: 'rgba(20,9,12,0.85)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(251,191,36,0.25)', color: '#fde047', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px' }}>Mẫu</th>
                    <th style={{ padding: '12px 14px' }}>Mặc định</th>
                    <th style={{ padding: '12px 14px' }}>Giá bán</th>
                    <th style={{ padding: '12px 14px' }}>Giá gạch</th>
                    <th style={{ padding: '12px 14px' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingPrices && priceRows.length === 0 ? (
                    <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>⏳ Đang tải bảng giá...</td></tr>
                  ) : (
                    priceRows.map((row) => {
                      const draft = priceDrafts[row.id] || { price: '', oldPrice: '' };
                      const dirty = draft.price !== String(row.price || '') || draft.oldPrice !== String(row.oldPrice || '');
                      const busy = savingPriceId === row.id;
                      const inputStyle = {
                        width: 110,
                        padding: '7px 10px',
                        borderRadius: 8,
                        border: '1px solid rgba(251,191,36,0.4)',
                        background: 'rgba(0,0,0,0.35)',
                        color: '#fffbeb',
                        fontSize: '0.86rem'
                      };
                      return (
                        <tr key={row.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                          <td style={{ padding: '11px 14px' }}>
                            <div style={{ fontWeight: 700, color: '#fef08a' }}>
                              {row.title}
                              {row.custom && (
                                <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 999, fontSize: '0.7rem', background: 'rgba(16,185,129,0.2)', color: '#6ee7b7' }}>
                                  Đã chỉnh
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#a8a29e' }}>{row.category} • {row.id}</div>
                          </td>
                          <td style={{ padding: '11px 14px', color: '#d6d3d1', whiteSpace: 'nowrap' }}>
                            {Number(row.defaultPrice).toLocaleString('vi-VN')}đ
                            {row.defaultOldPrice ? (
                              <div style={{ fontSize: '0.72rem', textDecoration: 'line-through', color: '#a8a29e' }}>
                                {Number(row.defaultOldPrice).toLocaleString('vi-VN')}đ
                              </div>
                            ) : null}
                          </td>
                          <td style={{ padding: '11px 14px' }}>
                            <input inputMode="numeric" value={draft.price} onChange={(e) => updatePriceDraft(row.id, 'price', e.target.value)} style={inputStyle} />
                          </td>
                          <td style={{ padding: '11px 14px' }}>
                            <input inputMode="numeric" value={draft.oldPrice} placeholder="Không" onChange={(e) => updatePriceDraft(row.id, 'oldPrice', e.target.value)} style={inputStyle} />
                          </td>
                          <td style={{ padding: '11px 14px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              disabled={!dirty || busy}
                              onClick={() => saveTemplatePrice(row)}
                              style={{
                                ...btnBase,
                                border: '1px solid rgba(16,185,129,0.6)',
                                background: 'rgba(16,185,129,0.18)',
                                color: '#6ee7b7',
                                opacity: !dirty || busy ? 0.45 : 1
                              }}
                            >
                              {busy ? '⏳' : '💾 Lưu'}
                            </button>
                            {row.custom && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => resetTemplatePrice(row)}
                                style={{
                                  ...btnBase,
                                  border: '1px solid rgba(251,191,36,0.45)',
                                  background: 'rgba(251,191,36,0.12)',
                                  color: '#fef08a'
                                }}
                              >
                                ↩️ Mặc định
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB: PHỄU BÁN HÀNG ==================== */}
        {activeTab === 'funnel' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {FUNNEL_RANGES.map((r) => (
                  <button
                    key={r.days}
                    type="button"
                    onClick={() => changeFunnelRange(r.days)}
                    style={{
                      ...btnBase,
                      border: funnelDays === r.days ? '1.5px solid #fde047' : '1px solid rgba(251,191,36,0.3)',
                      background: funnelDays === r.days ? 'rgba(251,191,36,0.22)' : 'rgba(255,255,255,0.04)',
                      color: '#fef08a'
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => loadFunnel(adminKey, funnelDays)}
                style={{ padding: '9px 16px', borderRadius: 12, border: '1px solid #fde047', background: 'rgba(251,191,36,0.16)', color: '#fef08a', fontWeight: 700, cursor: 'pointer' }}
              >
                🔄 Làm mới
              </button>
            </div>

            {funnelError && (
              <div style={{ padding: 12, borderRadius: 12, background: 'rgba(239,68,68,0.18)', border: '1px solid #ef4444', color: '#fca5a5', marginBottom: 14 }}>
                ⚠️ {funnelError}
              </div>
            )}

            {loadingFunnel && !funnel ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>⏳ Đang tải thống kê...</div>
            ) : funnel ? (
              <>
                {/* Các bước phễu tổng */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 8 }}>
                  {FUNNEL_STEPS.map((step, i) => {
                    const value = funnel.totals[step.key] || 0;
                    const prev = i > 0 ? funnel.totals[FUNNEL_STEPS[i - 1].key] || 0 : 0;
                    return (
                      <div key={step.key} style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid rgba(251,191,36,0.28)', background: 'rgba(20,9,12,0.85)' }}>
                        <div style={{ fontSize: '0.74rem', color: '#a8a29e' }}>{i + 1}. {step.label}</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fef08a', margin: '2px 0' }}>{value.toLocaleString('vi-VN')}</div>
                        <div style={{ fontSize: '0.74rem', color: '#fde68a' }}>
                          {i === 0 ? ' ' : `${formatPercent(value, prev)} so với bước trước`}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#a8a29e', marginBottom: 18 }}>
                  Doanh thu: <strong style={{ color: '#86efac' }}>{(funnel.totals.revenue || 0).toLocaleString('vi-VN')}đ</strong>
                  {' · '}Chốt đơn / xem mẫu: <strong style={{ color: '#fef08a' }}>{formatPercent(funnel.totals.paid, funnel.totals.view)}</strong>
                  {' · '}Người nhận mở quà: <strong style={{ color: '#fef08a' }}>{(funnel.totals.gift_view || 0).toLocaleString('vi-VN')}</strong>
                  {' · '}Số liệu tính theo phiên truy cập, không tính lượt quay TikTok và lượt người mua sửa quà.
                </div>

                {/* Theo từng mẫu */}
                <div style={{ overflowX: 'auto', borderRadius: 16, border: '1px solid rgba(251,191,36,0.28)', background: 'rgba(20,9,12,0.85)', marginBottom: 18 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(251,191,36,0.25)', color: '#fde047', textAlign: 'right' }}>
                        <th style={{ padding: '11px 12px', textAlign: 'left' }}>Mẫu</th>
                        <th style={{ padding: '11px 12px' }}>Xem</th>
                        <th style={{ padding: '11px 12px' }}>Tùy chỉnh</th>
                        <th style={{ padding: '11px 12px' }}>Bấm QR</th>
                        <th style={{ padding: '11px 12px' }}>Tạo đơn</th>
                        <th style={{ padding: '11px 12px' }}>Đã trả</th>
                        <th style={{ padding: '11px 12px' }}>Doanh thu</th>
                        <th style={{ padding: '11px 12px' }}>Chốt</th>
                        <th style={{ padding: '11px 12px' }}>Người nhận mở</th>
                      </tr>
                    </thead>
                    <tbody>
                      {funnel.templates.length === 0 ? (
                        <tr><td colSpan={9} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>Chưa có dữ liệu trong khoảng này.</td></tr>
                      ) : (
                        funnel.templates.map((t) => (
                          <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', textAlign: 'right', color: '#e5e7eb' }}>
                            <td style={{ padding: '9px 12px', textAlign: 'left' }}>
                              <div style={{ color: '#fef08a', fontWeight: 600 }}>{t.title}</div>
                              <div style={{ fontSize: '0.7rem', color: '#a8a29e' }}>{t.id}</div>
                            </td>
                            <td style={{ padding: '9px 12px' }}>{t.view}</td>
                            <td style={{ padding: '9px 12px' }}>{t.customize}</td>
                            <td style={{ padding: '9px 12px' }}>{t.checkout}</td>
                            <td style={{ padding: '9px 12px' }}>{t.order}</td>
                            <td style={{ padding: '9px 12px', color: '#86efac', fontWeight: 700 }}>{t.paid}</td>
                            <td style={{ padding: '9px 12px' }}>{t.revenue.toLocaleString('vi-VN')}đ</td>
                            <td style={{ padding: '9px 12px', color: '#fef08a', fontWeight: 700 }}>{formatPercent(t.paid, t.view)}</td>
                            <td style={{ padding: '9px 12px' }}>{t.gift_view}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Theo nguồn truy cập và thiết bị */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
                  {[
                    { title: 'Nguồn truy cập', rows: funnel.sources, label: (k) => SOURCE_LABELS[k] || k },
                    { title: 'Thiết bị', rows: funnel.devices, label: (k) => (k === 'desktop' ? 'Máy tính' : 'Điện thoại') }
                  ].map((group) => (
                    <div key={group.title} style={{ overflowX: 'auto', borderRadius: 16, border: '1px solid rgba(251,191,36,0.28)', background: 'rgba(20,9,12,0.85)' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid rgba(251,191,36,0.25)', color: '#fde047', textAlign: 'right' }}>
                            <th style={{ padding: '10px 12px', textAlign: 'left' }}>{group.title}</th>
                            <th style={{ padding: '10px 12px' }}>Trang chủ</th>
                            <th style={{ padding: '10px 12px' }}>Xem mẫu</th>
                            <th style={{ padding: '10px 12px' }}>Bấm QR</th>
                            <th style={{ padding: '10px 12px' }}>Tạo đơn</th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.rows.length === 0 ? (
                            <tr><td colSpan={5} style={{ padding: 16, textAlign: 'center', color: '#fde68a' }}>Chưa có dữ liệu.</td></tr>
                          ) : (
                            group.rows.map((r) => (
                              <tr key={r.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', textAlign: 'right', color: '#e5e7eb' }}>
                                <td style={{ padding: '8px 12px', textAlign: 'left', color: '#fef08a' }}>{group.label(r.key)}</td>
                                <td style={{ padding: '8px 12px' }}>{r.home_view}</td>
                                <td style={{ padding: '8px 12px' }}>{r.view}</td>
                                <td style={{ padding: '8px 12px' }}>{r.checkout}</td>
                                <td style={{ padding: '8px 12px' }}>{r.order}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* ==================== TAB 4: Ý TƯỞNG ĐÓNG GÓP ==================== */}
        {activeTab === 'ideas' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: '0.85rem', color: '#fde68a' }}>
                Tổng <strong>{ideas.length}</strong> ý tưởng đóng góp từ người dùng.
              </span>
              <button
                type="button"
                onClick={() => loadIdeas(adminKey)}
                style={{ padding: '9px 16px', borderRadius: 12, border: '1px solid #fde047', background: 'rgba(251,191,36,0.16)', color: '#fef08a', fontWeight: 700, cursor: 'pointer' }}
              >
                🔄 Làm mới
              </button>
            </div>

            <div style={{ overflowX: 'auto', borderRadius: 16, border: '1px solid rgba(251,191,36,0.28)', background: 'rgba(20,9,12,0.85)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(251,191,36,0.25)', color: '#fde047', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px' }}>Danh mục / Ngày gửi</th>
                    <th style={{ padding: '12px 14px' }}>Liên hệ</th>
                    <th style={{ padding: '12px 14px' }}>Ý tưởng mong muốn</th>
                    <th style={{ padding: '12px 14px' }}>Trạng thái</th>
                    <th style={{ padding: '12px 14px' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingIdeas ? (
                    <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>⏳ Đang tải ý tưởng...</td></tr>
                  ) : ideas.length === 0 ? (
                    <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: '#fde68a' }}>Chưa có ý tưởng đóng góp nào.</td></tr>
                  ) : (
                    ideas.map((idea) => (
                      <tr key={idea.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <td style={{ padding: '11px 14px' }}>
                          <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: '0.74rem', fontWeight: 700, background: 'rgba(168,85,247,0.22)', color: '#e9d5ff' }}>
                            {idea.category || 'Mẫu 3D mới'}
                          </span>
                          <div style={{ fontSize: '0.72rem', color: '#a8a29e', marginTop: 4 }}>
                            {idea.created_at ? new Date(idea.created_at).toLocaleString('vi-VN') : ''}
                          </div>
                        </td>
                        <td style={{ padding: '11px 14px', color: '#fde68a' }}>
                          {idea.author_contact || <span style={{ opacity: 0.45 }}>Ẩn danh</span>}
                        </td>
                        <td style={{ padding: '11px 14px', maxWidth: 400, color: '#e5e7eb', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                          {idea.idea_text}
                        </td>
                        <td style={{ padding: '11px 14px' }}>
                          <select
                            value={idea.status || 'NEW'}
                            onChange={(e) => changeIdeaStatus(idea, e.target.value)}
                            style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(251,191,36,0.4)', background: '#1a0c10', color: '#fef08a', fontSize: '0.78rem' }}
                          >
                            {Object.entries(IDEA_STATUS_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>{lbl}</option>
                            ))}
                          </select>
                        </td>
                        <td style={{ padding: '11px 14px' }}>
                          <button
                            type="button"
                            onClick={() => deleteIdea(idea)}
                            style={{
                              ...btnBase,
                              border: '1px solid rgba(248,113,113,0.6)',
                              background: 'rgba(239,68,68,0.18)',
                              color: '#fca5a5'
                            }}
                          >
                            🗑️ Xóa
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
