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

Markers never load a document. In a repo-library project keep the cover
first and refresh the catalog after adding documents or changing covers.
The checker also scans files outside that catalog.

Put each marker on its own top-level line with at most three leading
spaces. Keep the brackets visible, outside comments and code.
Use `[audit:ID@version]`. The base ID matches `[A-Za-z0-9][A-Za-z0-9._-]*`
and is case-sensitive and unique across the repository, regardless of
version. Two blocks cannot share the same ID, even under different covers.

Start at `@1`. Use positive decimal integers without leading zeros. Each
time you edit the marked text, keep the ID and increment the version by
one, even for punctuation or wording changes. The checker validates the
current files only. Authors are responsible for increments.

Close each block in the same file. Headings do not end it. No nesting or
overlap. Include instruction text outside code blocks and HTML comments.
If the scope is ambiguous, follow the underlying rule and report the
markup problem without guessing the ID.

## Check a worktree

Run `node scripts/instruction-audit.mjs check` from the project root.
It reads tracked and non-ignored untracked `.md` and `.markdown` files
regardless of extension case, skipping deleted files and symlinks.
Exit codes are 0 for valid, 1 for marker errors and 2 for usage or runtime errors.

The line-based checker skips backtick and tilde fences (including blockquotes),
indented code and single-line code spans. It cannot detect every
Markdown construction or determine whether prose is a useful instruction.

## Record a bookmark

Follow the [agent rule](../AGENTS.md#instruction-audit). Pass the reason
as a literal string. For example, in a POSIX shell, single quotes preserve
`$10` without variable expansion. Prefer direct arguments when available.
Both the command and its output may be visible in the transcript.

Success exits 0 and prints one JSON line with `audit: 1`, the versioned
`id` and the exact `reason` received. Invalid values exit 1 and incorrect
usage exits 2. Neither emits a receipt. The script checks argument format
only. It cannot confirm that a rule exists or that the agent followed it.

## Review evidence

Use the [review skill](../.agents/skills/instruction-review/SKILL.md) to select
bookmarks and interpret behaviour. For a manual trace, pair Codex CLI
`function_call` and `function_call_output` by `call_id`. In Claude Code,
match `tool_use.id` to `tool_result.tool_use_id`.

If a client omits the command or its output, or clears history, the
bookmark may be unverifiable. Missing evidence alone cannot prove that a
rule was ignored.
