# instruction-audit

Leave a searchable bookmark in AI session history just before an agent applies
a rule you selected.

```markdown
<!-- audit:begin approval -->
Obtain approval before implementing changes.
<!-- audit:end -->
```

The agent calls `audit` with a short reason, for example
`{"id":"approval","reason":"The proposed API change is awaiting approval."}`.
The server keeps no records. Missing bookmarks cannot prove a rule was ignored.

To install, open the target project and ask your agent:

> Install kingdun3284/instruction-audit in this project.

Agents should follow the [installation guide](docs/installation.md).
See the [specification](docs/specification.md) to mark rules or review evidence.
