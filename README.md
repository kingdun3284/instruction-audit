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

The script stores nothing. Enable session history in your AI client to
keep the bookmarks.

## Install

Install in a project with Node.js 22.12+ and Git. No npm install
or server configuration is needed.

Open the target project and ask your agent to install the tool.

> Install kingdun3284/instruction-audit in this project.

For manual setup, updates or review alone, see the [installation guide](docs/installation.md).

To start recording, [mark a rule](docs/specification.md#mark-a-rule) you want to track.

## Review instructions

| Codex command | Rules to review |
| --- | --- |
| `$instruction-review` | All current rules |
| `$instruction-review approval` | The current version of `approval` |
| `$instruction-review approval@2` | Version 2 of `approval`, even if removed |

In Claude Code use `/instruction-review` with the same arguments.

The [review skill](.agents/skills/instruction-review/SKILL.md) defaults to
the latest 10 successful bookmarks per rule version across clients.
Use `$instruction-review approval --full` to check for missed applications
in the latest 10 project sessions across all clients, including sessions
without bookmarks. In either mode, ask for the next page or specify a limit.
