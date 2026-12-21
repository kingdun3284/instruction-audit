# instruction-audit

Mark a rule to see how agents and models interpret it. Compare their stated reasons
for each decision with what they actually did.

```markdown
[audit:approval@1]
Obtain approval before implementing changes outside the agreed scope.
[/audit]
```

If an agent pauses because a proposed change falls outside the approved
plan, it runs this command before asking for approval.

```sh
node scripts/instruction-audit.mjs record approval@1 'Pause for approval because the plan excludes database changes.'
```

The JSON receipt creates a searchable bookmark in the AI client's session
history. One decision can cover many steps. A [fresh decision](docs/specification.md#record-a-bookmark)
under the same rule gets its own bookmark.

Enable session history to keep bookmarks. The script stores nothing.

## Install

For models that return structured answers, [add an audit array to the response](docs/model-output.md).
The pipeline saves each inference for review.

### Agents with shell access

Install in a project with Node.js 22.12+ and Git. No npm install
or server configuration is needed.

Open the target project and ask your agent to install the tool.

> Install kingdun3284/instruction-audit in this project.

For manual setup, updates or review alone, see the [installation guide](docs/installation.md).

To start recording, [mark a rule](docs/specification.md#mark-a-rule) you want to track.

## Review instructions

For pipeline reviews, supply the prompt source and inference evidence
as described in [model setup](docs/model-output.md#verify-and-review).
The commands below otherwise use agent session histories.

| Codex command | Rules to review |
| --- | --- |
| `$instruction-review` | All current rules |
| `$instruction-review approval` | The current version of `approval` |
| `$instruction-review approval@2` | Version 2 of `approval`, even if removed |

In Claude Code use `/instruction-review` with the same arguments.

For one rule, the agent explains its reading and waits for you to confirm
the intent before reviewing behaviour. If a past rule is missing, it asks
permission before searching sessions for the wording.

For several rules, the agent reviews the evidence first and discusses
findings one at a time.
Rule edits require separate approval.

For agent sessions, the [review skill](.agents/skills/instruction-review/SKILL.md) defaults to
the latest 10 successful bookmarks per rule version across clients.
Use `$instruction-review approval --full` to check for missed applications
in the latest 10 project sessions across all clients, including sessions
without bookmarks. In either mode, ask for the next page or specify a limit.
