---
read-when: When installing, updating or verifying shell-based recording for coding agents.
---

# Install or update agent recording

For automatic setup, open the target project and ask your agent to
install agent recording from `kingdun3284/instruction-audit`.

For manual setup, start at the target Git root with Node.js 22.12+ and Git. Use one upstream
revision for all three components. Check each destination before copying.
Skip identical files and merge local edits. Keep existing rule IDs,
versions and session history intact.

1. Copy [the script](../scripts/instruction-audit.mjs) to
   `scripts/instruction-audit.mjs`, creating the directory if needed.
2. Add or update the [Instruction Audit section](agent-recording.md#instruction-audit)
   in the root `AGENTS.md` outside any generated catalog. Copy from the
   heading through the end of the file.
3. [Install or update the review skill](review-skill.md).
4. [Verify the installation](#verify).

## Verify

1. Confirm the fresh session loaded the Instruction Audit section of `AGENTS.md`.
2. [Mark only rules the user selects](agent-recording.md#mark-a-rule).
3. Run `node scripts/instruction-audit.mjs check` from the project root.
   Confirm the expected ID count. Zero is valid if no rules are marked.
4. With history enabled, run the following as a standalone shell tool call.
   If permission is required, explain the options and let the user decide.

   ```sh
   node scripts/instruction-audit.mjs record probe@1 'Verify recording'
   ```

5. Confirm the session retains both the command and its matching
   [JSON receipt](agent-recording.md#record-a-bookmark).
6. In a fresh session, give the agent an ordinary task governed by a
   marked rule. Do not mention audit. Use a disposable project for
   synthetic rules.
7. For each decision, check for one call and matching receipt per rule
   that influenced it, before the agent acted or moved on. Reading alone
   and continuing the same decision should produce none.
   Report any checks you could not complete.
8. Review the diff and include hidden skill paths when committing.
