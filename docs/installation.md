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

## Teach the agent when to call

Add the following short convention to an always-loaded project instruction
file outside the generated repo-library catalog. Keep it available even when
the marked rules live in documents read only on demand.

```text
Immediately before every application of a rule enclosed by
<!-- audit:begin ID --> and <!-- audit:end -->, call the instruction_audit
server's audit tool with the exact ID and a short factual reason. One call per
applicable ID per decision. Ignore fenced examples. Never include secrets.
Keep successful calls out of replies. If unavailable, follow the rule and
flag the missing bookmark.
```

Use the [marker specification](specification.md) for individual opt-ins.
The server does not scan files or change agent instructions.

## Smoke test

In a disposable session with history enabled, ask the agent to call
`audit` twice with ID `probe` and reason `Synthetic scope check`.
Check for two distinct calls and two matching OK results in the transcript.
Then try a marked instruction and check that its call precedes the action.
Client tool panels may show the call even when the reply stays clean.

Local tests with synthetic model responses verified one successful call,
arguments and matching result in Codex CLI 0.172.0 and Claude Code 2.1.341.
In Codex, match the tool namespace and name, then pair `function_call` with
`function_call_output` by `call_id`. In Claude Code, pair `tool_use.id` with
`tool_result.tool_use_id`. Other clients, including Cursor, need their own
history check. A successful transport test alone cannot establish that an
agent will remember every application.
