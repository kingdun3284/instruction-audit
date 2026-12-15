# instruction-audit

Leave a searchable bookmark in the AI client's session history immediately
before an explicitly marked instruction influences a decision. The agent
supplies a stable ID and one short reason. The local MCP server replies
`OK` and stores nothing.

```markdown
<!-- audit:begin approval -->
Before changing files, explain the proposed approach and wait for approval.
<!-- audit:end -->
```

When that rule causes a pause, the agent calls `audit` with this payload.

```json
{"id":"approval","reason":"The proposed API change is awaiting approval."}
```

[Set up the server and agent instructions](docs/installation.md) before
using the markers. See [the specification](docs/specification.md) for scope,
timing and how to verify a bookmark. No review service or database is required.

A bookmark is a self-report. An absent bookmark cannot establish whether the
agent ignored a rule, missed a call or lost history. Session retention, tool
visibility and permission prompts depend on the client.

## Check a project

[Adopt the reading rule and standalone checker](docs/installation.md#adopt-in-a-repository)
once per project. Run `node scripts/instruction-audit.mjs check` to find
duplicate IDs across the repository, broken boundaries and malformed markers.
The checker works without npm packages or a running MCP server.

## Development

Use Node.js 22.12+ and Git. Run `npm ci` and `npm run check`. Tests launch a
real stdio client and server in separate processes. They use synthetic inputs.

The catalog follows [repo-library 4.0.0](https://github.com/kingdun3284/repo-library/tree/9769eef90b93c4bfdc0ab0775365dccd8f5d668e).
Run `node scripts/repo-library.mjs write` after changing document paths or covers.
