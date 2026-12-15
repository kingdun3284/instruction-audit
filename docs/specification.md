---
read-when: When writing marked instructions, changing audit behavior or interpreting session bookmarks.
---

# Instruction audit specification

## Scope

Keep the repo-library cover first. Its `read-when` selects the document.
A pair of standalone HTML comments selects instructions inside the body.
Only instructions between the markers opt in.

```markdown
---
read-when: When planning API changes.
---

<!-- audit:begin api.approval -->
Explain the proposed API change and wait for approval before editing.

Once approved, proceed without requesting approval again for the same change.
<!-- audit:end -->
```

## Marker syntax and identity

Use the two comment lines shown above, with exactly one space between tokens.
Replace `api.approval` with a stable, case-sensitive ID matching
`[A-Za-z0-9][A-Za-z0-9._-]*`. Each ID belongs to one block in the entire
repository, even when the documents have mutually exclusive `read-when`
conditions. For example, use `api.compatibility` and `database.compatibility`
for different rules. A duplicate error points to both declarations.

Use standalone markers at the top level, indented by at most three spaces.
Include nonblank instruction text outside code blocks between them.
Keep the ID when rewording the same policy.
Use distinct IDs for independent rules you want to study separately.

A block can span paragraphs or lists. Close it in the same file. No nesting,
overlap or implicit end at a heading. Ignore examples inside code fences.
If boundaries are ambiguous, report the markup problem instead of guessing
the ID. The underlying instructions still apply.

## Validation scope

The [checker](installation.md#check-the-markers) reads regular `.md` and
`.markdown` files (case-insensitive) tracked by Git or untracked and not
ignored. Deleted files and symbolic links are skipped. It reserves HTML
comments starting with `audit:` for markers. Use top-level backtick or tilde
fences for examples. The checker is line-based and also skips indented code
and single-line inline code examples. It does not parse arbitrary Markdown
containers or decide whether prose is a meaningful instruction.

## Before every application

Call `audit` immediately before each distinct decision or action guided by a
marked instruction. Reading the rule alone does not trigger a call. If two
rules influence one decision, call once per ID. Reuse an ID every time its
rule applies, including later turns. A single decision carried out through
multiple shell commands needs one call unless the rule applies independently
to each command.

Give a short observable reason, such as “The API proposal has no approval yet.”
Omit credentials, private excerpts and unrelated context. Keep ordinary replies
free of audit summaries. If the tool fails or is unavailable, keep following
the instruction and disclose the missing bookmark briefly. Never infer consent
from a successful tool call.

The server validates the two fields. It cannot inspect source documents,
confirm that an ID exists, enforce timing or decide whether a rule applies.

## Checking the evidence

Pair the client tool call with its successful result using the call ID.
Check the surrounding request and subsequent action. A cancelled call or an
error does not count as a successful acknowledgement. An OK response confirms
acceptance only. If the client drops arguments, clears history or disables
persistence, there is no independent recovery log.
