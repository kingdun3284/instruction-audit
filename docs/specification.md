---
read-when: When marking rules, changing audit behavior or interpreting session bookmarks.
---

# Instruction audit

## Mark a rule

```markdown
---
read-when: When changing an existing API.
---

[audit:api.compatibility@1]
Keep existing field names unless the caller approves a breaking change.
[/audit]
```

- **Location.** Choose a document the agent already loads for the task.
  Markers do not load documents. In repo-library projects, keep the cover
  first and refresh the catalog after adding documents or changing covers.
- **Markers.** Put `[audit:ID@version]` and `[/audit]` on separate top-level
  lines with at most three leading spaces, outside comments and code.
- **ID.** Use a case-sensitive ID matching `[A-Za-z0-9][A-Za-z0-9._-]*`.
  Each ID must be unique across the repository, regardless of version.
- **Version.** Start at `@1`. Use positive decimal integers without leading
  zeros. Keep the ID and increment the version by one for every edit to
  the marked text, including punctuation. The checker cannot verify increments.
- **Scope.** Include instruction text outside code blocks and HTML comments.
  Close the block in the same file. Headings do not close it. Blocks cannot
  nest or overlap.
- **Ambiguous scope.** Follow the underlying rule and report the markup
  problem without guessing the ID.

## Check a worktree

Run `node scripts/instruction-audit.mjs check` from the project root after
editing a rule or its markers.

- **Files.** The checker reads tracked and non-ignored untracked `.md` and
  `.markdown` files, including those outside the catalog. Extension case
  does not matter. Deleted files and symlinks are skipped.
- **Examples.** The line-based checker skips backtick and tilde fences
  (including blockquotes), indented code and single-line code spans.
  It cannot detect every Markdown construction or judge instruction quality.
- **Exit codes.** 0 for valid markers, 1 for marker errors and 2 for usage
  or runtime errors.

## Record a bookmark

Follow the [agent protocol](../AGENTS.md#instruction-audit) for the command
and timing. Count decisions per rule, including choices to leave things
unchanged.

- **One decision.** An approval rule leads the agent to proceed with an
  approved 20-step plan. Record once before the first step, even if
  execution spans multiple turns.
- **Fresh judgment.** A new request changes the scope. If the rule leads
  the agent to reassess approval, record that decision separately, even
  when the existing approval still covers the work.
- **Opposite outcomes.** Consider a rule to avoid extra checks for misuse
  that normal workflows prevent. It can shape both decisions below.
  - `Skip the second empty-name check because the form rejects blank names.`
  - `Keep the import check because normal exports can contain empty names.`
- **Conflicting rules.** If a simplicity rule and a compatibility rule
  together lead to a narrower fix, record each ID separately. Explain
  each rule's contribution to that choice.
- **No influence.** Reading or explaining the simplicity rule creates no
  bookmark. Neither does independently choosing a simple fix.

### Command arguments and results

- **Reason.** Pass one non-empty literal argument. Prefer direct arguments
  when available. In a POSIX shell, single quotes preserve `$10` without
  variable expansion. Both the command and its output may be visible in history.
- **Receipt.** Success exits 0 and prints one JSON line with `audit: 1`,
  the versioned `id` and the exact `reason` received. The script checks
  argument format only. It cannot confirm a rule exists or was followed.
- **Errors.** Invalid values exit 1. Incorrect usage exits 2. Neither
  produces a receipt.

## Review evidence

Use the [review skill](../.agents/skills/instruction-review/SKILL.md)
to select bookmarks and interpret behaviour.

- **Codex CLI.** Pair `function_call` and `function_call_output` by `call_id`.
- **Claude Code.** Match `tool_use.id` to `tool_result.tool_use_id`.
- **Missing evidence.** If the client omits the command or its output,
  or clears history, the bookmark may be unverifiable. Missing evidence
  alone cannot prove that a rule was ignored.
