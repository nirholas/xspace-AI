<p align="center">
  <img src="public/images/logo.svg" width="120" alt="xspace-AI logo" />
</p>

# xspace-AI

xspace-AI is a TypeScript SDK and CLI that lets AI agents join, listen and speak in X (Twitter) Spaces, using the LLM, speech-to-text and text-to-speech providers of your choice. It drives a headless Chromium session with your X cookies, so no X API approval is needed.

[Quick Start](#quick-start) | [Features](#features) | [FAQ](#faq) | [Project Structure](#project-structure) | [Architecture](#architecture) | [Examples](#examples) | [Docs](docs/) | [Contributing](CONTRIBUTING.md)

<p align="center">
  <img src="docs/assets/hero.svg" alt="Diagram of several AI agents talking in an X Space" width="800">
</p>

## What is this?

xspace-AI is a pnpm monorepo. Its core package, [`xspace-agent`](packages/core) (on npm), lets you build **AI agents that join, listen and speak in X/Twitter Spaces**. Pick an LLM (OpenAI, Claude, Groq, Gemini or a custom backend), a speech-to-text provider and a text-to-speech provider, and the agent runs the listen, think, speak loop for you. The repo also holds an admin server, a CLI, an embeddable widget and a project scaffolder.

```typescript
import { XSpaceAgent } from 'xspace-agent'

const agent = new XSpaceAgent({
  auth: { token: process.env.X_AUTH_TOKEN!, ct0: process.env.X_CT0! },
  ai: {
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY!,
    systemPrompt: 'You are a concise, helpful panelist.',
  },
})

agent.on('transcription', ({ text }) => console.log('Heard:', text))
agent.on('response', ({ text }) => console.log('Said:', text))

await agent.join('https://x.com/i/spaces/YOUR_SPACE_ID')
```

Or skip the code entirely with the CLI:

```bash
node packages/cli/bin/xspace-agent join https://x.com/i/spaces/YOUR_SPACE_ID --provider openai
```

The CLI package (`@xspace/cli`) is not on npm, so run it from a clone as above (`pnpm install && pnpm build` first).

## Features

<table>
<tr>
<td align="center">🎤<br><b>Multi-Provider LLM</b><br>OpenAI, Claude, Groq, Gemini,<br>or any custom API</td>
<td align="center">👥<br><b>Multi-Agent Teams</b><br>Run multiple personalities<br>with turn management</td>
<td align="center">🔧<br><b>Middleware Pipeline</b><br>Hook into STT → LLM → TTS<br>at any stage</td>
</tr>
<tr>
<td align="center">💻<br><b>Zero-Code CLI</b><br><code>xspace-agent join &lt;url&gt;</code><br>no SDK code needed</td>
<td align="center">📊<br><b>Admin Dashboard</b><br>Web UI to monitor and<br>control live agents</td>
<td align="center">🔷<br><b>TypeScript-First</b><br>Full type safety,<br>autocomplete included</td>
</tr>
</table>

## Requirements

- **Node.js** 22.20 or newer (`engines` in `packages/core/package.json` is `^22.20.0 || >=24.5.0`; CI runs Node 22 and 24)
- **pnpm** >= 9 (for monorepo development) or npm/yarn for consuming the SDK
- **Chromium**: bundled with Puppeteer, or provide your own via `BROWSER_MODE=connect`
- **X (Twitter) account**: cookie-based auth (`X_AUTH_TOKEN` + `X_CT0`) or username/password
- **At least one AI provider key**: OpenAI, Anthropic, Groq or Gemini

## Quick Start

**1. Install**

```bash
npm install xspace-agent            # the SDK (0.2.0 on npm)
npm create xspace-agent@latest      # or scaffold a new project
```

To work on the monorepo itself, install from source:

```bash
git clone https://github.com/nirholas/xspace-AI.git
cd xspace-AI
pnpm install
pnpm build
```

The CLI (`packages/cli`, `@xspace/cli`) is not on npm; run it from `packages/cli/bin/xspace-agent` after `pnpm build`.

**2. Set environment variables**

```bash
# .env
X_AUTH_TOKEN=your_x_auth_token
X_CT0=your_x_ct0_cookie
OPENAI_API_KEY=sk-...
```

> Get `X_AUTH_TOKEN` and `X_CT0` from your browser cookies after logging into X (the `auth_token` and `ct0` cookies on x.com). See [docs/COOKIES.md](docs/COOKIES.md).

**3. Run**

```typescript
import { XSpaceAgent } from 'xspace-agent'

const agent = new XSpaceAgent({
  auth: { token: process.env.X_AUTH_TOKEN!, ct0: process.env.X_CT0! },
  ai: {
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY!,
    model: 'gpt-4o',
    systemPrompt: 'You are a helpful AI analyst. Be concise and data-driven.',
  },
  transcription: { provider: 'openai', apiKey: process.env.OPENAI_API_KEY! },   // speech-to-text
  voice: { provider: 'openai', apiKey: process.env.OPENAI_API_KEY!, voiceId: 'nova' },   // text-to-speech
})

agent.on('transcription', ({ text, speaker }) => console.log(`${speaker}: ${text}`))
agent.on('response', ({ text }) => console.log(`Agent: ${text}`))

await agent.join('https://x.com/i/spaces/YOUR_SPACE_ID')
```

Or skip the code entirely with the CLI:

```bash
node packages/cli/bin/xspace-agent join https://x.com/i/spaces/YOUR_SPACE_ID --provider openai
```

## Deploy

<p>
  <a href="https://railway.app/new/template?template=https://github.com/nirholas/xspace-AI"><img src="https://railway.app/button.svg" alt="Deploy on Railway" height="32" /></a>
  &nbsp;
  <a href="https://render.com/deploy?repo=https://github.com/nirholas/xspace-AI"><img src="https://render.com/images/deploy-to-render-button.svg" alt="Deploy to Render" height="32" /></a>
</p>

Or with Docker, using the `Dockerfile` in this repo (no image is published to a
registry yet):

```bash
npm run docker:build
docker run -e OPENAI_API_KEY=sk-... -p 3000:3000 --shm-size=2gb xspace-agent
```

## Documentation

Full docs live in [docs/](docs/). Key guides:

| Guide | Description |
|-------|-------------|
| [Architecture Overview](docs/architecture-overview.md) | How the system fits together |
| [Providers](docs/providers.md) | LLM, STT, and TTS provider setup |
| [Admin Panel](docs/admin-page.md) | Web dashboard guide |
| [Environment Variables](docs/env-vars-reference.md) | All config options |
| [Multi-Space Support](docs/internal/multi-space-support.md) | Run agents across multiple Spaces |
| [Agent Memory & RAG](docs/internal/agent-memory-rag.md) | Persistent memory and retrieval |
| [TypeScript Migration](docs/typescript-migration.md) | TypeScript usage guide |
| [x402 Pay-Per-Question](docs/x402-pay-per-question.md) | USDC micropayment API powering [three.ws](https://github.com/nirholas/three.ws) |

## Project Structure

This is a **pnpm monorepo** with six workspace packages (`xspace-agent` and `create-xspace-agent` are published on npm), a standalone voice agent, and supporting infrastructure.

### Packages

```
packages/
  core/                → xspace-agent         The main SDK. Everything needed to build an AI agent
                         ├── agent.ts            Entry point: orchestrates browser, audio, LLM, turns
                         ├── team.ts             Multi-agent coordination (multiple AIs, one Space)
                         ├── audio/              PCM capture, VAD, silence detection, WAV encoding, TTS injection
                         ├── browser/            Puppeteer lifecycle, self-healing selector engine, DOM interaction
                         ├── fsm/                Finite state machine for agent & team lifecycles
                         ├── intelligence/       Speaker ID, topic tracking, sentiment, context management
                         ├── pipeline/           Provider factories: createLLM(), createSTT(), createTTS()
                         ├── turns/              Turn coordination, decision engine, interruption handling
                         ├── plugins/            Plugin system with 6 middleware hooks (before/after stt/llm/tts)
                         ├── providers/          Multi-provider router and cost tracking
                         ├── db/                 Drizzle ORM, migrations, repositories
                         ├── auth/               X/Twitter login, token validation, OAuth, SAML
                         ├── memory/             Conversation persistence, RAG, archiving
                         ├── observability/      Structured logging (Pino), tracing, metrics
                         └── __tests__/          Unit & E2E test suites with fixtures

  server/              → @xspace/server        Express + Socket.IO admin panel
                         ├── routes/             REST API endpoints
                         ├── events/             Socket.IO real-time event handlers
                         ├── middleware/          Auth, validation, CORS, rate limiting
                         ├── schemas/            Zod request/response validation
                         ├── personalities/      Preset agent configurations
                         └── public/             Admin dashboard HTML/CSS/JS

  cli/                 → @xspace/cli           Command-line tool
                         └── commands/           init, auth, join, start, dashboard

  widget/              → @xspace/widget        Embeddable voice chat widget (UMD + ESM builds)
                         ├── connection.ts       WebSocket connection handler
                         ├── theme.ts            Theme customization
                         └── ui/                 UI components

  create-xspace-agent/ → create-xspace-agent   Project scaffolding (like create-react-app)
                         └── templates/base/     Starter project template

  web-client/          → @xspace/web-client    Browser SDK for x402 pay-per-question
                         ├── client.ts           Question/payment client
                         ├── x402-fetch.ts       x402 payment-aware fetch wrapper
                         └── wallet/             Browser wallet adapters
```

### Application Code

```
agent-voice-chat/      Standalone voice chat agent, separate from the monorepo
                       ├── server.js             Express + Socket.IO server
                       ├── openapi.json           Full REST API spec
                       ├── agents.config.json     Agent configurations
                       ├── room-manager.js        Multi-room coordination
                       ├── providers/             LLM, STT, TTS implementations
                       └── tests/                 Own test suite (vitest)

src/                   Legacy monolithic server, run with `npm run dev:legacy`, being migrated
                       ├── server/                Express server, socket handlers, routes, metrics
                       ├── browser/               Puppeteer auth, launcher, orchestrator, selectors
                       ├── audio/                 Audio stream bridge
                       └── client/                Frontend initialization & provider configs

x-spaces/             Low-level Puppeteer automation scripts (JavaScript)
                       ├── index.js               Orchestration entry point
                       ├── audio-bridge.js         Audio capture & injection via CDP
                       ├── auth.js                 Browser cookie authentication
                       └── space-ui.js             X Spaces DOM interaction & selectors
```

### Supporting Directories

```
examples/              12 example folders: basic-join, multi-agent-debate, discord-bridge,
                       custom-provider, middleware-pipeline, express-integration, scheduled-spaces,
                       chrome-connect, with-plugins, and more. All but `plugins/` (a set of
                       reusable plugin modules) have their own package.json.

docs/                  79 markdown files: architecture overview, API reference (REST + WebSocket),
                       provider guides, deployment (Docker, Railway, Render, VPS), troubleshooting,
                       plugin system, configuration, and internal design specs.

personalities/         Pre-built agent personalities with system prompts & voice preferences
                       └── presets/               agent-zero, comedian, crypto-degen, educator,
                                                  interviewer, tech-analyst, and more

providers/             AI provider wrappers (JS): Claude, Groq, OpenAI Chat, OpenAI Realtime, STT, TTS

public/                Frontend assets: admin dashboard, agent builder, voice chat UI,
                       widget demos (React, Vue), landing pages

docker/                Monitoring stack: Prometheus scrape configs + Grafana dashboards

tasks/                 17 implementation specs & roadmap items (landing page, design system,
                       docs site, onboarding flow, admin dashboard v2, auth, rate limiting, etc.)

tests/                 Top-level integration & load tests
```

## Examples

| Example | Description |
|---------|-------------|
| [**basic-join**](examples/basic-join/) | Join a Space with an AI agent in ~15 lines |
| [**transcription-logger**](examples/transcription-logger/) | Listen-only: save timestamped transcripts to file |
| [**multi-agent-debate**](examples/multi-agent-debate/) | Two AIs (Bull vs Bear) debate live with round-robin turns |
| [**multi-agent**](examples/multi-agent/) | Multiple AI agents sharing a single Space |
| [**custom-provider**](examples/custom-provider/) | Use a local LLM (Ollama) or any custom API backend |
| [**middleware-pipeline**](examples/middleware-pipeline/) | Content filtering, language detection, safety redaction, analytics hooks |
| [**express-integration**](examples/express-integration/) | Embed the agent in an existing Express app with admin panel |
| [**scheduled-spaces**](examples/scheduled-spaces/) | Join Spaces on a cron schedule with auto-leave timers |
| [**discord-bridge**](examples/discord-bridge/) | Control the agent from Discord: join, leave, speak, stream transcriptions |
| [**chrome-connect**](examples/chrome-connect/) | Connect to an existing Chrome instance instead of launching one |
| [**with-plugins**](examples/with-plugins/) | Extend agent behavior with custom plugins |
| [**plugins**](examples/plugins/) | Reusable plugin modules: analytics, moderation, webhooks |

```bash
cd examples/basic-join
npm install
cp .env.example .env   # fill in your API keys
npm start
```

## Architecture

```
                         X Space (live audio)
                                │
                    Puppeteer + Chrome DevTools Protocol
                                │
                    ┌───────────▼────────────┐
                    │   BrowserLifecycle      │  Auth → Join → Request Speaker → Speak
                    │   Self-healing CSS/     │  Retries selectors via CSS → text → aria
                    │   text/aria selectors   │
                    └───────────┬────────────┘
                                │  RTCPeerConnection audio hooks
                    ┌───────────▼────────────┐
                    │   AudioPipeline         │  PCM capture → VAD → silence detection
                    │                         │  → WAV encoding → TTS injection
                    └───────────┬────────────┘
                                │
          ┌─────────────────────┼─────────────────────┐
          │                     │                     │
   ┌──────▼──────┐      ┌──────▼──────┐      ┌──────▼──────┐
   │  STT        │      │  LLM        │      │  TTS        │
   │  Google STT │      │  OpenAI     │      │  ElevenLabs │
   │  Whisper    │      │  Claude     │      │  OpenAI TTS │
   │  (Groq/OAI) │      │  Groq       │      │  Browser    │
   └──────┬──────┘      │  Custom     │      └──────┬──────┘
          │              └──────┬──────┘             │
          │    before:stt       │    before:llm      │    before:tts
          │    after:stt        │    after:llm       │    after:tts
          │  ← middleware →     │  ← middleware →     │  ← middleware →
          │                     │                     │
   ┌──────▼─────────────────────▼─────────────────────▼──────┐
   │  Intelligence Layer                                      │
   │  Speaker ID · Topic tracking · Sentiment · Context mgmt  │
   └─────────────────────────┬───────────────────────────────┘
                             │
   ┌─────────────────────────▼───────────────────────────────┐
   │  Turn Management + FSM                                   │
   │  Decision engine · Interruption handling · Response pace  │
   │                                                          │
   │  idle → launching → authenticating → joining → listening │
   │                                          ↕               │
   │                                       speaking → leaving │
   └──────────────────────────────────────────────────────────┘
```

The agent connects to X Spaces via a headless Chromium browser, hooks into the WebRTC audio stream, and routes it through a fully configurable **STT → LLM → TTS** pipeline. Every stage supports middleware for logging, filtering, translation, content moderation, and more. The intelligence layer attributes speech to speakers, tracks topics, and manages conversation context. A finite state machine governs the full agent lifecycle.

## Providers

| Category | Providers |
|----------|-----------|
| **LLM** | OpenAI, Anthropic (Claude), Groq, Gemini, or a `custom` backend |
| **Speech-to-Text** | OpenAI Whisper, Groq Whisper, Google Cloud Speech-to-Text, Gemini |
| **Text-to-Speech** | ElevenLabs, OpenAI TTS, Groq, Google Cloud TTS, Gemini, browser-native |

## CLI Reference

```bash
xspace-agent init                  # Interactive setup wizard
xspace-agent auth                  # Authenticate with X
xspace-agent join <url>            # Join a Space
xspace-agent start                 # Start agent with admin panel
xspace-agent dashboard             # Launch web dashboard only
```

## Community

- 🐛 [GitHub Issues](https://github.com/nirholas/xspace-AI/issues): bug reports, feature requests, questions, and ideas

## FAQ

### Do I need X API access or developer approval to use xspace-AI?

No. The agent does not call the X API. It launches headless Chromium with Puppeteer, signs in with your `auth_token` and `ct0` cookies (or a username and password), and joins the Space the way a browser would.

### How does an AI agent join an X Space and speak?

`BrowserLifecycle` in `packages/core/src/browser` authenticates, opens the Space URL, requests to speak and hooks the page's WebRTC audio. The audio pipeline captures PCM, detects speech, sends it to speech-to-text, asks the LLM for a reply, then injects text-to-speech audio back into the Space. See [Architecture](#architecture).

### Which LLM, speech-to-text and text-to-speech providers are supported?

From the config schema in `packages/core/src/config.ts`: LLM `openai`, `claude`, `groq`, `gemini` or `custom`; speech-to-text `openai`, `groq`, `google` or `gemini`; text-to-speech `elevenlabs`, `openai`, `groq`, `google`, `gemini` or `browser`. See [docs/providers.md](docs/providers.md).

### How do I authenticate with X?

Pass `auth: { token, ct0 }` with the cookies from a logged-in browser, or `auth: { username, password }` (less reliable, may hit 2FA or CAPTCHA). A third option is `browser: { mode: 'connect', cdpPort: 9222 }`, which attaches to a Chrome you already logged in with. See [docs/COOKIES.md](docs/COOKIES.md).

### Can several AI agents share one Space?

Yes. `AgentTeam` runs multiple agents with their own personas and voices in one Space. Turn strategies are `queue`, `round-robin` and `director` (an AI picks who speaks). See [`examples/multi-agent-debate`](examples/multi-agent-debate/).

### Is it on npm, and how do I run the CLI?

`xspace-agent` (0.2.0) and `create-xspace-agent` (0.1.0) are on npm. The CLI package `@xspace/cli` is not, so run it from a clone: `pnpm install && pnpm build`, then `node packages/cli/bin/xspace-agent join <space-url>`.

### Can I run it in Docker?

Yes. The repo has a `Dockerfile` (Node 22) and `docker-compose.yml`. Build with `npm run docker:build`, then `docker run -e OPENAI_API_KEY=sk-... -p 3000:3000 --shm-size=2gb xspace-agent`. No image is published to a registry. See [docs/docker-deployment.md](docs/docker-deployment.md).

### What is the license?

Proprietary, all rights reserved (see [LICENSE](LICENSE)). It is not an open-source license, so ask the owner before reusing the code.

## Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for setup instructions and guidelines.

**Good first contributions:**
- Add a new AI provider (Mistral, Cohere, Together)
- Add a new TTS provider (Cartesia, PlayHT)
- Build an example project
- Improve documentation

## License

Proprietary, all rights reserved. See [LICENSE](LICENSE): use, copying and distribution need the copyright owner's written permission. GitHub shows the license as "Other" because the text is not an open-source license.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nirholas/xspace-AI&type=Date)](https://www.star-history.com/#nirholas/xspace-AI&Date)

<!-- three.ws:growth -->
## Support the project

If xspace-AI saves you time, **[star it on GitHub](https://github.com/nirholas/xspace-AI)**. Stars are how other developers and AI agents find the repositories worth trusting, and they cost you one click.

Know someone who would use it? [Post on X](https://twitter.com/intent/tweet?text=xspace-AI%3A%20TypeScript%20SDK%20and%20CLI%20for%20building%20AI%20agents%20that%20autonomously%20join%2C%20listen%2C%20and%20speak%20in&url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fxspace-AI) · [Share on Bluesky](https://bsky.app/intent/compose?text=xspace-AI%3A%20TypeScript%20SDK%20and%20CLI%20for%20building%20AI%20agents%20that%20autonomously%20join%2C%20listen%2C%20and%20speak%20in%20https%3A%2F%2Fgithub.com%2Fnirholas%2Fxspace-AI) · [Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fxspace-AI) · [Submit to Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fgithub.com%2Fnirholas%2Fxspace-AI&t=xspace-AI%3A%20TypeScript%20SDK%20and%20CLI%20for%20building%20AI%20agents%20that%20autonomously%20join%2C%20listen%2C%20and%20speak%20in) · [Share on Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fxspace-AI&title=xspace-AI%3A%20TypeScript%20SDK%20and%20CLI%20for%20building%20AI%20agents%20that%20autonomously%20join%2C%20listen%2C%20and%20speak%20in)

## Built for AI agents too

Coding agents and LLM tooling can read this repo directly: [AGENTS.md](./AGENTS.md), [llms.txt](./llms.txt), [llms-full.txt](./llms-full.txt). Point an agent at `https://github.com/nirholas/xspace-AI` and it has the context it needs.

## More from the same author

- [All repositories by nirholas](https://github.com/nirholas/nirholas#readme): the full catalog, grouped by topic
- [three.ws](https://three.ws): the platform for 3D AI agents with Solana wallets, a skill marketplace and x402 payments
- Questions or ideas: [open an issue](https://github.com/nirholas/xspace-AI/issues) or [start a discussion](https://github.com/nirholas/xspace-AI/discussions)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=nirholas/xspace-AI)](https://github.com/nirholas/xspace-AI/graphs/contributors)

<!-- /three.ws:growth -->

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> · <a href="https://x.com/nichxbt">@nichxbt</a> · <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
