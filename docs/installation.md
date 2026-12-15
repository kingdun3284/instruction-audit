---
read-when: When installing, migrating or verifying instruction-audit or its review skill.
---

# Install in the current project

Start at the target Git root with Node.js 22.12+ and Git on the client's
PATH. Choose one upstream revision for the project. No global checkout,
npm install or build is needed. Check each destination first. Skip identical
content and merge local edits instead of overwriting them.

## First adoption

1. Copy [the script](../scripts/instruction-audit.mjs) to
   `scripts/instruction-audit.mjs`, creating the directory if needed.
2. Copy the [Instruction Audit section](../AGENTS.md#instruction-audit)
   from its heading up to, but excluding, `<!-- repo-library:begin -->`.
   Put it in the target root `AGENTS.md` outside any generated catalog.
   Verify the client loads this file before adding any client-specific import.
3. [Install the review skill](#install-the-review-skill) and
   [configure the current client](#project-mcp-settings).
4. [Verify the installation](#verify). Only mark rules the user selects.

## Manual migration

To add just the [review skill](#install-the-review-skill) to a versioned
project, skip server setup. For a full update, compare the files in
[first adoption](#first-adoption) with the chosen revision.

- **From a shared server** — Replace the project's checker with the combined
  script, merge the current agent rule and skill, and add
  [project settings](#project-mcp-settings). Leave the shared
  checkout and user settings intact for other projects. If an old registration
  takes precedence, report the conflict before changing any user settings.
- **From unversioned rules** — Replace `[audit:ID]` or `<!-- audit:begin ID -->`
  with `[audit:ID@1]`. Use `[/audit]` for the closing line. Preserve IDs,
  rule text and historical bookmarks.

Restart the client and [verify](#verify) from the target project.

## Install the review skill

Copy [`.agents/skills/instruction-review/`](../.agents/skills/instruction-review/SKILL.md)
to the same project path. For Claude Code, link
`.claude/skills/instruction-review` to `../../.agents/skills/instruction-review`
relative to its parent. If links are unavailable, copy the folder there
and refresh both copies together.

In a fresh session, check that `$instruction-review` (Codex) or
`/instruction-review` (Claude Code) uses the project copy. Reviewing
accessible history requires no running server.

## Project MCP settings

Merge only the current client's entry. Preserve other servers and never
commit credentials. The temporary Git alias starts Node at the repository
root even from a subdirectory. It does not change Git settings.

**Codex** — `.codex/config.toml` in a trusted project

```toml
[mcp_servers.instruction_audit]
command = "git"
args = ["-c", "alias.instruction-audit=!node scripts/instruction-audit.mjs serve", "instruction-audit"]
```

**Claude Code** — `.mcp.json` · **Cursor** — `.cursor/mcp.json`

```json
{
  "mcpServers": {
    "instruction_audit": {
      "command": "git",
      "args": ["-c", "alias.instruction-audit=!node scripts/instruction-audit.mjs serve", "instruction-audit"]
    }
  }
}
```

## Verify

Run `node scripts/instruction-audit.mjs check` from the project root.
Confirm the expected ID count. Zero means no rules are marked.
Review the diff and include the hidden project files when committing.

In a fresh session, inspect the effective entry (`codex mcp get instruction_audit`
or `claude mcp get instruction_audit`). Expect the project command above,
not a path to a shared checkout.
Call `audit` with `id` set to `probe@1` and a short `reason`. Expect `OK`.
If permission is required, explain the options and let the user decide.

Separately, test an ordinary task governed by a marked rule without mentioning
audit. Use a disposable project for synthetic rules. Check for a call before
each application and a matching result in history. Reading alone should
produce none. Report any unverified steps, including client reloads.
