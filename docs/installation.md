---
read-when: When installing, migrating or verifying instruction-audit or its review skill.
---

# Install in the current project

Start at the target Git root with Node.js 22.12+ and Git. Use one upstream
revision. Check destinations first, skip identical files and merge local
edits. No server, global checkout, build or npm install is required.

## First adoption

1. Copy [the script](../scripts/instruction-audit.mjs) to
   `scripts/instruction-audit.mjs`, creating the directory if needed.
2. Copy the [Instruction Audit section](../AGENTS.md#instruction-audit)
   from its heading up to, but excluding, `<!-- repo-library:begin -->`.
   Put it in the target root `AGENTS.md` outside any generated catalog.
   Verify the client loads it.
3. [Install the review skill](#install-the-review-skill), then
   [verify](#verify). Only mark rules the user selects.

## Manual migration

For review alone, [install the skill](#install-the-review-skill). It also
recognises historical MCP bookmarks.

For a full upgrade, merge the three [adoption files](#first-adoption)
together. Keep existing versioned rules and history intact.

- **From MCP** — The new script no longer supports `serve`. Remove only
  obsolete `instruction_audit` entries from project files (`.codex/config.toml`,
  `.mcp.json`, `.cursor/mcp.json`) in the same change. Preserve other servers,
  user settings and shared checkouts still used by other projects.
- **From unversioned rules** — Replace `[audit:ID]` or `<!-- audit:begin ID -->`
  with `[audit:ID@1]`. Use `[/audit]` for the closing line. Preserve rule text.

Start a fresh session and [verify](#verify).

## Install the review skill

Copy [`.agents/skills/instruction-review/`](../.agents/skills/instruction-review/SKILL.md)
to the same project path. For Claude Code, link
`.claude/skills/instruction-review` to `../../.agents/skills/instruction-review`
relative to its parent. If links are unavailable, copy the folder there
and refresh both copies together.

In a fresh session, check that `$instruction-review` (Codex) or
`/instruction-review` (Claude Code) resolves to this project's copy.

## Verify

Run `node scripts/instruction-audit.mjs check` from the project root.
Confirm the expected ID count. Zero means no rules are marked.
Review the diff and include hidden skill paths when committing.

With history enabled, run this as a standalone shell tool call:

```sh
node scripts/instruction-audit.mjs record probe@1 'Verify recording'
```

Confirm the session retains both the command and its [JSON receipt](specification.md#record-a-bookmark).
If permission is required, explain the options and let the user decide.

Separately, test an ordinary task governed by a marked rule without mentioning
audit. Use a disposable project for synthetic rules. Check for a call before
each application and a matching result in history. Reading alone should
produce none. Report any steps you could not verify.
