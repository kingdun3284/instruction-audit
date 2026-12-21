---
read-when: When installing, updating or verifying instruction-audit or its review skill.
---

# Install or update instruction-audit

For models without shell access, follow [model setup](model-output.md).

For review alone, [install the review skill](#install-the-review-skill)
and stop after confirming the client loads it.

## Full installation or update

Start at the target Git root with Node.js 22.12+ and Git. Use one upstream
revision for all three components. Check each destination before copying.
Skip identical files and merge local edits. Keep existing rule IDs,
versions and session history intact.

1. Copy [the script](../scripts/instruction-audit.mjs) to
   `scripts/instruction-audit.mjs`, creating the directory if needed.
2. Add or update the [Instruction Audit section](../AGENTS.md#instruction-audit)
   in the root `AGENTS.md` outside any generated catalog. Copy from the
   heading up to, but excluding, `<!-- repo-library:begin -->`.
3. [Install or update the review skill](#install-the-review-skill).
4. [Verify the installation](#verify).

## Install the review skill

1. Copy the [instruction-review folder](../.agents/skills/instruction-review/)
   to `.agents/skills/instruction-review/` in the target project. Merge any
   local edits when updating.
2. For Claude Code, link `.claude/skills/instruction-review` to
   `../../.agents/skills/instruction-review` relative to its parent.
   If links are unavailable, copy the folder there and refresh both copies
   together on each update.
3. In a fresh session, confirm that `$instruction-review` (Codex) or
   `/instruction-review` (Claude Code) resolves to this project's copy.

## Verify

1. Confirm the fresh session loaded the Instruction Audit section of `AGENTS.md`.
2. [Mark only rules the user selects](specification.md#mark-a-rule).
3. Run `node scripts/instruction-audit.mjs check` from the project root.
   Confirm the expected ID count. Zero is valid if no rules are marked.
4. With history enabled, run the following as a standalone shell tool call.
   If permission is required, explain the options and let the user decide.

   ```sh
   node scripts/instruction-audit.mjs record probe@1 'Verify recording'
   ```

5. Confirm the session retains both the command and its matching
   [JSON receipt](specification.md#record-a-bookmark).
6. In a fresh session, give the agent an ordinary task governed by a
   marked rule. Do not mention audit. Use a disposable project for
   synthetic rules.
7. For each decision, check for one call and matching receipt per rule
   that influenced it, before the agent acted or moved on. Reading alone
   and continuing the same decision should produce none.
   Report any checks you could not complete.
8. Review the diff and include hidden skill paths when committing.
