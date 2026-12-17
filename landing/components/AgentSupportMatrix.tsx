import support from "@/data/agent-support.json";

const statusLabels: Record<string, string> = {
  supported: "지원됨",
  in_progress: "개발 중",
  planned: "예정",
  unsupported: "미지원",
  unverified: "미검증",
};

function UiIcon({ name, className = "" }: { name: string; className?: string }) {
  return <svg className={`svg-icon ${className}`} aria-hidden="true"><use href={`/assets/icons.svg#${name}`} /></svg>;
}

export function AgentSupportMatrix() {
  return (
    <section className="agent-guide-directory section wrap presentation-slide" data-slide="11" data-slide-label="HARNESS GUIDES" id="agent-support">
      <div className="agent-guide-directory-heading">
        <div>
          <p className="eyebrow">VERIFIED HARNESS GUIDES · UTC {support.verified_at.slice(0, 10)}</p>
          <h2>코딩 에이전트별<br />설치 안내</h2>
        </div>
        <p>자동 불러오기와 체크포인트는 각 제품의 Hook 방식에 맞춰 설정됩니다.</p>
      </div>
      <div className="agent-guide-directory-grid">
        {support.agents.map((agent) => (
          <a className="agent-guide-directory-card" href={agent.installation_url} key={agent.id}>
            <div>
              <span className={`agent-support-icon ${agent.id === "codex" || agent.id === "hermes" || agent.id === "cursor" ? "is-dark" : ""}`}>
                <img src={agent.icon} alt="" width="28" height="28" />
              </span>
              <span><strong>{agent.name}</strong><small className={`support-status is-${agent.overall_status}`}>{statusLabels[agent.overall_status]}</small></span>
            </div>
            <UiIcon name="arrow-right" />
          </a>
        ))}
      </div>
    </section>
  );
}
