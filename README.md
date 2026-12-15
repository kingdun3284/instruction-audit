# instruction-audit

Leave a searchable bookmark in AI session history just before an agent applies
a rule you selected.

```markdown
[audit:approval@1]
Obtain approval before implementing changes.
[/audit]
```

The agent calls `audit` with a short reason, for example
`{"id":"approval@1","reason":"The proposed API change is awaiting approval."}`.
The server keeps no records. Missing bookmarks cannot prove a rule was ignored.

One project-local script checks markers (`check`) and serves the MCP tool
(`serve`). Adopters need Node.js and Git, with no npm install.

To install, open the target project and ask your agent:

> Install kingdun3284/instruction-audit in this project.

Follow the [installation guide](docs/installation.md) and [mark a rule](docs/specification.md#mark-a-rule).

## Review bookmarks

- `$instruction-review` — all current rules
- `$instruction-review approval` — the current version of one rule
- `$instruction-review approval@2` — one specific version

In Claude Code use `/instruction-review` with the same arguments.

The [review skill](.agents/skills/instruction-review/SKILL.md) examines the latest
10 bookmarks per rule across accessible project histories. Ask for the next
page or append `--full` to also investigate possible missed applications.
