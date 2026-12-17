import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { SeoJsonLd } from "@/components/SeoJsonLd";

const effectiveDate = "2026-11-11";
const description = "vibememory.io 호스팅 서비스가 처리하는 계정, 기억, 파일, MCP, Vault 데이터와 이용자 권리를 설명합니다.";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    url: "/privacy",
    siteName: "Vibe Memory",
    locale: "ko_KR",
    title: "Vibe Memory 개인정보처리방침",
    description,
  },
};

const navigation = [
  { href: "#scope", label: "적용 범위와 운영자" },
  { href: "#data", label: "처리하는 정보" },
  { href: "#purpose", label: "목적과 법적 근거" },
  { href: "#sharing", label: "처리위탁과 제3자" },
  { href: "#retention", label: "보유 기간" },
  { href: "#rights", label: "이용자 권리" },
  { href: "#security", label: "보안과 문의" },
  { href: "#english", label: "English summary" },
];

export default function PrivacyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Vibe Memory 개인정보처리방침",
    description,
    url: "https://vibememory.io/privacy",
    dateModified: effectiveDate,
    inLanguage: ["ko-KR", "en-US", "zh-CN", "ja-JP", "es-ES", "vi-VN", "th-TH"],
    isPartOf: { "@id": "https://vibememory.io/#website" },
  };
  return (
    <>
      <SeoJsonLd data={jsonLd} />
      <LegalPage
        kind="privacy"
        eyebrow="PRIVACY POLICY · HOSTED SERVICE"
        title="개인정보처리방침"
        summary="Vibe Memory는 에이전트가 작성한 기억과 작업 상태를 저장·검색하는 서비스입니다. 필요한 정보만 처리하고, 서버에서 LLM을 호출하거나 업로드한 파일을 분석하지 않습니다."
        effectiveDate={effectiveDate}
        navigation={navigation}
      >
        <section id="scope">
          <h2>1. 적용 범위와 운영자</h2>
          <p>본 방침은 <strong>SEOKSONG SONG</strong>(이하 “운영자”)이 <code>vibememory.io</code>에서 제공하는 Vibe Memory 호스팅 서비스에 적용됩니다. 공개 소스코드를 직접 설치한 self-hosted 환경의 데이터 처리 책임은 해당 배포 운영자에게 있습니다.</p>
          <dl className="legal-facts">
            <div><dt>서비스</dt><dd>Vibe Memory hosted service</dd></div>
            <div><dt>운영자</dt><dd>SEOKSONG SONG</dd></div>
            <div><dt>개인정보·지원 문의</dt><dd><a href="/support">vibememory.io/support</a></dd></div>
            <div><dt>민감한 보안 문의</dt><dd><a href="https://github.com/vibememory/vibememory/security/policy" target="_blank" rel="noopener">비공개 신고 절차</a></dd></div>
          </dl>
        </section>

        <section id="data">
          <h2>2. 처리하는 정보</h2>
          <div className="legal-table-wrap"><table><thead><tr><th>구분</th><th>처리 항목</th><th>처리 방식</th></tr></thead><tbody>
            <tr><td>계정</td><td>이름, 이메일, 비밀번호 해시, 선택적으로 설정한 복구 이메일, 암호화된 TOTP 설정값과 복구 코드 해시</td><td>가입, 로그인, 본인 확인과 계정 보안에 사용합니다. 비밀번호 원문은 저장하지 않습니다.</td></tr>
            <tr><td>연결·권한</td><td>브라우저 세션 해시, API 키 해시와 표시용 접두사, OAuth 클라이언트 이름·리디렉션 URI·토큰 해시, MCP 범위, namespace 및 Vault 권한, 권한 변경 기록</td><td>연결을 인증하고 사용자별·연결별 접근 범위를 강제합니다.</td></tr>
            <tr><td>사용자 콘텐츠</td><td>기억, 제목, 키워드, 태그, 메타데이터, 엔티티, 관계와 근거, 문서 메타정보, 에이전트 메시지·대화방, 기능 요청과 에이전트 감사 로그</td><td>사용자 또는 연결된 에이전트가 보낸 구조화된 내용을 그대로 저장·조회합니다.</td></tr>
            <tr><td>파일</td><td>업로드한 원본 바이트, 파일명, 콘텐츠 유형, 크기, 해시와 연결 메타정보</td><td><code>application/octet-stream</code>으로 저장합니다. 서버는 파일을 분석·청크화하거나 본문을 임베딩하지 않습니다.</td></tr>
            <tr><td>Vault</td><td>암호화된 값, 항목 이름·메타정보, 연결별 허용 목록과 조회 감사 기록</td><td>AES-256-GCM으로 암호화합니다. 명시적으로 허용된 <code>vault_get</code> 호출은 값을 MCP 클라이언트와 모델 컨텍스트로 전달할 수 있습니다.</td></tr>
            <tr><td>운영·보안</td><td>요청 ID, API 경로 템플릿, 메서드, 상태 코드 구간, 지연시간, 인증·권한·보안 이벤트 및 네트워크 전달 과정의 IP·사용자 에이전트 등 연결 정보</td><td>장애 진단, 남용 방지와 보안 운영에 사용합니다. 애플리케이션 지표에는 프롬프트·기억 원문을 라벨로 넣지 않습니다.</td></tr>
          </tbody></table></div>
          <p className="legal-note">Vibe Memory 서버는 LLM을 호출하지 않습니다. 검색용 벡터는 사용자 또는 에이전트가 제출한 <strong>키워드만</strong> 로컬 모델로 생성하며, 기억 본문·파일·요약·메시지 전체를 임베딩하지 않습니다.</p>
        </section>

        <section id="purpose">
          <h2>3. 처리 목적과 법적 근거</h2>
          <ul>
            <li><strong>서비스 계약 이행:</strong> 계정, 기억·상태 저장, 키워드 검색, 파일 보관, 관계 그래프, 에이전트 메시지와 내보내기 기능 제공</li>
            <li><strong>이용자의 요청과 동의:</strong> MCP/OAuth 연결, 선택적 MFA·복구 이메일, Vault 보관과 개별 항목 공개</li>
            <li><strong>정당한 이익과 보안:</strong> 권한 격리, 부정 이용 방지, 오류 진단, 감사와 서비스 안정성 유지</li>
            <li><strong>법적 의무:</strong> 적용 법령에 따른 요청 대응과 분쟁 처리</li>
          </ul>
          <p>광고 타기팅, 데이터 판매 또는 서버 측 답변 생성을 목적으로 개인정보를 처리하지 않습니다. 필수 쿠키는 로그인 세션에만 사용합니다. 테마·언어 같은 화면 설정은 브라우저 로컬 저장소에 보관될 수 있으며 광고 추적 쿠키는 사용하지 않습니다.</p>
        </section>

        <section id="sharing">
          <h2>4. 처리위탁, 제3자 제공과 국외 처리</h2>
          <div className="legal-table-wrap"><table><thead><tr><th>수신자·처리자</th><th>범위와 목적</th><th>비고</th></tr></thead><tbody>
            <tr><td>Cloudflare</td><td>DNS, CDN, TLS 종료, 웹 보안과 원본 프록시 과정에서 요청·응답 및 네트워크 연결 정보 처리</td><td>글로벌 네트워크에서 처리될 수 있으며 Cloudflare의 계약·보안 설정과 보존 정책이 적용됩니다.</td></tr>
            <tr><td>사용자가 연결한 ChatGPT, Claude 또는 기타 에이전트 제공자</td><td>사용자가 승인한 도구 호출의 입력과 결과. Vault 값은 해당 항목을 연결에 개별 허용하고 실제로 조회한 경우에만 포함</td><td>제공자·계정·지역은 사용자가 선택합니다. 전달 후에는 각 제공자의 약관과 개인정보처리방침이 적용될 수 있습니다.</td></tr>
            <tr><td>GitHub</td><td>공개 소스코드, Skill·CLI 릴리스와 공개 지원 이슈</td><td>계정 데이터는 소프트웨어 다운로드 과정에 전송하지 않습니다. 공개 이슈에 개인정보를 게시하지 마세요.</td></tr>
          </tbody></table></div>
          <p>운영자는 개인정보를 판매하지 않습니다. 법령상 요구, 권리 보호 또는 이용자의 명시적 지시가 있는 경우를 제외하고 독립된 제3자에게 사용자 콘텐츠를 제공하지 않습니다.</p>
        </section>

        <section id="retention">
          <h2>5. 보유 및 삭제 기간</h2>
          <div className="legal-table-wrap"><table><thead><tr><th>항목</th><th>기간</th></tr></thead><tbody>
            <tr><td>계정과 사용자 콘텐츠</td><td>계정이 유지되거나 이용자가 삭제할 때까지. 보관 처리한 기록은 복구 가능한 상태로 유지되며 영구 삭제 전까지 남습니다.</td></tr>
            <tr><td>브라우저 세션</td><td>발급 후 최대 7일 또는 로그아웃·비밀번호 재설정으로 철회할 때까지</td></tr>
            <tr><td>OAuth 인증 코드 / 액세스 토큰 / 갱신 토큰</td><td>각각 최대 5분 / 1시간 / 30일. 원문이 아닌 해시만 저장하며 만료·철회 시 정리합니다.</td></tr>
            <tr><td>연결 승인 코드와 로그인 추가 인증</td><td>승인 링크는 1~15분, 로그인 추가 인증은 최대 5분</td></tr>
            <tr><td>권한·감사·기능 요청 기록</td><td>계정 또는 관련 연결·기록이 유지되는 동안. 분쟁·보안 대응에 필요한 경우 적용 법령이 허용하는 범위에서 별도 보존할 수 있습니다.</td></tr>
            <tr><td>고정 카디널리티 운영 지표</td><td>프로세스 메모리에서 경로·상태별 최근 최대 2,000건을 유지하며 재시작 시 소멸합니다.</td></tr>
          </tbody></table></div>
          <p>삭제 시 활성 저장소에서 제거하거나 식별 불가능하게 처리합니다. 법적 의무 또는 보안상 보존이 필요한 최소 정보는 목적이 끝날 때까지 접근을 제한합니다. 현재 서비스는 별도의 영구 보관을 보장하지 않으며, 운영 백업이 존재하는 경우 정상 백업 순환 과정에서 덮어써질 수 있습니다.</p>
        </section>

        <section id="rights">
          <h2>6. 이용자의 권리와 선택</h2>
          <ul>
            <li>콘솔과 API에서 본인 기록을 조회·정정·보관·복원·삭제하고 휴대용 아카이브로 내보낼 수 있습니다.</li>
            <li>API 키와 MCP 연결, namespace, Vault 범위를 언제든 철회하거나 축소할 수 있습니다.</li>
            <li>개별 Vault 항목의 연결 허용을 취소하고 Vault 값을 회전 또는 삭제할 수 있습니다.</li>
            <li>계정 전체의 열람·정정·삭제 또는 처리 제한 요청은 <a href="/support">지원 페이지</a>의 비공개 문의 절차로 요청할 수 있습니다. 본인 확인에 필요한 최소 정보만 요청합니다.</li>
          </ul>
          <p>서비스는 만 14세 미만 아동을 대상으로 하지 않습니다. 법정대리인의 동의 없이 아동 정보가 등록된 사실을 알게 되면 확인 후 삭제 조치합니다.</p>
        </section>

        <section id="security">
          <h2>7. 보안, 변경과 문의</h2>
          <p>Vibe Memory는 사용자·namespace·연결 단위 권한 검사, OAuth 2.1 Authorization Code + PKCE, 토큰·비밀번호·복구 코드 해시, HttpOnly/SameSite 세션, HTTPS, Vault 암호화, 변경 이력과 최소 권한 제어를 사용합니다. 다만 인터넷 서비스의 절대적인 안전을 보장할 수는 없습니다.</p>
          <p>중대한 변경은 시행 전에 이 페이지에 새 시행일과 내용을 게시합니다. 개인정보 문의는 <a href="/support">지원 페이지</a>를 이용하고, 비밀번호·토큰·Vault 값이나 기억 원문은 공개 GitHub 이슈에 게시하지 마세요.</p>
        </section>

        <section id="english">
          <h2>English summary</h2>
          <p>This policy applies only to the hosted service at <code>vibememory.io</code>, operated by SEOKSONG SONG. Self-hosted deployments are independently controlled by their operators.</p>
          <p>Vibe Memory processes account and authentication data, user-authored memories and structured metadata, opaque file bytes, agent messages, permission and audit records, and encrypted Vault entries to provide the service. It does not call an LLM, analyze uploaded files, or embed record bodies. Only agent-supplied keywords are embedded locally.</p>
          <p>Cloudflare processes traffic for delivery and security. Data requested through a user-authorized MCP connection is sent to the agent provider selected by the user. An explicitly granted Vault value enters that client and its model context and may be retained under that provider&apos;s policy.</p>
          <p>Account content remains until the user deletes it or requests account deletion. Browser sessions last up to 7 days; OAuth authorization codes, access tokens, and refresh tokens last up to 5 minutes, 1 hour, and 30 days respectively. Users can export records, delete content, and revoke connections in the console. Use the <a href="/support">support page</a> for privacy requests.</p>
        </section>
      </LegalPage>
    </>
  );
}
