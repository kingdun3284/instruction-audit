---
read-when: When installing, migrating or verifying instruction-audit.
---

# Install for the current client and project

In the target Git worktree, save `TARGET=$(git rev-parse --show-toplevel)`.
Identify the running client from the session.
If either is unclear, ask. For a project using HTML markers, go to
[migration](#migrate-html-markers). For new installs, preserve unrelated
edits and stop on conflicting settings, symlinks or different managed content.

## Once per machine

Use Git, Node.js 22.12+, npm and read access to the private repository.
If `$HOME/.instruction-audit` is absent, run:

```sh
git clone https://github.com/kingdun3284/instruction-audit.git "$HOME/.instruction-audit"
```

For an existing checkout, verify its root and origin, and check
`git status --short`. Reuse a clean checkout of this repository without
pulling. Leave local changes untouched and report them before continuing.

From that checkout, run `npm ci` on first install or if dependencies are
missing or invalid (`npm ls --all`). Run `npm run check`. In the same shell:

```sh
NODE=$(node -p process.execPath)
SERVER="$HOME/.instruction-audit/src/server.mjs"
cd "$TARGET"
```

## Once per client

Register only the current local client. First check its effective
`instruction_audit` entry. Reuse an enabled match. Report conflicting commands,
disabled entries or project overrides without replacing them.
Add an entry only if missing:

- [Codex](https://developers.openai.com/codex/mcp/) — inspect with
  `codex mcp get instruction_audit`, then run
  `codex mcp add instruction_audit -- "$NODE" "$SERVER"`.
- [Claude Code](https://code.claude.com/docs/en/mcp) — inspect with
  `claude mcp get instruction_audit`, then run
  `claude mcp add --scope user instruction_audit -- "$NODE" "$SERVER"`.
- [Cursor](https://cursor.com/docs/context/mcp) — merge
  `"instruction_audit": {"command":"NODE","args":["SERVER"]}` into
  `mcpServers` in `~/.cursor/mcp.json`, creating missing objects. Substitute
  actual paths, preserving all other settings.

Check registration again from the target project. Never print credentials.
If a reload or trust prompt is required, finish project setup first.

## Once per project

1. Copy only the [Instruction Audit section](../AGENTS.md#instruction-audit)
   from its heading up to, but excluding, `<!-- repo-library:begin -->`.
   Append it as live Markdown to the target root `AGENTS.md` outside the
   generated catalog. Create the file if absent. Skip an identical section.
2. Verify that the client loads the project's `AGENTS.md`.
3. Copy [the standalone checker](../scripts/instruction-audit.mjs) unchanged
   to `scripts/instruction-audit.mjs`. Create the directory if needed. Skip an
   identical copy. No project npm install is required.
4. Leave the choice of rules to the user. Run
   `node scripts/instruction-audit.mjs check` at the target root. Review the
   diff and untracked files. On a repeat install expect no new changes.

## Migrate HTML markers

Clients can strip standalone HTML comments before the model sees them.
From an updated checkout, merge the [agent rule](../AGENTS.md#instruction-audit)
and [checker](../scripts/instruction-audit.mjs) into the project together.
Replace `<!-- audit:begin ID -->` with `[audit:ID]` and `<!-- audit:end -->`
with `[/audit]` on their own lines. Keep existing IDs and rule text.
Run `node scripts/instruction-audit.mjs check` and confirm the expected ID count.
The MCP tool and its arguments are unchanged.

## Verify and report

Report the checkout, client registration, project files and validated ID count
separately. Zero means no rules are marked. Never add a sample rule to activate
audit. A passing check does not demonstrate client behavior.

Verify that the audit tool can run without interrupting the intended
workflow. If permission is required, explain the client's options and
let the user decide.

In a fresh session with history enabled, test an ordinary task governed by
a rule marked in the root `AGENTS.md` without mentioning audit. Use a
disposable project for synthetic rules. Check for a preceding call and matching
result on each application, and none for reading alone or unrelated rules.
If you cannot start a fresh session, report this test as pending. To isolate
connection problems, request a direct call with ID `probe` in a separate session.
