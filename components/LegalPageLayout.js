import Link from 'next/link';
import { LEGAL_INFO, POLICY_LINKS } from '../lib/legal-config';

export default function LegalPageLayout({ title, subtitle, activePath, topNav, children }) {
  return (
    <div
      style={{
        minHeight: '100dvh',
        background:
          'radial-gradient(circle at 18% 12%, rgba(225, 29, 72, 0.16), transparent 42%), radial-gradient(circle at 82% 20%, rgba(147, 51, 234, 0.16), transparent 45%), #070312',
        color: '#e2e8f0',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'rgba(11, 5, 24, 0.85)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <div
          style={{
            maxWidth: '960px',
            margin: '0 auto',
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '1.05rem'
            }}
          >
            <span
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '9px',
                background: 'linear-gradient(135deg, rgba(255, 42, 133, 0.28), rgba(253, 224, 71, 0.2))',
                border: '1px solid rgba(255, 42, 133, 0.45)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              💖
            </span>
            <span>{LEGAL_INFO.brandName}</span>
          </Link>

          <Link
            href="/"
            style={{
              padding: '8px 16px',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.07)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              color: '#f8fafc',
              textDecoration: 'none',
              fontSize: '0.84rem',
              fontWeight: 600
            }}
          >
            ← Quay lại Trang chủ
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: '960px', margin: '0 auto', padding: '32px 20px 64px' }}>
        <nav
          aria-label={topNav ? 'Chức năng hỗ trợ' : 'Danh mục chính sách'}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '24px'
          }}
        >
          {topNav ||
            POLICY_LINKS.map((item) => {
              const isActive = item.href === activePath;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '999px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    border: isActive
                      ? '1px solid rgba(255, 92, 168, 0.65)'
                      : '1px solid rgba(255, 255, 255, 0.12)',
                    background: isActive
                      ? 'linear-gradient(135deg, rgba(225, 29, 72, 0.28), rgba(147, 51, 234, 0.28))'
                      : 'rgba(255, 255, 255, 0.04)',
                    color: isActive ? '#ffffff' : '#cbd5e1'
                  }}
                >
                  {item.shortLabel}
                </Link>
              );
            })}
        </nav>

        <article
          style={{
            background: 'rgba(17, 10, 34, 0.86)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '22px',
            padding: '28px 24px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)'
          }}
        >
          <div style={{ marginBottom: '22px', paddingBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <h1 style={{ fontSize: 'clamp(1.45rem, 3vw, 2rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 8px' }}>
              {title}
            </h1>
            {subtitle && (
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.6 }}>
                {subtitle}
              </p>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              fontSize: '0.95rem',
              lineHeight: 1.75,
              color: '#cbd5e1'
            }}
          >
            {children}
          </div>
        </article>

        <footer
          style={{
            marginTop: '32px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.8rem',
            color: '#94a3b8'
          }}
        >
          <div>
            © 2026 Bản quyền thuộc về {LEGAL_INFO.hkdShortName} ({LEGAL_INFO.domain}).
          </div>
          <div>
            {LEGAL_INFO.hotline} • {LEGAL_INFO.email}
          </div>
        </footer>
      </main>
    </div>
  );
}

export function LegalSection({ heading, children }) {
  return (
    <section>
      <h2 style={{ fontSize: '1.12rem', fontWeight: 700, color: '#fef08a', margin: '0 0 10px' }}>
        {heading}
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>{children}</div>
    </section>
  );
}
