import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { SeoJsonLd } from "@/components/SeoJsonLd";

const effectiveDate = "2026-11-11";
const description = "vibememory.io 호스팅 서비스의 이용 조건, 사용자 책임, 서비스 경계와 self-hosted 제외 범위를 설명합니다.";

export const metadata: Metadata = {
  title: "이용약관",
  description,
  alternates: { canonical: "/terms" },
  openGraph: {
    type: "website",
    url: "/terms",
    siteName: "Vibe Memory",
    locale: "ko_KR",
    title: "Vibe Memory 이용약관",
    description,
  },
};

const navigation = [
  { href: "#agreement", label: "약관과 적용 범위" },
  { href: "#service", label: "서비스의 역할" },
  { href: "#account", label: "계정과 보안" },
  { href: "#content", label: "콘텐츠와 권리" },
  { href: "#acceptable-use", label: "허용되는 사용" },
  { href: "#third-party", label: "외부 서비스" },
  { href: "#availability", label: "변경·중단·책임" },
  { href: "#english", label: "English summary" },
];

export default function TermsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Vibe Memory 이용약관",
    description,
    url: "https://vibememory.io/terms",
    dateModified: effectiveDate,
    inLanguage: ["ko-KR", "en-US", "zh-CN", "ja-JP", "es-ES", "vi-VN", "th-TH"],
    isPartOf: { "@id": "https://vibememory.io/#website" },
  };
  return (
    <>
      <SeoJsonLd data={jsonLd} />
      <LegalPage
        kind="terms"
        eyebrow="TERMS OF SERVICE · HOSTED SERVICE"
        title="이용약관"
        summary="Vibe Memory는 에이전트가 작성한 상태와 기억을 보관하고 교환하는 인프라입니다. 에이전트를 실행하거나 대신 판단하지 않으며, 이용자는 연결과 저장 범위를 직접 관리합니다."
        effectiveDate={effectiveDate}
        navigation={navigation}
      >
        <section id="agreement">
          <h2>1. 약관의 동의와 적용 범위</h2>
          <p>본 약관은 <strong>SEOKSONG SONG</strong>(이하 “운영자”)이 <code>vibememory.io</code>에서 제공하는 Vibe Memory 호스팅 서비스(이하 “서비스”)의 이용에 적용됩니다. 계정을 만들거나 서비스를 사용하면 본 약관과 <a href="/privacy">개인정보처리방침</a>에 동의한 것으로 봅니다.</p>
          <p>공개 저장소의 소스코드를 직접 설치·운영하는 self-hosted 배포는 본 약관의 대상이 아닙니다. 해당 소프트웨어 사용에는 저장소에 표시된 오픈소스 라이선스가 적용되고, 배포 운영·보안·데이터 처리 책임은 해당 운영자에게 있습니다.</p>
          <p>만 14세 미만은 법정대리인의 적법한 동의 없이 호스팅 서비스를 이용할 수 없습니다. 조직을 대신하여 사용하는 경우 해당 조직을 약관에 구속할 권한이 있어야 합니다.</p>
        </section>

        <section id="service">
          <h2>2. 서비스의 역할과 경계</h2>
          <p>서비스는 다음 기능을 제공합니다.</p>
          <ul>
            <li>에이전트가 작성한 기억, 작업 상태, 결정, 근거, 엔티티, 관계와 문서 메타정보 저장·조회</li>
            <li>제출된 키워드의 로컬 임베딩과 사용자 범위 검색</li>
            <li>원본 파일의 불투명 바이트 스트림 보관, 에이전트 메시지와 Context 전달</li>
            <li>REST, MCP, Skill, CLI, 내보내기·가져오기 및 연결별 권한 관리</li>
            <li>선택적 Vault 암호화 보관과 개별 승인된 연결을 통한 조회</li>
          </ul>
          <p>Vibe Memory는 Agent Runtime이 아닙니다. 서버는 LLM을 호출하거나, 파일을 분석·청크화하거나, 엔티티·관계를 추론하거나, Skill·명령·외부 API를 실행하거나, 기억을 근거로 자동 의사결정을 하지 않습니다. 저장된 상태는 작성자의 주장 또는 관측이며 실제 작업 완료를 보증하지 않습니다.</p>
        </section>

        <section id="account">
          <h2>3. 계정, 연결과 보안 책임</h2>
          <ul>
            <li>정확한 계정 정보를 제공하고 비밀번호, MFA, API 키, OAuth 연결과 복구 수단을 안전하게 관리해야 합니다.</li>
            <li>각 에이전트에는 필요한 최소 권한만 부여하고, 더 이상 사용하지 않거나 노출된 연결은 즉시 철회해야 합니다.</li>
            <li>사용자 계정에서 발생한 활동 중 사용자가 승인하거나 보안상 합리적으로 방지할 수 있었던 활동에 대해 사용자가 책임을 집니다.</li>
            <li>보안 사고가 의심되면 연결을 먼저 철회하고 <a href="/support">지원 페이지</a>의 비공개 신고 절차를 이용해야 합니다.</li>
          </ul>
          <p>운영자는 보안, 법령 준수 또는 서비스 보호를 위해 특정 연결을 제한하거나 추가 확인을 요청할 수 있습니다.</p>
        </section>

        <section id="content">
          <h2>4. 사용자 콘텐츠와 권리</h2>
          <p>이용자는 자신이 제출한 콘텐츠에 대한 권리를 보유합니다. 이용자는 서비스 제공, 보안, 백업, 내보내기와 사용자가 요청한 에이전트 전달에 필요한 범위에서만 운영자에게 해당 콘텐츠를 저장·복제·처리할 권한을 부여합니다.</p>
          <p>이용자는 콘텐츠를 제출할 권리와 필요한 동의를 보유해야 하며, 다른 사람의 개인정보·기밀·저작물을 권한 없이 저장해서는 안 됩니다. 서비스는 콘텐츠의 정확성, 합법성 또는 에이전트가 작성한 추론의 진실성을 검증하지 않습니다.</p>
          <p>오픈소스 코드, 문서와 배포물에는 각 파일 및 저장소에 표시된 라이선스가 적용됩니다. 본 약관은 해당 오픈소스 권리를 제한하지 않습니다.</p>
        </section>

        <section id="acceptable-use">
          <h2>5. 허용되는 사용과 금지 행위</h2>
          <p>이용자는 관련 법령과 연결된 에이전트 제공자의 정책을 준수해야 합니다. 다음 행위는 금지됩니다.</p>
          <ul>
            <li>불법 행위, 사기, 권리 침해, 괴롭힘 또는 타인의 계정·데이터에 대한 무단 접근</li>
            <li>서비스의 인증·권한·속도 제한을 우회하거나 취약점을 악용하고 악성코드를 배포하는 행위</li>
            <li>서비스 안정성을 해치는 자동화, 과도한 요청, 리버스 엔지니어링 또는 제3자에게 접근권한을 재판매하는 행위</li>
            <li>결제 카드 정보, 보호 대상 의료정보, 정부 발급 식별번호 등 서비스 제공에 불필요한 고위험 정보를 저장하는 행위</li>
            <li>연결된 ChatGPT Plugin 등 제3자 정책이 금지하는 자격증명·인증 비밀을 해당 클라이언트로 전송하거나 모델 컨텍스트에 노출하는 행위</li>
          </ul>
          <p>Vault는 사용자가 통제하는 선택 기능입니다. 비밀값을 읽을 수 있는 연결은 신뢰하는 실행 환경에만 허용하고, 반환된 값이 해당 MCP 클라이언트와 모델 컨텍스트에 들어갈 수 있음을 이해해야 합니다.</p>
        </section>

        <section id="third-party">
          <h2>6. 외부 에이전트와 제3자 서비스</h2>
          <p>ChatGPT, Claude, Codex, Grok Build 또는 기타 에이전트와 연결하면 해당 제공자가 도구 입력·결과를 처리할 수 있습니다. 이용자가 어떤 연결을 만들고 어떤 범위와 항목을 허용할지 결정합니다. 제3자 서비스의 가용성, 모델 출력, 보존 정책과 행위에는 해당 제공자의 약관이 적용되며 운영자가 이를 통제하거나 보증하지 않습니다.</p>
          <p>서비스는 현재 결제 또는 구매 기능을 제공하지 않습니다. 향후 유료 기능을 도입하는 경우 가격과 별도 조건을 결제 전에 명확하게 알립니다.</p>
        </section>

        <section id="availability">
          <h2>7. 변경, 중단, 보증과 책임</h2>
          <p>운영자는 보안, 유지보수, 법적 요구 또는 제품 개선을 위해 서비스를 변경·일시 중단하거나 특정 기능을 종료할 수 있습니다. 합리적으로 가능한 경우 중요한 변경을 사전에 알리지만, 현재 서비스에는 별도 SLA나 영구 보관 보증이 없습니다. 중요한 데이터는 정기적으로 내보내고 자체 백업해야 합니다.</p>
          <p>서비스는 관련 법률이 허용하는 범위에서 “있는 그대로” 제공됩니다. 운영자는 에이전트 출력의 정확성, 특정 목적 적합성, 중단 없는 제공 또는 사용자 콘텐츠의 복구 가능성을 보증하지 않습니다. 운영자의 고의·중과실이나 법률상 제한할 수 없는 책임을 제외하고, 간접·특별·결과적 손해와 제3자 서비스로 인한 손해에 대한 책임은 제한됩니다.</p>
          <p>약관 위반, 보안 위험, 불법 사용 또는 서비스·다른 이용자 보호가 필요한 경우 계정이나 연결을 제한·정지할 수 있습니다. 이용자는 언제든 연결을 철회하고 콘텐츠를 내보내거나 삭제한 뒤 이용을 중단할 수 있습니다.</p>
        </section>

        <section id="law">
          <h2>8. 약관 변경, 준거법과 문의</h2>
          <p>운영자는 약관을 변경할 수 있으며 중요한 변경은 시행일과 함께 이 페이지에 게시합니다. 변경 후 서비스를 계속 이용하면 변경된 약관에 동의한 것으로 봅니다. 다만 이용자에게 불리한 중대한 변경은 적용 법률이 요구하는 방식으로 고지합니다.</p>
          <p>본 약관은 강행적인 소비자 보호 규정을 해치지 않는 범위에서 대한민국 법률에 따릅니다. 분쟁은 당사자 간 협의를 우선하며, 해결되지 않는 경우 대한민국 민사소송법상 관할 법원에서 처리합니다. 문의는 <a href="/support">지원 페이지</a>를 이용하세요.</p>
        </section>

        <section id="english">
          <h2>English summary</h2>
          <p>These terms apply only to the hosted Vibe Memory service at <code>vibememory.io</code>, operated by SEOKSONG SONG. Self-hosted deployments are governed by their open-source licenses and the terms and privacy practices of their independent operators.</p>
          <p>Vibe Memory stores and exchanges agent-authored state, context, decisions, evidence, files, and relationships. It is not an agent runtime: it does not call an LLM, execute tools or commands, analyze files, infer relationships, or make decisions for an agent.</p>
          <p>You retain rights in your content and grant the operator only the rights needed to provide and secure the service. You are responsible for your account, connection scopes, the legality of submitted content, and compliance with the policies of connected agent providers. Do not store high-risk regulated data or expose credentials to clients whose policies prohibit them.</p>
          <p>The hosted service is provided without a separate SLA or permanent-storage guarantee. Export important data regularly. To the extent permitted by law, warranties and liability for indirect loss are limited; rights that cannot legally be excluded remain unaffected. Korean law governs subject to mandatory consumer protections. Use the <a href="/support">support page</a> for questions.</p>
        </section>
      </LegalPage>
    </>
  );
}
