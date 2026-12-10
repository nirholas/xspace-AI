# Getting started with xspace-AI

xspace-AI is a TypeScript SDK and CLI for AI agents that join, listen and speak in X (Twitter) Spaces.

## Install the SDK

Requires Node.js 22.20 or newer.

```bash
npm install xspace-agent
npm create xspace-agent@latest   # or scaffold a new project
```

Set `X_AUTH_TOKEN` and `X_CT0` (the `auth_token` and `ct0` cookies from a logged-in x.com session, see [COOKIES](./COOKIES.md)) and one LLM key such as `OPENAI_API_KEY`, then follow the Quick Start in the [README](https://github.com/nirholas/xspace-AI#quick-start).

## Work on the repository

The CLI and the admin server are not on npm, so run them from a clone:

```bash
git clone https://github.com/nirholas/xspace-AI.git
cd xspace-AI
pnpm install
pnpm build
node packages/cli/bin/xspace-agent join https://x.com/i/spaces/YOUR_SPACE_ID --provider openai
```

Available commands (`pnpm run <name>`):

| Command | Runs |
|---|---|
| `npm run build` | `turbo build` |
| `npm run dev` | `npx tsx watch packages/server/src/index.ts` |
| `npm run start` | `node dist/server/index.js` |
| `npm run lint` | `npx eslint src/` |
| `npm run typecheck` | `npx tsc --noEmit && npx tsc -p tsconfig.client.json --noEmit` |
| `npm run test` | `cd packages/core && npx --no-install vitest run` |

## Next steps

- [Examples](./examples.md) shows runnable snippets.
- The [README](https://github.com/nirholas/xspace-AI#readme) is the complete reference.
- Found a problem? [Open an issue](https://github.com/nirholas/xspace-AI/issues).
