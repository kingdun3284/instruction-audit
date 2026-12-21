---
read-when: When installing the agent recording protocol, marking Markdown rules or checking CLI markers and receipts.
---

# Agent recording

Enable session history to keep bookmarks. The script stores nothing.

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
- **Syntax.** Follow the [shared marker rules](specification.md#mark-a-rule).
  Keep markers and instruction text outside comments and code blocks.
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

Use the [protocol below](#instruction-audit) and [count decisions](specification.md#count-decisions).

```sh
node scripts/instruction-audit.mjs record api.compatibility@1 'Keep the field name because existing callers rely on it.'
```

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

## Instruction Audit

Record each decision materially influenced by a rule between
`[audit:ID@version]` and `[/audit]`. Include decisions to skip an action,
change course or keep the plan after reassessing it.

Record once per rule per decision. Do not repeat it for later steps or
turns that carry out the same choice. Skip mere reading, discussion, examples
and choices that independently happen to match.

Immediately before acting or moving on, run a separate shell call from
the project root for each rule that shaped the decision.

```sh
node scripts/instruction-audit.mjs record ID@version 'brief factual reason'
```

Use the exact ID and version you read. In one literal argument, state
the decision and the concrete circumstance that made the rule relevant.
Avoid restating the rule. Omit secrets and private excerpts.

Check the JSON receipt against your inputs. Keep success out of replies.
A receipt never grants approval. If recording fails, follow the rule and
flag the missing bookmark.

Start at `@1`. Keep the ID and increment the version for every edit to
the marked text. After editing a rule or its markers, run
`node scripts/instruction-audit.mjs check`.
