import type { ReactNode } from "react";
import { PublicHeaderControls } from "@/components/PublicHeaderControls";

type NavigationItem = {
  href: string;
  label: string;
};

type Props = {
  kind: "privacy" | "terms";
  eyebrow: string;
  title: string;
  summary: string;
  effectiveDate: string;
  navigation: NavigationItem[];
  children: ReactNode;
};

function Brand() {
  return (
    <a href="/" className="brand" aria-label="Vibe Memory home">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="m7 9 9-4 9 8-6 13-13-6L7 9Zm0 0 12 17M16 5 6 20l19-7" />
        <circle cx="7" cy="9" r="3" /><circle cx="16" cy="5" r="3" />
        <circle cx="25" cy="13" r="3" /><circle cx="19" cy="26" r="3" />
        <circle cx="6" cy="20" r="3" />
      </svg>
      <span>vibe<span className="brand-light">memory</span></span>
    </a>
  );
}

export function LegalPage({ kind, eyebrow, title, summary, effectiveDate, navigation, children }: Props) {
  return (
    <>
      <link rel="stylesheet" href="/assets/legal.css?v=20261111-legal-1" />
      <a className="skip" href="#legal-content">본문으로 바로가기</a>
      <header className="header wrap legal-header">
        <Brand />
        <div className="header-actions public-header-actions">
          <PublicHeaderControls />
          <a className="nav-cta" href="/support">지원</a>
        </div>
      </header>
      <main className="legal-page wrap" id="main">
        <aside className="legal-nav" aria-label="문서 목차">
          <p className="eyebrow">{eyebrow}</p>
          {navigation.map((item, index) => (
            <a href={item.href} key={item.href}>
              <span>{String(index + 1).padStart(2, "0")}</span>{item.label}
            </a>
          ))}
          <div className="legal-nav-meta">
            <span>HOSTED SERVICE ONLY</span>
            <strong>시행일 · {effectiveDate} UTC</strong>
          </div>
        </aside>
        <article className="legal-document" id="legal-content" data-legal-document={kind}>
          <header className="legal-hero">
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            <p>{summary}</p>
            <div className="legal-effective"><span>시행일</span><strong>{effectiveDate} (UTC)</strong></div>
          </header>
          <div className="legal-callout">
            <strong>적용 범위</strong>
            <p>이 문서는 Vibe Memory 운영자가 제공하는 <code>vibememory.io</code> 호스팅 서비스에만 적용됩니다. 오픈소스 self-hosted 배포는 각 배포 운영자가 독립적으로 관리하며 이 문서의 적용 대상이 아닙니다.</p>
          </div>
          {children}
          <footer className="legal-document-footer">
            <Brand />
            <div><a href="/privacy">개인정보처리방침</a><a href="/terms">이용약관</a><a href="/support">지원</a></div>
            <span>© 2026 Vibe Memory</span>
          </footer>
        </article>
      </main>
      <script src="/assets/localized-pages.js?v=20261111-i18n-1" defer />
    </>
  );
}
