# AGENTS.md

Operating notes for AI coding agents (Claude Code, Codex, Cursor, Copilot and others) working in this repository. Everything here is derived from the files actually in the tree, so trust it over guesses, and update it when the facts change.

## What this repository is

TypeScript SDK and CLI for AI agents that join, listen and speak in X (Twitter) Spaces. LLMs: OpenAI, Claude, Groq, Gemini or custom. Speech-to-text: OpenAI, Groq, Google, Gemini. Text-to-speech: ElevenLabs, OpenAI, Groq, Google, Gemini, browser. Multi-agent teams, middleware plugins and an admin dashboard. No X API approval needed.

- Homepage: https://nirholas.github.io/xspace-AI/
- Source: https://github.com/nirholas/xspace-AI
- Primary language: TypeScript
- License: proprietary, all rights reserved (see the LICENSE file); GitHub reports it as "Other"
- npm: `xspace-agent` 0.2.0 and `create-xspace-agent` 0.1.0 are published; `@xspace/cli`, `@xspace/server`, `@xspace/widget` and `@xspace/web-client` are not

## Repository layout

Workspace packages (pnpm, `pnpm-workspace.yaml`): `packages/core` (`xspace-agent` SDK), `packages/server` (admin server), `packages/cli` (`@xspace/cli`), `packages/widget`, `packages/web-client`, `packages/create-xspace-agent`. `src/` is the legacy server (`npm run dev:legacy`), `agent-voice-chat/` is a standalone app with its own `package.json`. Node 22.20 or newer (24.5+ also works).

- `agent-voice-chat/`
- `automation/`
- `dashboard-vercel/`
- `docker/`
- `docs/`
- `examples/`
- `infra/`
- `infrastructure/`
- `lib/`
- `packages/`
- `personalities/`
- `providers/`
- `public/`
- `routes/`
- `README.md`
- `LICENSE`
- `CONTRIBUTING.md`
- `CLAUDE.md`
- `package.json`
- `Dockerfile`

Tests: `pnpm test` runs the `packages/core` vitest suite; `pnpm test:server` runs the root server tests; top-level integration and load tests live in `tests/`. Add or update a test next to the code you change.

## Setup

```bash
pnpm install
```

## Commands

| Task | Command |
|---|---|
| dev | `pnpm run dev` |
| start | `pnpm start` |
| build | `pnpm run build` |
| test | `pnpm test` |
| lint | `pnpm run lint` |
| typecheck | `pnpm run typecheck` |
| format | `pnpm run format` |
| run with Docker | `docker compose up` |
| build image | `docker build .` |

Run the test and lint commands above before you consider a change finished. If a command fails on code you did not touch, say so in your report instead of silently skipping it.

## Conventions

- TypeScript runs in strict mode; do not loosen `tsconfig.json` to make an error go away.
- Indentation and line endings follow `.editorconfig`.
- `.env` files are gitignored; never commit credentials, and read configuration from environment variables.
- Commit messages follow Conventional Commits (`type(scope): summary`), matching the existing history.
- Read `CONTRIBUTING.md` before opening a pull request.
- `CLAUDE.md` holds additional, more detailed operating rules; it takes precedence where the two overlap.
- Read the surrounding code before adding to it, and match its naming, file organisation and error-handling style.
- Keep `README.md` accurate: if a change alters behaviour, commands or configuration, update the docs in the same commit.
- Do not leave TODO comments, stub functions, placeholder data or commented-out code behind. Finish what you start or leave it out.
- Small, focused commits with a subject line that describes the change, not the act of committing.

## Where to raise things

- Bugs and feature requests: https://github.com/nirholas/xspace-AI/issues
- Questions and ideas: https://github.com/nirholas/xspace-AI/discussions
- Security issues: report privately at https://github.com/nirholas/xspace-AI/security/advisories/new, never in a public issue.
