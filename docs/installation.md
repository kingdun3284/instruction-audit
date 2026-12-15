---
read-when: When connecting an MCP client, enabling markers in a project or checking session history.
---

# Connect a client

Clone this private repository once. From its root, use Node.js 22.12+ and run
`npm ci` followed by `npm run check`. Get the two absolute paths with
`node -p "process.execPath"` and `node -p "require('node:path').resolve('src/server.mjs')"`.
Use those paths in your client's stdio configuration. Merge the entry into
existing settings and keep the server name stable. No token or network service
is needed at runtime.

For Codex, the TOML entry is:

```toml
[mcp_servers.instruction_audit]
command = "/absolute/path/to/node"
args = ["/absolute/path/to/instruction-audit/src/server.mjs"]
```

For clients accepting an MCP JSON configuration, such as Claude Code and Cursor:

```json
{
  "mcpServers": {
    "instruction_audit": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/instruction-audit/src/server.mjs"]
    }
  }
}
```

## Adopt in a repository

Copy this section once into the root `AGENTS.md`, outside the generated
repo-library catalog. Check that your client loads that file or points to it
from its own instructions. Leave individual documents free of setup text.

```markdown
## Instruction Audit

Immediately before each application of a rule between
`<!-- audit:begin ID -->` and `<!-- audit:end -->`, call the
`instruction_audit` MCP tool `audit` once per applicable ID with that `id`
and a brief factual `reason`. Omit secrets. Reading alone and code examples
never trigger calls. Keep successful calls out of replies. If the tool is
unavailable or fails, follow the rule and flag the missing bookmark.
```

Use the [marker specification](specification.md) for individual opt-ins.
The server does not scan files or change agent instructions.

## Check the markers

Copy [instruction-audit.mjs](../scripts/instruction-audit.mjs) unchanged into
the adopting repository's `scripts/` directory. From its root run:

```sh
node scripts/instruction-audit.mjs check
```

Only Git and Node.js are needed for this step. Run it alongside the
repo-library check in CI. The checker reads the current Git worktree,
including unstaged changes. It never edits instructions or generates IDs.
Exit status 0 means valid, 1 reports marker errors with file and line,
and 2 signals a usage or execution error. A clean check does not verify
client configuration or prove the model calls the tool.

## Smoke test

In a disposable session with history enabled, ask the agent to call
`audit` twice with ID `probe` and reason `Synthetic scope check`.
Check for two distinct calls and two matching OK results in the transcript.
Then try an ordinary request without mentioning audit. In a test project
put a marked rule in a document selected by that request and another in an
unrelated document. Check that the matching call precedes the action, recurs
on a second application and never fires for the unrelated rule.
Client tool panels may show the call even when the reply stays clean.

Local tests with synthetic model responses verified one successful call,
arguments and matching result in Codex CLI 0.172.0 and Claude Code 2.1.341.
In Codex, match the tool namespace and name, then pair `function_call` with
`function_call_output` by `call_id`. In Claude Code, pair `tool_use.id` with
`tool_result.tool_use_id`. Other clients, including Cursor, need their own
history check. A successful transport test alone cannot establish that an
agent will remember every application.
