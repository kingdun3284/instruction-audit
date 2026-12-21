# Working on instruction-audit

Use Node.js 22.12+ and Git. Run `npm run check` after changes.
Keep the script dependency-free and leave storage to the client.

<!-- repo-library:begin -->
<!-- repo-library 4.7.1 | Regenerate with `node scripts/repo-library.mjs write`. -->

## Catalog

- Before starting a task, read matching documents in full. Skip the rest. For search hits, check `read-when` first.
- Write only what existing sources leave unexplained. Link to code or other documents instead of repeating them.

Start each Markdown file under `docs/` and each nested `AGENTS.md` with a `read-when` cover.

- When installing the agent recording protocol, marking Markdown rules or checking CLI markers and receipts. [`docs/agent-recording.md`](docs/agent-recording.md)
- Before working on documentation: design, writing, revision or review. [`docs/documentation-design.md`](docs/documentation-design.md)
- When installing, updating or verifying shell-based recording for coding agents. [`docs/installation.md`](docs/installation.md)
- When installing or verifying structured model recording, marking prompt rules or validating and saving pipeline evidence. [`docs/model-output.md`](docs/model-output.md)
- When installing, updating or verifying the instruction-review skill for either evidence source. [`docs/review-skill.md`](docs/review-skill.md)
- When marking or versioning a rule in a document or prompt, or deciding which decisions to record. [`docs/specification.md`](docs/specification.md)
<!-- repo-library:end -->
