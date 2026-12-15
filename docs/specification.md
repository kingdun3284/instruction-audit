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

## Review evidence

See [the agent rule](../AGENTS.md#instruction-audit) for timing and arguments.
Match each call to its result by call ID. In Codex CLI pair `function_call`
with `function_call_output`. In Claude Code pair `tool_use.id` with
`tool_result.tool_use_id`. Check the request and subsequent action against
the stated reason. Exclude failed or cancelled calls.

Group successful calls by the exact version reported in the session.
An older session can still use `approval@1` after `approval@2` is committed.
Keep past calls without a version in a separate `unversioned` group.
Never assign a version from the timestamp or current checkout. If the
corresponding text cannot be recovered, say so.

The server checks argument format only. It cannot confirm an ID exists or
a decision followed the rule. If the client omits or clears the transcript,
there is no separate record.
