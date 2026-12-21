---
read-when: When marking or versioning a rule in a document or prompt, or deciding which decisions to record.
---

# Rule markers and decisions

## Mark a rule

- **Markers.** Put `[audit:ID@version]` and `[/audit]` on separate top-level
  lines with at most three leading spaces.
- **ID.** Use a case-sensitive ID matching `[A-Za-z0-9][A-Za-z0-9._-]*`.
  Each ID must be unique across the repository, regardless of version.
- **Version.** Start at `@1`. Use positive decimal integers without leading
  zeros. Keep the ID and increment the version by one for every edit to
  the marked text, including punctuation. Verify increments against the previous text.
- **Scope.** Include the instruction text between the markers.
  Close the block in the same file. Headings do not close it. Blocks cannot
  nest or overlap.

## Count decisions

Record each rule once per decision it materially influences. Give the
decision and the concrete circumstance that made the rule relevant.
Omit secrets and private excerpts.

- **One decision.** A rule may affect many steps of the same choice.
  Record it once. Reassessing it under changed circumstances is a new
  decision, even when the result stays the same.
- **Opposite outcomes.** A rule to avoid redundant checks can lead to
  either decision below.
  - `Skip the second empty-name check because the form rejects blank names.`
  - `Keep the import check because normal exports can contain empty names.`
- **Several rules.** If simplicity and compatibility together lead to
  a narrower fix, record each ID and explain its contribution separately.
- **No influence.** Reading or explaining a rule creates no record.
  Neither does independently reaching a matching decision.
