---
read-when: When marking rules, changing audit behavior or interpreting session bookmarks.
---

# Instruction audit

## Mark a rule

```markdown
---
read-when: When changing an existing API.
---

<!-- audit:begin api.compatibility -->
Keep existing field names unless the caller approves a breaking change.
<!-- audit:end -->
```

Markers never load a document. In a repo-library project keep the cover
first and refresh the catalog after adding documents or changing covers.
The checker also scans files outside that catalog.

Use standalone top-level comments as shown, with single spaces between
tokens and at most three leading spaces. IDs match `[A-Za-z0-9][A-Za-z0-9._-]*`
and are case-sensitive and unique across the repository, even for mutually
exclusive reading conditions. Retain the ID when rewording the same rule.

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
indented code and single-line code spans. It reserves `audit:` comments and
flags `audit begin` or `audit end` missing the colon. It cannot detect every
Markdown construction or determine whether prose is a useful instruction.

## Review evidence

See [the agent rule](../AGENTS.md#instruction-audit) for timing and arguments.
Match each call to its result by call ID. In Codex CLI pair `function_call`
with `function_call_output`. In Claude Code pair `tool_use.id` with
`tool_result.tool_use_id`. Check the request and subsequent action against
the stated reason. Exclude failed or cancelled calls.

The server checks argument format only. It cannot confirm an ID exists or
a decision followed the rule. If the client omits or clears the transcript,
there is no separate record.
