# Agent lifecycle hooks

Vibe Memory ships a Claude Code marketplace plugin and matching native CLI hook
commands. The hooks never send a transcript, hidden reasoning, file contents, or
environment variables to the service. They use only the project directory name,
the local Git state fingerprint, compact search results, and queued handoffs.

Start with the [product guide index](https://vibememory.io/guide/harnesses) and
open the exact guide for Claude Code, Codex, Cursor, Muse Code, Hermes Agent,
OpenClaw, or Google Antigravity. Event names, configuration locations, consent flows, and payload
contracts are product-specific; never translate one harness configuration into
another.

## Claude Code plugin

Install the current native CLI first and make the verified `vibe-memory` binary
available on `PATH`. Then, inside Claude Code 2.1.275 or later, open the plugin
review screen directly:

```text
/plugin install vibe-memory --marketplace vibememory/vibememory
```

Choose user, project, or local scope in Claude Code's review UI. On older Claude
Code versions, register the marketplace and install in two steps:

```text
/plugin marketplace add vibememory/vibememory
/plugin install vibe-memory@vibe-memory
```

The plugin packages `SessionStart`, `Stop`, and `PreCompact` command hooks using
Claude Code's standard `hooks/hooks.json` layout. A missing CLI, expired login,
network failure, timeout, or malformed hook input is logged and exits successfully;
it never blocks a response, tool call, or compaction.

If marketplace plugins are unavailable, merge the following entries into the
existing top-level `hooks` object in `~/.claude/settings.json` (user scope) or
`.claude/settings.json` (project scope). Do not replace unrelated existing hook
arrays; append the Vibe Memory groups for the same event instead.

```json
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "vibe-memory",
            "args": ["hook", "session-start"],
            "timeout": 10
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "vibe-memory",
            "args": ["hook", "stop"],
            "timeout": 5
          }
        ]
      }
    ],
    "PreCompact": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "vibe-memory",
            "args": ["hook", "pre-compact"],
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

The plugin and manual configuration are alternatives. Do not enable both, or
each lifecycle event will run twice.

### Hook behavior

- `vibe-memory hook session-start` derives the repository directory name and,
  when available, the local branch and abbreviated commit as search keywords,
  then fetches a bounded candidate set. It excludes only session checkpoints whose
  server-provided `correction_status` is exactly `superseded`, and puts the
  newest current checkpoint before related facts and decisions. Conflicts,
  cycles, partial corrections, and unresolved claims remain eligible for the
  four-record output. It also checks up to four queued handoffs and injects a
  compact untrusted-data reminder before the first prompt.
- `vibe-memory hook stop` fingerprints `HEAD` plus porcelain Git status. It emits
  one checkpoint reminder with the local branch, abbreviated commit, and
  clean/dirty state when that fingerprint changes or 20 minutes elapse,
  and records its state in the local Vibe Memory config directory. An immediately
  repeated Stop event with the same state stays silent.
- `vibe-memory hook pre-compact` records a local pending marker and does not block
  compaction. Claude Code currently does not support adding model context from a
  `PreCompact` hook without using a blocking decision, so the following
  `SessionStart` event with source `compact` delivers the reminder safely.

The reminder makes the boundary explicit: Git cannot recover uncommitted content,
and no file content is read or copied by the hook. The local hook state contains
hashes, timestamps, and a boolean marker only. It
does not contain credentials or conversation text. Delete `hook-state.json` next
to `client.json` to reset deduplication without disconnecting the CLI.

## Codex

Codex CLI/Desktop 0.166.0 or later discovers user hooks at
`~/.codex/hooks.json` and project hooks at `.codex/hooks.json`. Copy or merge
`agent-adapters/codex/hooks.json` into one of those locations after putting the
verified `vibe-memory` binary on `PATH`. Do not overwrite unrelated hook groups.

Open `/hooks` in Codex, review the exact definitions, and trust the three Vibe
Memory hooks. `SessionStart`, `Stop`, and `PreCompact` map directly to the CLI
contract. Disable or remove individual entries in `/hooks`, or delete only the
Vibe Memory groups from the chosen file, to opt out. Re-copy the shipped file
after an upgrade and review its new hash. Command hooks require local execution;
they do not run in Work Cloud without local access.

## Grok Build (formerly Cursor)

Grok Build's Agents Window still loads user hooks from `~/.cursor/hooks.json` and
project hooks from `.cursor/hooks.json`. The adapter's tested floor is the
Cursor 1.7.0 hook contract; a live Grok Build runtime test is pending. Its
lowercase event names and JSON answer
schema are not compatible with the native CLI output, so use the reviewed
translation adapter instead of copying the Codex or Muse manifest.

Copy `agent-adapters/cursor/vibe_memory_hook.py` to an operator-reviewed absolute
path. Merge only the three Vibe Memory entries from `hooks.example.json` into the
chosen Cursor hooks file and replace `/ABSOLUTE/PATH`. On Windows, replace
`python3` with `py`. Keep `failClosed: false` and the Stop hook's `loop_limit: 1`.

The adapter maps `sessionStart` output to `additional_context`, maps a
deduplicated `stop` reminder to one bounded `followup_message`, and records
`preCompact` without trying to block compaction. When compaction occurred, the
next supported Stop boundary combines compact recall and checkpoint guidance in
that single follow-up. It forwards only the conversation identifier, first
workspace root, lifecycle source, and Stop-active flag; prompt text, transcript
paths, user email, model output, and tool data are discarded.

Open **Customize → Hooks** and the Hooks output channel to inspect executions and
errors. Update by replacing the adapter and re-merging the reviewed manifest.
Uninstall by removing only these three entries and the copied adapter file.

## Muse Code

Muse Code 1.3.0 or later accepts the native CLI's hook events, stdin payload, and
`hookSpecificOutput.additionalContext` answer directly. Put the verified
`vibe-memory` CLI on `PATH`, then merge the groups from
`agent-adapters/muse/hooks.json` into either the project file
`.muse/hooks.json` or the top-level `hooks` object in
`~/.config/muse/settings.json`. Preserve the settings file's `schema_version`
and every unrelated group.

Project hooks run only after workspace trust. Muse Code has no active
`muse hooks` command family or per-hook trust command. Start a new session after
editing the file and inspect its startup hook diagnostics for three runnable
handlers without warnings. `SessionStart`, `Stop`, and `PreCompact` map directly
to recall, checkpoint guidance, and a pending compact marker. Update by replacing
the three reviewed groups; uninstall by removing only those groups.

## Hermes Agent

Hermes Agent 0.22.5 is the verified floor; an earlier first release for every
required shell-hook event has not been established. Copy
`agent-adapters/hermes/vibe_memory_hook.py` to an operator-reviewed path and
merge the entries from `config.example.yaml` into the active Hermes profile.
Replace `/ABSOLUTE/PATH` first. Keep `hooks_auto_accept: false`: Hermes will ask
for first-use consent for each `(event, command)` pair.

The adapter maps `pre_llm_call` to first-turn or post-compaction recall,
`pre_verify` to a coding checkpoint pass, `post_compaction` to a pending marker,
and `on_session_finalize` to a user-visible final reminder. Observation-only
Hermes session-end events cannot force another model pass, so a non-coding delta
may be handled on the next prompt. Set `VIBE_MEMORY_PROJECT_ROOTS` to an
OS-path-separated allowlist when hooks must be restricted to selected roots.

Use `hermes hooks list`, `hermes hooks doctor`, and `hermes hooks test EVENT` to
inspect activity. Update by replacing the adapter file and re-running `doctor`.
Remove its four config entries and run `hermes hooks revoke COMMAND` for each
approved command to uninstall it.

## OpenClaw

OpenClaw 2026.10.9 or later can review and link the native plugin:

```text
openclaw plugins install --link ./agent-adapters/openclaw --force --accept-capabilities
openclaw plugins enable vibe-memory-hooks
```

Then explicitly allow the prompt/finalization hooks in `openclaw.json`:

```json
{
  "plugins": {
    "entries": {
      "vibe-memory-hooks": {
        "enabled": true,
        "hooks": {
          "allowConversationAccess": true,
          "allowPromptModification": true
        },
        "config": {
          "autoRecall": true,
          "autoCheckpoint": true,
          "projectRoots": ["/absolute/project/root"]
        }
      }
    }
  }
}
```

`before_prompt_build` recalls once per session, `before_agent_finalize` requests
at most one checkpoint revision, and `before_compaction` leaves a pending marker.
The `--accept-capabilities` flag acknowledges that this locally reviewed native
plugin registers prompt and finalization hooks; the separate configuration grant
below still controls conversation access and prompt injection. The plugin passes
only sanitized lifecycle metadata to the CLI. Verify loaded
registrations with `openclaw plugins inspect vibe-memory-hooks --runtime --json`.
Use `openclaw plugins reload vibe-memory-hooks` after updates, or
`openclaw plugins uninstall vibe-memory-hooks` to remove it. Harnesses that do
not emit `before_agent_finalize` cannot force the final checkpoint pass.

## Google Antigravity

Antigravity App, CLI, and IDE discover a project Skill at
`.agents/skills/vibe-memory/`; the shared global directory is
`~/.gemini/config/skills/vibe-memory/`. The CLI can reload it with
`/skills reload`. Remote conversations need a separate Skill in an attached
repository or Customizations > Skills. Local installation does not make it
available remotely.

Add Vibe Memory as a remote HTTP MCP server with
`agy mcp add --type http vibe-memory https://vibememory.io/mcp`, inspect it
with `agy mcp list`, and authenticate via `/mcp`. The App and IDE can instead
add `{"mcpServers":{"vibe-memory":{"serverUrl":"https://vibememory.io/mcp"}}}`
to `~/.gemini/config/mcp_config.json` or project `.agents/mcp_config.json`.
Do not paste tokens into the config. Browser OAuth approval is separate from
the Skill and Hook installation. Antigravity may ask the user to copy the
browser authorization code into its own MCP authentication screen.

Optional local Hooks use `agent-adapters/antigravity/vibe_memory_hook.py` and
the single group in `hooks.example.json`. After reviewing the adapter, replace
`/ABSOLUTE/PATH`, and merge only that group into project `.agents/hooks.json`
or global `~/.gemini/config/hooks.json`. Project Hooks require workspace
trust. Use `py` in place of `python3` on Windows. Verify the loaded entries
in `/hooks` (CLI) or Customizations > Hooks (App/IDE), then start a new session.
`SessionStart` recalls bounded context. `Stop` requests at most one checkpoint
continuation, only when the session is idle and not already continuing. There
is no `PreCompact` Hook in Antigravity; ordinary Skill checkpoints still apply.
The adapter forwards only `conversationId` and `cwd` to fixed CLI commands,
omitting prompts, transcripts, artifacts, and tool data. CLI failure leaves
the agent running. Remove only the `vibe-memory` group to uninstall the Hooks.

See the [Antigravity product guide](https://vibememory.io/guide/antigravity)
and [official Skill](https://antigravity.google/docs/skills/),
[MCP](https://antigravity.google/docs/mcp/), and
[Hook](https://antigravity.google/docs/hooks/) references.

## MCP and fallback behavior

MCP is available independently of lifecycle hooks. Muse Code and Hermes can configure the
remote URL under `mcp_servers`; OpenClaw can run
`openclaw mcp add vibe-memory --url https://vibememory.io/mcp --transport streamable-http`;
Cursor, Codex, and Claude can use their existing MCP connection flows. OAuth approval is
handled by the host. Hook adapters do not require or introduce SSE.

When a lifecycle adapter is unavailable, follow the proactive loop in the
distributed `SKILL.md`: recall before substantial work, compare against the
latest valid checkpoint, and store only a meaningful durable delta related with
`SUPERSEDES`. The implementation performs no server-side LLM or Git work. See
[the common adapter contract](agent-hook-adapter-spec.md) and the generated
[support matrix](agent-support.md).
