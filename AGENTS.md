# Working on instruction-audit

Run `npm run check` after changes. Keep the server stateless and its standard
output reserved for MCP. Examples in fenced code blocks are inert.

<!-- repo-library:begin -->
<!-- repo-library 4.0.0 | Regenerate with `node scripts/repo-library.mjs write`. -->

## Catalog

- Read matching documents in full. Skip the rest. For search hits, check `read-when` first.
- Write only what existing sources leave unexplained. Link to code or other documents instead of repeating them.

Start each Markdown file under `docs/` and each nested `AGENTS.md` with a `read-when` cover.

- When connecting an MCP client, enabling markers in a project or checking session history. [`docs/installation.md`](docs/installation.md)
- When writing marked instructions, changing audit behavior or interpreting session bookmarks. [`docs/specification.md`](docs/specification.md)
<!-- repo-library:end -->
