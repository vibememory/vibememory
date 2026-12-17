import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_agent_support_matrix_is_shared_and_honest():
    data = json.loads((ROOT / "landing/data/agent-support.json").read_text())
    harnesses = json.loads((ROOT / "landing/data/harness-guides.json").read_text())
    assert data["time_basis"] == "UTC"
    assert data["sse_required"] is False
    assert {agent["id"] for agent in data["agents"]} == {
        "claude-code",
        "codex",
        "cursor",
        "muse",
        "hermes",
        "openclaw",
        "antigravity",
    }
    harness_routes = {f"/guide/{guide['slug']}" for guide in harnesses["guides"]}
    for agent in data["agents"]:
        assert agent["overall_status"] in {
            "supported",
            "in_progress",
            "planned",
            "unsupported",
            "unverified",
        }
        assert agent["verified_version"]
        assert agent["limitations"]
        assert agent["installation_url"] in harness_routes
        assert (ROOT / "landing/public" / agent["icon"].lstrip("/")).is_file()

    component = (ROOT / "landing/components/AgentSupportMatrix.tsx").read_text()
    assert 'from "@/data/agent-support.json"' in component
    assert "support.agents.map" in component
    assert "agent.installation_url" in component


def test_product_harness_guides_cover_every_supported_agent():
    support = json.loads((ROOT / "landing/data/agent-support.json").read_text())
    data = json.loads((ROOT / "landing/data/harness-guides.json").read_text())
    guides = data["guides"]

    assert data["time_basis"] == "UTC"
    assert data["verified_at"].endswith("Z")
    assert {guide["id"] for guide in guides} == {agent["id"] for agent in support["agents"]}
    assert len({guide["slug"] for guide in guides}) == len(guides)
    for guide in guides:
        assert guide["minimum_version"]
        assert guide["install_commands"]
        assert guide["mcp_commands"]
        assert guide["hook_adapter"]
        assert guide["config_paths"]
        assert guide["events"]
        assert guide["verify_commands"]
        assert guide["update_commands"]
        assert guide["uninstall_commands"]
        assert guide["limitation"]
        assert all(item["url"].startswith("https://") for item in guide["official_docs"])

    assert (ROOT / "landing/app/guide/harnesses/page.tsx").is_file()
    assert (ROOT / "landing/app/guide/[harness]/page.tsx").is_file()
    assert (ROOT / "landing/components/HarnessGuidePage.tsx").is_file()
    assert (ROOT / "landing/public/assets/harness-guide.css").is_file()


def test_generated_agent_support_document_is_current():
    completed = subprocess.run(
        [sys.executable, str(ROOT / "scripts/render_agent_support.py"), "--check"],
        text=True,
        capture_output=True,
        check=False,
    )
    assert completed.returncode == 0, completed.stdout + completed.stderr


def test_harness_release_information_is_separate_from_tested_floor():
    support = json.loads((ROOT / "landing/data/agent-support.json").read_text())
    guides = json.loads((ROOT / "landing/data/harness-guides.json").read_text())
    assert support["version_checked_at"].endswith("Z")
    assert guides["version_checked_at"] == support["version_checked_at"]
    by_id = {agent["id"]: agent for agent in support["agents"]}
    for guide in guides["guides"]:
        agent = by_id[guide["id"]]
        assert guide.get("latest_version") == agent.get("latest_version")
        assert guide.get("latest_version_url") == agent.get("latest_version_url")
        if guide["id"] != "antigravity":
            assert guide["latest_version"]
            assert guide["latest_version_url"].startswith("https://")
            assert guide["minimum_version"] != guide["latest_version"]


def test_harness_examples_follow_current_command_and_permission_contracts():
    data = json.loads((ROOT / "landing/data/harness-guides.json").read_text())
    guides = {guide["id"]: guide for guide in data["guides"]}
    assert "muse mcp login vibe-memory" in guides["muse"]["mcp_commands"]
    assert '"transport": "streamable_http"' in guides["muse"]["mcp_commands"][0]
    assert "/reload mcp" in guides["hermes"]["mcp_commands"]
    assert "allowPromptModification" in guides["openclaw"]["install_note"]
    assert "allowPromptInjection" not in (ROOT / "docs/agent-hooks.md").read_text()
    prompt = (ROOT / "landing/public/assets/install-prompt.js").read_text()
    assert "allowPromptInjection" not in prompt
    assert "`${base}/downloads/vibe-memory-skill.zip`" in prompt


def test_grok_build_brand_keeps_cursor_hook_paths_and_guide_link():
    support = json.loads((ROOT / "landing/data/agent-support.json").read_text())
    data = json.loads((ROOT / "landing/data/harness-guides.json").read_text())
    agent = next(agent for agent in support["agents"] if agent["id"] == "cursor")
    guide = next(guide for guide in data["guides"] if guide["id"] == "cursor")
    assert agent["name"] == guide["name"] == "Grok Build"
    assert guide["slug"] == "cursor"
    assert agent["installation_url"] == "/guide/cursor"
    assert ".cursor/hooks.json" in guide["config_paths"]
    assert any("grok.com/news/cursor-is-now-grok-build" in doc["url"] for doc in guide["official_docs"])
