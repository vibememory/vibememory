# 에이전트 지원 현황

> 이 문서는 `landing/data/agent-support.json`에서 생성됩니다. 직접 수정하지 마세요.

최종 검증: **2026-12-17T03:56:26Z** (UTC)
공개 버전 확인: **2026-12-17T04:11:15Z** (UTC). 아래 공개 버전은 배포 어댑터의 실행 검증 버전과 다를 수 있습니다.
이 기능에 SSE 필요: **아니요**

| 에이전트 | Skill | MCP | Hook 불러오기 | Hook 체크포인트 | 상태 | 설치 |
| --- | --- | --- | --- | --- | --- | --- |
| Claude Code | 지원됨 | 지원됨 | 지원됨 | 지원됨 | 지원됨 | [가이드](https://vibememory.io/guide/claude-code) |
| OpenAI Codex | 지원됨 | 지원됨 | 지원됨 | 지원됨 | 지원됨 | [가이드](https://vibememory.io/guide/codex) |
| Grok Build | 지원됨 | 지원됨 | 지원됨 | 지원됨 | 지원됨 | [가이드](https://vibememory.io/guide/cursor) |
| Muse Code | 지원됨 | 지원됨 | 지원됨 | 지원됨 | 지원됨 | [가이드](https://vibememory.io/guide/muse-code) |
| Hermes Agent | 지원됨 | 지원됨 | 지원됨 | 지원됨 | 지원됨 | [가이드](https://vibememory.io/guide/hermes) |
| Google Antigravity | 지원됨 | 지원됨 | 지원됨 | 지원됨 | 지원됨 | [가이드](https://vibememory.io/guide/antigravity) |
| OpenClaw | 지원됨 | 지원됨 | 지원됨 | 지원됨 | 지원됨 | [가이드](https://vibememory.io/guide/openclaw) |

## 세부 검증 정보

### Claude Code

- 최소 버전: 2.1.275
- 검증 기준: 2.1.275+ marketplace hook contract
- 최신 공개 버전: [2.1.351](https://github.com/anthropics/claude-code/releases/tag/v2.1.351)
- 실행 환경: Claude Code CLI on Linux, macOS, or Windows
- 이벤트 매핑: SessionStart → recall, Stop → checkpoint reminder, PreCompact → pending marker
- 제한사항: Install the marketplace plugin or the manual hooks, never both. The native CLI must be available on PATH and hooks remain fail-open.

### OpenAI Codex

- 최소 버전: 0.166.0
- 검증 기준: codex-cli 0.166.0
- 최신 공개 버전: [0.178.0](https://github.com/openai/codex/releases/tag/rust-v0.178.0)
- 실행 환경: Codex CLI or desktop with local command execution
- 이벤트 매핑: SessionStart → recall, Stop → checkpoint reminder, PreCompact → pending marker
- 제한사항: The user must review and trust the hooks. Local command hooks do not run in Work Cloud; enterprise-managed MCP tool hooks are a separate contract.

### Grok Build

- 최소 버전: Cursor 1.7.0 (tested contract)
- 검증 기준: Cursor 1.7+ Agents Window hook contract + adapter tests; Grok Build runtime not exercised
- 최신 공개 버전: [3.35.4](https://cursor.com/download)
- 실행 환경: Cursor/Grok Build Agents Window with local command hooks and Python 3
- 이벤트 매핑: sessionStart → recall, stop → one bounded checkpoint follow-up, preCompact → pending marker
- 제한사항: This adapter targets the Agents Window contract. Cloud Agent and Terminal UI hook support differs. stop loop_limit stays at 1; preCompact is observation-only.

### Muse Code

- 최소 버전: 1.3.0
- 검증 기준: Muse Code 1.3.0 official hook contract + manifest tests
- 최신 공개 버전: [1.4.13](https://www.musemuse.dev/docs/muse-code/changelog)
- 실행 환경: Muse Code terminal or CI on Linux, macOS, or Windows
- 이벤트 매핑: SessionStart → recall, Stop → checkpoint reminder, PreCompact → pending marker
- 제한사항: Project hooks run only after workspace trust. Muse Code has no per-hook trust command; restart a session after edits and inspect startup diagnostics.

### Hermes Agent

- 최소 버전: 0.22.5 verified floor; earlier hook release not established
- 검증 기준: Hermes Agent 0.22.5 official contract + adapter tests
- 최신 공개 버전: [1.0.6](https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.6)
- 실행 환경: Hermes CLI, Gateway, Desktop, TUI, or dashboard chat
- 이벤트 매핑: pre_llm_call → recall/next-turn checkpoint, pre_verify → coding checkpoint, post_compaction → pending marker
- 제한사항: Shell hooks require first-use consent. Non-coding final turns may checkpoint on the next prompt because on_session_end is observation-only.

### Google Antigravity

- 최소 버전: App, CLI, or IDE with Skills, MCP, and lifecycle hooks
- 검증 기준: Official Antigravity docs reviewed 2026-12-17; adapter contract tests (runtime not exercised)
- 실행 환경: Antigravity App, CLI, or IDE with local command hooks
- 이벤트 매핑: SessionStart → recall, Stop → one checkpoint continuation
- 제한사항: Project hooks require workspace trust. Stop can continue once; Antigravity has no PreCompact hook. Remote sessions need a separately installed Skill and may not run local command hooks.

### OpenClaw

- 최소 버전: 2026.10.9
- 검증 기준: OpenClaw 2026.10.9 isolated runtime load + adapter tests
- 최신 공개 버전: [2026.12.13](https://github.com/openclaw/openclaw/releases/tag/v2026.12.13)
- 실행 환경: OpenClaw Gateway with native plugins enabled
- 이벤트 매핑: before_prompt_build → recall, before_agent_finalize → checkpoint revision, before_compaction → pending marker
- 제한사항: Review conversation access and prompt modification permissions separately. A harness that does not emit before_agent_finalize cannot force the checkpoint pass.

## 상태 기준

- **지원됨**: 배포 어댑터와 회귀 테스트가 있으며 공식 확장 지점에 매핑됨.
- **개발 중**: 구현은 있으나 수용 테스트가 끝나지 않음.
- **예정**: 설계 또는 백로그만 존재함.
- **미지원**: 현재 제품 확장 지점으로 제공할 수 없음.
- **미검증**: 구현 또는 공식 계약을 현재 버전에서 확인하지 못함.

Hook은 대화 원문을 저장하지 않습니다. 연결된 에이전트가 현재 맥락에서 durable delta를 선별하고 기존 CLI/MCP 요청으로 저장합니다. 상세 설치·제거·복구는 [Agent lifecycle hooks](agent-hooks.md)를 참고하세요.
