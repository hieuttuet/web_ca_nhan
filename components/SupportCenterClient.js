'use client';

import { useEffect, useState } from 'react';
import '../templates-catalog';
import { LEGAL_INFO } from '../lib/legal-config';
import LegalPageLayout from './LegalPageLayout';

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '11px 14px',
  borderRadius: '12px',
  border: '1px solid rgba(255, 255, 255, 0.14)',
  background: 'rgba(10, 6, 22, 0.85)',
  color: '#ffffff',
  fontSize: '0.9rem',
  outline: 'none'
};

const labelStyle = {
  display: 'block',
  fontSize: '0.84rem',
  fontWeight: 600,
  color: '#e2e8f0',
  marginBottom: '6px'
};

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File không phải ảnh hợp lệ'));
      img.onload = () => {
        const maxDim = 1080;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function resolveTemplateEngineUrl(templateType) {
  const catalog = (typeof window !== 'undefined' && window.TEMPLATES_CATALOG) || [];
  const tplType = templateType || 'galaxy-3d';
  const matched = catalog.find((t) => t.id === tplType || (t.engineUrl && t.engineUrl.includes(tplType)));
  return matched ? matched.engineUrl : 'templates/anniversary/galaxy-3d/index.html';
}

// Lấy mã đơn (LOVE...) và mã bảo mật từ mã, link quà, link sửa hoặc nội dung chuyển khoản khách dán vào
function parseOrderInput(raw) {
  const text = String(raw || '').trim().toUpperCase();
  const codeMatch = text.match(/(?:[?&]ID=|\/Q\/)(LOVE[A-Z0-9]{4,14})/) || text.match(/(LOVE[A-Z0-9]{4,14})/);
  const tokenMatch = text.match(/[?&]EDIT_TOKEN=([A-Z0-9]+)/);
  return { code: codeMatch ? codeMatch[1] : text, token: tokenMatch ? tokenMatch[1] : '' };
}

export default function SupportCenterClient() {
  const [activeTab, setActiveTab] = useState('lookup');

  // Lookup states
  const [lookupCode, setLookupCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState(null);

  // PIN manage / delete states
  const [manageCode, setManageCode] = useState('');
  const [managePin, setManagePin] = useState('');
  const [manageLoading, setManageLoading] = useState(false);
  const [manageResult, setManageResult] = useState(null);

  // Complaint form states
  const [complaintOrderCode, setComplaintOrderCode] = useState('');
  const [complaintContact, setComplaintContact] = useState('');
  const [complaintIssueType, setComplaintIssueType] = useState('NOT_UNLOCKED');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintImage, setComplaintImage] = useState('');
  const [complaintSubmitting, setComplaintSubmitting] = useState(false);
  const [complaintSuccess, setComplaintSuccess] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'form' || tabParam === 'direct' || tabParam === 'lookup') {
      setActiveTab(tabParam);
    }
    const codeParam = params.get('code');
    if (codeParam) {
      const upper = codeParam.toUpperCase();
      setLookupCode(upper);
      setManageCode(upper);
      setComplaintOrderCode(upper);
    }
  }, []);

  async function handleLookupOrder() {
    const code = parseOrderInput(lookupCode).code;
    if (!code) {
      alert('Vui lòng nhập mã đơn hàng (Ví dụ: LOVEM8K3...)');
      return;
    }
    setLookupLoading(true);
    setLookupResult(null);
    try {
      const res = await fetch(`/api/check-order?code=${encodeURIComponent(code)}`);
      const data = await res.json();
      setLookupResult({ ok: res.ok, code, data });
    } catch {
      setLookupResult({ error: true, code });
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleManageAction(action) {
    const parsed = parseOrderInput(manageCode);
    const code = parsed.code;
    const token = managePin.trim() || parsed.token;
    // Dán link sửa: hiện lại mã đơn và tự điền mã bảo mật
    if (code) setManageCode(code);
    if (token) setManagePin(token);
    if (!code) {
      alert('Vui lòng nhập Mã đơn hàng (VD: LOVE...).');
      return;
    }
    if (!token) {
      alert('Vui lòng nhập Mã bảo mật sửa / xóa thiệp.');
      return;
    }

    if (action === 'edit') {
      setManageLoading(true);
      setManageResult(null);
      try {
        const res = await fetch(
          `/api/check-order?code=${encodeURIComponent(code)}&edit_token=${encodeURIComponent(token)}`
        );
        const data = await res.json();
        if (!res.ok || !data.order) {
          setManageResult({ type: 'error', text: '❌ Không tìm thấy mã đơn hàng này.' });
          return;
        }
        if (data.status === 'DELETED') {
          setManageResult({ type: 'warning', text: '🧹 Thiệp này đã được xóa vĩnh viễn trước đó.' });
          return;
        }
        if (!data.editVerified) {
          setManageResult({ type: 'error', text: '❌ Mã bảo mật không chính xác. Vui lòng kiểm tra lại.' });
          return;
        }
        const engineUrl = resolveTemplateEngineUrl(data.order.template_type);
        window.location.href = `${window.location.origin}/${engineUrl}?id=${encodeURIComponent(code)}&edit_token=${encodeURIComponent(token)}`;
      } catch {
        setManageResult({ type: 'error', text: '⚠️ Lỗi kết nối máy chủ. Vui lòng thử lại.' });
      } finally {
        setManageLoading(false);
      }
      return;
    }

    if (action === 'delete') {
      if (
        !confirm(
          `Bạn chắc chắn muốn XÓA VĨNH VIỄN toàn bộ ảnh và lời chúc của đơn ${code}?\n\nLink thiệp sẽ ngừng hiển thị và không thể khôi phục.`
        )
      ) {
        return;
      }
      setManageLoading(true);
      setManageResult(null);
      try {
        const res = await fetch('/api/delete-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderCode: code, editToken: token })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setManageResult({ type: 'error', text: `❌ ${data.error || 'Không thể xóa dữ liệu thiệp.'}` });
          return;
        }
        try {
          const raw = JSON.parse(localStorage.getItem('my_created_gifts_v1') || '[]');
          if (Array.isArray(raw)) {
            localStorage.setItem(
              'my_created_gifts_v1',
              JSON.stringify(raw.filter((x) => String(x?.orderCode || '').toUpperCase() !== code))
            );
          }
        } catch {}
        setManageResult({
          type: 'success',
          text: `✅ Đã xóa vĩnh viễn dữ liệu & ảnh của đơn ${code} khỏi hệ thống.`
        });
      } catch {
        setManageResult({ type: 'error', text: '⚠️ Lỗi kết nối khi xóa dữ liệu.' });
      } finally {
        setManageLoading(false);
      }
    }
  }

  async function handleSelectEvidence(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setComplaintImage(dataUrl);
    } catch {
      alert('Không thể xử lý ảnh này, vui lòng chọn ảnh khác.');
    }
  }

  async function handleSubmitComplaint(e) {
    e.preventDefault();
    if (!complaintContact.trim()) {
      alert('Vui lòng nhập Số điện thoại hoặc Zalo để CSKH liên hệ hỗ trợ bạn!');
      return;
    }
    if (!complaintDesc.trim()) {
      alert('Vui lòng nhập chi tiết sự cố bạn đang gặp phải!');
      return;
    }
    setComplaintSubmitting(true);
    try {
      const res = await fetch('/api/submit-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: complaintOrderCode.trim().toUpperCase(),
          contact: complaintContact.trim(),
          issueType: complaintIssueType,
          description: complaintDesc.trim(),
          evidenceBase64: complaintImage
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setComplaintSuccess({
          complaintCode: data.complaintCode,
          contact: complaintContact.trim()
        });
      } else {
        alert(data.error || 'Đã có lỗi xảy ra khi gửi khiếu nại. Vui lòng thử lại!');
      }
    } catch {
      alert('Lỗi kết nối máy chủ. Bạn có thể liên hệ trực tiếp qua Zalo hoặc Email!');
    } finally {
      setComplaintSubmitting(false);
    }
  }

  const supportTopNav = [
    { id: 'lookup', label: '⚡ Tra Cứu & Tự Mở Khóa' },
    { id: 'form', label: '📝 Gửi Phiếu Khiếu Nại' },
    { id: 'direct', label: '💬 Kênh Hỗ Trợ Trực Tiếp' }
  ].map((t) => {
    const active = activeTab === t.id;
    return (
      <button
        key={t.id}
        type="button"
        onClick={() => setActiveTab(t.id)}
        style={{
          padding: '8px 14px',
          borderRadius: '999px',
          fontSize: '0.82rem',
          fontWeight: 600,
          cursor: 'pointer',
          border: active ? '1px solid rgba(255, 92, 168, 0.65)' : '1px solid rgba(255, 255, 255, 0.12)',
          background: active
            ? 'linear-gradient(135deg, rgba(225, 29, 72, 0.28), rgba(147, 51, 234, 0.28))'
            : 'rgba(255, 255, 255, 0.04)',
          color: active ? '#ffffff' : '#cbd5e1'
        }}
      >
        {t.label}
      </button>
    );
  });

  return (
    <LegalPageLayout
      title="Trung tâm Hỗ trợ & Tra cứu đơn hàng"
      subtitle="Cam kết bảo vệ quyền lợi khách hàng 100% • Tiếp nhận đối soát và hỗ trợ xử lý theo giờ hành chính."
      activePath="/ho-tro"
      topNav={supportTopNav}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* TAB 1: TRA CỨU & QUẢN LÝ/XÓA BẰNG MÃ */}
      {activeTab === 'lookup' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              background: 'rgba(56, 189, 248, 0.08)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '0.86rem',
              color: '#cbd5e1',
              lineHeight: 1.6
            }}
          >
            💡 <b>Tự động lấy lại link:</b> Nếu bạn đã chuyển khoản nhưng lỡ tắt màn hình thanh toán, hãy nhập mã đơn
            hàng (bắt đầu bằng <code>LOVE...</code> trong nội dung chuyển tiền) để kiểm tra và nhận lại link quà tặng
            ngay tức khắc.
          </div>

          <div>
            <label style={labelStyle} htmlFor="support-lookup-code">
              Mã đơn hàng hoặc link quà
            </label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input
                id="support-lookup-code"
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                placeholder="VD: LOVEM8K3X9A7 hoặc dán link quà"
                style={{ ...inputStyle, flex: 1, minWidth: '210px', textTransform: 'uppercase' }}
              />
              <button
                type="button"
                disabled={lookupLoading}
                onClick={handleLookupOrder}
                style={{
                  padding: '11px 22px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #0284c7, #2563eb)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                {lookupLoading ? '⏳ Đang tra...' : '🔍 Tra Cứu'}
              </button>
            </div>
          </div>

          {lookupResult && (
            <div
              style={{
                padding: '14px 16px',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                fontSize: '0.88rem',
                lineHeight: 1.65
              }}
            >
              {lookupResult.error ? (
                <div style={{ color: '#f87171' }}>⚠️ Lỗi kết nối. Vui lòng thử lại hoặc gửi phiếu khiếu nại.</div>
              ) : lookupResult.ok && lookupResult.data?.order ? (
                lookupResult.data.status === 'DELETED' ? (
                  <div style={{ color: '#fda4af' }}>
                    🧹 <b>Thiệp này đã được xóa vĩnh viễn:</b> Toàn bộ ảnh và nội dung cá nhân của đơn{' '}
                    <b>{lookupResult.code}</b> đã được dọn sạch theo yêu cầu.
                  </div>
                ) : lookupResult.data.status === 'EXPIRED' ? (
                  <div style={{ color: '#fde047' }}>
                    ⏳ Đơn hàng <b>{lookupResult.code}</b> đã hết thời hạn lưu trữ theo gói đã chọn.
                  </div>
                ) : lookupResult.data.status === 'PAID' ? (
                  (() => {
                    const ord = lookupResult.data.order;
                    const giftUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/q/${encodeURIComponent(lookupResult.code)}`;
                    return (
                      <div>
                        <div style={{ color: '#34d399', fontWeight: 700, marginBottom: '6px' }}>
                          🎉 Đơn Hàng Đã Thanh Toán Thành Công!
                        </div>
                        <div>
                          • <b>Mã đơn:</b> <span style={{ color: '#fde047' }}>{lookupResult.code}</span>
                        </div>
                        <div>
                          • <b>Người gửi:</b> {ord.sender_name || 'Anh'} ❤️ <b>Người nhận:</b>{' '}
                          {ord.receiver_name || 'Em'}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                          <a
                            href={giftUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              padding: '8px 16px',
                              borderRadius: '999px',
                              background: 'linear-gradient(135deg, #e11d48, #9333ea)',
                              color: '#fff',
                              textDecoration: 'none',
                              fontWeight: 700,
                              fontSize: '0.84rem'
                            }}
                          >
                            🚀 Mở Quà Tặng Ngay
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(giftUrl);
                              alert('Đã sao chép link quà tặng!');
                            }}
                            style={{
                              padding: '8px 16px',
                              borderRadius: '999px',
                              background: 'rgba(255,255,255,0.08)',
                              border: '1px solid rgba(255,255,255,0.18)',
                              color: '#fff',
                              fontWeight: 600,
                              fontSize: '0.84rem',
                              cursor: 'pointer'
                            }}
                          >
                            📋 Sao Chép Link
                          </button>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div>
                    <div style={{ color: '#fbbf24', fontWeight: 700, marginBottom: '6px' }}>
                      ⏳ Đơn Hàng Đang Chờ Thanh Toán
                    </div>
                    <p style={{ margin: '0 0 10px' }}>
                      Hệ thống chưa ghi nhận tiền về cho đơn <b>{lookupResult.code}</b>. Nếu bạn đã chuyển khoản thành
                      công, hãy bấm nút bên dưới để gửi biên lai kích hoạt ngay!
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setComplaintOrderCode(lookupResult.code);
                        setActiveTab('form');
                      }}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '10px',
                        border: 'none',
                        background: '#f59e0b',
                        color: '#000',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        cursor: 'pointer'
                      }}
                    >
                      📝 Gửi Biên Lai Để Kích Hoạt Ngay
                    </button>
                  </div>
                )
              ) : (
                <div>
                  <div style={{ color: '#f87171', fontWeight: 700, marginBottom: '4px' }}>
                    ❌ Không Tìm Thấy Mã Đơn Hàng {lookupResult.code}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setComplaintOrderCode(lookupResult.code);
                      setActiveTab('form');
                    }}
                    style={{
                      marginTop: '6px',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(255,255,255,0.2)',
                      background: 'rgba(255,255,255,0.08)',
                      color: '#fff',
                      fontSize: '0.82rem',
                      cursor: 'pointer'
                    }}
                  >
                    📝 Gửi Khiếu Nại Cho CSKH
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Quản lý / Xóa vĩnh viễn bằng Mã Bảo Mật */}
          <div
            id="manage-section"
            style={{
              marginTop: '6px',
              paddingTop: '18px',
              borderTop: '1px dashed rgba(255, 255, 255, 0.14)'
            }}
          >
            <h2 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#fde047', margin: '0 0 6px' }}>
              🔐 Quản Lý / Xóa Vĩnh Viễn Dữ Liệu Thiệp (Mọi Thiết Bị)
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#cbd5e1', margin: '0 0 12px', lineHeight: 1.55 }}>
              Nhập <b>Mã đơn hàng</b> và <b>Mã bảo mật 8 ký tự</b> đã nhận sau khi thanh toán để tự mở trang chỉnh
              sửa hoặc xóa vĩnh viễn toàn bộ ảnh &amp; lời chúc khỏi hệ thống.
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '10px',
                marginBottom: '12px'
              }}
            >
              <input
                type="text"
                value={manageCode}
                onChange={(e) => setManageCode(e.target.value.toUpperCase())}
                placeholder="Mã đơn hoặc link sửa"
                style={{ ...inputStyle, textTransform: 'uppercase' }}
              />
              <input
                type="text"
                value={managePin}
                onChange={(e) => setManagePin(e.target.value.toUpperCase())}
                placeholder="Mã bảo mật (VD: A7K9P2M4)"
                style={{ ...inputStyle, textTransform: 'uppercase' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                disabled={manageLoading}
                onClick={() => handleManageAction('edit')}
                style={{
                  flex: 1,
                  minWidth: '180px',
                  padding: '11px 16px',
                  borderRadius: '12px',
                  border: '1px solid rgba(52, 211, 153, 0.55)',
                  background: 'rgba(6, 78, 59, 0.45)',
                  color: '#6ee7b7',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer'
                }}
              >
                ✏️ Mở Trang Sửa Thiệp
              </button>
              <button
                type="button"
                disabled={manageLoading}
                onClick={() => handleManageAction('delete')}
                style={{
                  flex: 1,
                  minWidth: '200px',
                  padding: '11px 16px',
                  borderRadius: '12px',
                  border: '1px solid rgba(239, 68, 68, 0.6)',
                  background: 'rgba(127, 29, 29, 0.45)',
                  color: '#fca5a5',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer'
                }}
              >
                🗑️ Xóa vĩnh viễn dữ liệu thiệp
              </button>
            </div>

            {manageResult && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '11px 14px',
                  borderRadius: '12px',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  background:
                    manageResult.type === 'success'
                      ? 'rgba(16, 185, 129, 0.14)'
                      : manageResult.type === 'warning'
                        ? 'rgba(251, 191, 36, 0.14)'
                        : 'rgba(239, 68, 68, 0.14)',
                  border:
                    manageResult.type === 'success'
                      ? '1px solid rgba(16, 185, 129, 0.4)'
                      : manageResult.type === 'warning'
                        ? '1px solid rgba(251, 191, 36, 0.4)'
                        : '1px solid rgba(239, 68, 68, 0.4)',
                  color:
                    manageResult.type === 'success'
                      ? '#6ee7b7'
                      : manageResult.type === 'warning'
                        ? '#fde047'
                        : '#fca5a5'
                }}
              >
                {manageResult.text}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GỬI PHIẾU KHIẾU NẠI */}
      {activeTab === 'form' && (
        <div>
          {complaintSuccess ? (
            <div
              style={{
                padding: '18px',
                borderRadius: '14px',
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.4)'
              }}
            >
              <div style={{ fontWeight: 800, color: '#34d399', fontSize: '1.05rem', marginBottom: '8px' }}>
                🎉 ĐÃ TIẾP NHẬN PHIẾU KHIẾU NẠI!
              </div>
              <div style={{ fontSize: '0.88rem', lineHeight: 1.65 }}>
                <div>
                  • <b>Mã tiếp nhận:</b> <span style={{ color: '#fde047' }}>{complaintSuccess.complaintCode}</span>
                </div>
                <div>
                  • <b>Thông tin liên hệ:</b> {complaintSuccess.contact}
                </div>
                <p style={{ margin: '8px 0 14px' }}>
                  Bộ phận CSKH đã ghi nhận yêu cầu và đang kiểm tra đối soát. Chúng tôi sẽ phản hồi qua Zalo/SĐT của
                  bạn trong thời gian sớm nhất.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setComplaintSuccess(null);
                  setComplaintDesc('');
                  setComplaintImage('');
                }}
                style={{
                  padding: '9px 16px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                ➕ Gửi Yêu Cầu Khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitComplaint} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={labelStyle} htmlFor="support-complaint-order">
                    Mã đơn hàng (nếu có)
                  </label>
                  <input
                    id="support-complaint-order"
                    type="text"
                    value={complaintOrderCode}
                    onChange={(e) => setComplaintOrderCode(e.target.value.toUpperCase())}
                    placeholder="VD: LOVEM8K3X9A7"
                    style={{ ...inputStyle, textTransform: 'uppercase' }}
                  />
                </div>
                <div>
                  <label style={labelStyle} htmlFor="support-complaint-contact">
                    Số điện thoại hoặc Zalo nhận phản hồi <span style={{ color: '#f87171' }}>*</span>
                  </label>
                  <input
                    id="support-complaint-contact"
                    type="tel"
                    required
                    value={complaintContact}
                    onChange={(e) => setComplaintContact(e.target.value)}
                    placeholder="VD: 0987654321"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle} htmlFor="support-complaint-type">
                  Vấn đề bạn đang gặp phải <span style={{ color: '#f87171' }}>*</span>
                </label>
                <select
                  id="support-complaint-type"
                  value={complaintIssueType}
                  onChange={(e) => setComplaintIssueType(e.target.value)}
                  style={inputStyle}
                >
                  <option value="NOT_UNLOCKED">Đã chuyển tiền nhưng chưa nhận được link quà (Kèm ảnh bill)</option>
                  <option value="LOST_LINK">Quên mã đơn hàng / Cần tìm lại đường link quà</option>
                  <option value="EDIT_INFO">Muốn chỉnh sửa lại ảnh / lời chúc / tên người nhận</option>
                  <option value="TECH_ERROR">Lỗi giao diện / Không nghe được nhạc trên điện thoại</option>
                  <option value="REFUND">Yêu cầu hoàn tiền do sự cố</option>
                  <option value="OTHER">Vấn đề khác</option>
                </select>
              </div>

              <div>
                <label style={labelStyle} htmlFor="support-complaint-desc">
                  Mô tả chi tiết sự cố <span style={{ color: '#f87171' }}>*</span>
                </label>
                <textarea
                  id="support-complaint-desc"
                  required
                  rows={4}
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  placeholder="Mô tả cụ thể vấn đề hoặc thông tin cần hỗ trợ..."
                  style={{ ...inputStyle, minHeight: '110px', resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={labelStyle} htmlFor="support-complaint-file">
                  Ảnh chụp biên lai chuyển tiền / Ảnh lỗi (nếu có)
                </label>
                <input
                  id="support-complaint-file"
                  type="file"
                  accept="image/*"
                  onChange={handleSelectEvidence}
                  style={{ fontSize: '0.84rem', color: '#cbd5e1' }}
                />
                {complaintImage && (
                  <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                      src={complaintImage}
                      alt="Ảnh đính kèm"
                      style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '10px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setComplaintImage('')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(239,68,68,0.45)',
                        background: 'rgba(127,29,29,0.4)',
                        color: '#fca5a5',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      ✕ Xóa ảnh
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={complaintSubmitting}
                style={{
                  padding: '12px 20px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #e11d48, #9333ea)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.94rem',
                  cursor: 'pointer'
                }}
              >
                {complaintSubmitting ? '⏳ Đang gửi yêu cầu...' : '🚀 Gửi Phiếu Khiếu Nại Để Xử Lý Ngay'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: KÊNH HỖ TRỢ TRỰC TIẾP */}
      {activeTab === 'direct' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              padding: '16px',
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              lineHeight: 1.7
            }}
          >
            <div>
              • <b>Giờ trực hỗ trợ:</b> {LEGAL_INFO.supportHours}.
            </div>
            <div>
              • <b>Hotline / Zalo CSKH:</b> <span style={{ color: '#fde047' }}>{LEGAL_INFO.hotline}</span>
            </div>
            <div>
              • <b>Email tiếp nhận:</b> <span style={{ color: '#7dd3fc' }}>{LEGAL_INFO.email}</span>
            </div>
            <div>
              • <b>Đơn vị chủ quản:</b> {LEGAL_INFO.hkdName} — {LEGAL_INFO.address}
            </div>
          </div>
          <div>
            <a
              href="https://zalo.me"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '11px 22px',
                borderRadius: '999px',
                background: 'linear-gradient(135deg, #0284c7, #2563eb)',
                color: '#fff',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '0.9rem'
              }}
            >
              💬 Chat Zalo CSKH Ngay
            </a>
          </div>
        </div>
      )}
      </div>
    </LegalPageLayout>
  );
}
