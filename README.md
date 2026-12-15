# instruction-audit

Leave a searchable bookmark in AI session history just before an agent applies
a rule you selected.

```markdown
[audit:approval@1]
Obtain approval before implementing changes.
[/audit]
```

The agent runs a project-local command. Its JSON result is the bookmark
in the AI client's session transcript.

```sh
node scripts/instruction-audit.mjs record approval@1 'Awaiting approval'
```

The script stores nothing. You need Node.js and Git, with no npm install
or server configuration.

To install, open the target project and ask your agent:

> Install kingdun3284/instruction-audit in this project.

Follow the [installation guide](docs/installation.md) and [mark a rule](docs/specification.md#mark-a-rule).

## Review instructions

- `$instruction-review` — all current rules
- `$instruction-review approval` — the current version of one rule
- `$instruction-review approval@2` — one specific version

In Claude Code use `/instruction-review` with the same arguments.

The [review skill](.agents/skills/instruction-review/SKILL.md) defaults to
the latest 10 successful bookmarks per rule version across clients.
Use `$instruction-review approval --full` to check for missed applications
in the latest 10 project sessions across all clients, including sessions
without bookmarks. In either mode, ask for the next page or specify a limit.
