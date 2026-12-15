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

Choose a stable, case-sensitive ID unique among the instructions loaded
together. Begin with an ASCII letter or digit, then use letters, digits,
periods, underscores or hyphens. Keep the ID when rewording the same policy.
Use distinct IDs for independent rules you want to study separately.

A block can span paragraphs or lists. Close it in the same file. No nesting,
overlap or implicit end at a heading. Ignore examples inside code fences.
If boundaries are ambiguous, report the markup problem instead of guessing
the ID. The underlying instructions still apply.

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
