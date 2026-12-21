# Review agent sessions

Select marked rules from the working tree. Ignore comments.
For a removed version, check Git history for the exact wording.

## Select a page from agent histories

Discover accessible histories across clients, including Codex, Claude Code
and Cursor. Honour any narrower scope the user supplied. Establish project
identity from session metadata, working paths or repository identifiers
before reading conversation content. Skip uncertain matches. Inspect only
relevant excerpts, redact private data and keep temporary analysis local.

Merge clients. Use these defaults unless the user overrides the limit
or range. Keep the paging unit for the selected mode.

- **Bookmark review (default)** — Filter successful bookmarks by exact
  case-sensitive ID and version. Take the newest 10 per rule version by
  call time. Break ties by client, session and call ID.
- **Full behaviour review (explicit request or `--full`)** — Select the
  latest 10 distinct project sessions **in total** by last activity, breaking
  ties by client and session ID. Deduplicate exports by client and session ID
  before paging. Select from session metadata before filtering for rules or
  bookmarks. Include sessions with zero bookmarks. Review all relevant
  decisions in those sessions without a separate bookmark limit.

For “next page”, keep the original selection and ordering in this
conversation. Continue after the last session in full mode or the last call
per rule version in bookmark mode. Skip new entries and repeats. If the
boundary is lost, disclose that before restarting.

## Find agent bookmarks

Use client tools or disposable scripts to filter before loading context.
Pair each shell invocation of `instruction-audit.mjs record` with its
completed result by client, session and call ID. Accept only successful
calls with a JSON receipt on stdout.

```json
{"audit":1,"id":"approval@2","reason":"Pause for approval because the plan excludes database changes."}
```

Use the versioned ID and reason from the receipt. Flag mismatches.
Never re-evaluate shell text.

Exclude examples, echoed or pasted receipts, failed or cancelled calls and
unmatched results. Report ambiguous or truncated evidence as unverified.
Count duplicate exports once. Keep distinct calls even if their reasons match.

## Report coverage

List clients checked and unavailable. In full mode, count sessions
examined and decisions without bookmarks separately from successful
calls. Locate examples by client, session and call or event ID.

## Compare agent instructions

1. Prepare two isolated copies of the same project context. Vary only
   the rule text. Use disposable copies for any actions that change files.
   Keep real histories, accounts and external services out of the test.
2. For each case, start a fresh agent per version without inherited history.
   Use the same model, settings, task, tools and permissions. Ensure each
   agent sees only its assigned wording, including any preloaded instructions.
3. Give each agent the ordinary task without mentioning the comparison,
   expected result or other version. If only a response can be simulated,
   label it as a proposed action.
4. Inspect each transcript and any resulting diff. Compare the first
   relevant decision and its consequences with the expected result.
   If a run leaks the answer or either version lacks comparable evidence,
   discard the pair and repeat with fresh agents where possible.

## After editing

Run `node scripts/instruction-audit.mjs check`
from the target project root. Report if the checker is unavailable.
