---
read-when: When installing, updating or verifying the instruction-review skill for either evidence source.
---

# Install the review skill

1. Copy the [instruction-review folder](../.agents/skills/instruction-review/)
   to `.agents/skills/instruction-review/` in the target project. Merge any
   local edits when updating.
2. For Claude Code, link `.claude/skills/instruction-review` to
   `../../.agents/skills/instruction-review` relative to its parent.
   If links are unavailable, copy the folder there and refresh both copies
   together on each update.
3. In a fresh session, confirm that `$instruction-review` (Codex) or
   `/instruction-review` (Claude Code) resolves to this project's copy.
