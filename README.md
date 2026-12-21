# instruction-audit

Mark a rule to see how agents and models interpret it. Compare their stated reasons
for each decision with what they actually did.

## Install

- [Agent recording](docs/installation.md) uses shell calls and session history.
- [Model recording](docs/model-output.md) returns an audit array with each
  structured answer. The pipeline stores the evidence.
- [Review only](docs/review-skill.md) installs the skill without a recorder.

## Review instructions

For pipeline reviews, supply the prompt source and inference evidence
as described in [model setup](docs/model-output.md#verify-and-review).
For agent reviews, specify the project sessions to inspect.

| Codex command | Rules to review |
| --- | --- |
| `$instruction-review` | All current rules |
| `$instruction-review approval` | The current version of `approval` |
| `$instruction-review approval@2` | Version 2 of `approval`, even if removed |

In Claude Code use `/instruction-review` with the same arguments.

For one rule, the agent explains its reading and waits for you to confirm
the intent before reviewing behaviour. If a past rule is missing, it asks
permission before searching the selected evidence for the wording.

For several rules, the agent reviews the evidence first and discusses
findings one at a time.
Rule edits require separate approval.

The [review skill](.agents/skills/instruction-review/SKILL.md) defaults to
the latest 10 valid records per rule version. Use `$instruction-review approval --full`
to include decisions without records in the latest 10 sessions or inferences.
In either mode, ask for the next page or specify a limit.
