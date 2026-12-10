# Security Policy

## Reporting a vulnerability

Please do not open a public issue for a vulnerability.

Use GitHub's private reporting: https://github.com/nirholas/xspace-AI/security/advisories/new

You will get an acknowledgement within 3 business days and a status update within 10. Fixes ship in the next release with credit to the reporter unless you prefer otherwise.

## Scope

In scope: this repository's code and its documented configuration. Out of scope: third-party services it talks to, and findings that need a compromised machine or a leaked key.

## Supported versions

The latest release (or the default branch when there are no releases) receives fixes.

<!-- pq-crypto:start -->
## Cryptography and post-quantum readiness

Reviewed 2026-12-10 against NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), NIST IR 8547 and NSA CNSA 2.0.

| Area | What this repository uses | Quantum status |
|---|---|---|
| Transport (Node.js) | TLS comes from the OpenSSL bundled with Node. `engines.node` is `^22.20.0 \|\| >=24.5.0`. The root `Dockerfile` runs `node:22-slim` (22.20 or newer), the `agent-voice-chat` image and the Cloud Build steps use Node 24. No TLS verification is disabled anywhere in the source. | Node 22.20+ and 24.5+ bundle OpenSSL 3.5, which offers the hybrid X25519MLKEM768 key exchange (X25519 plus ML-KEM-768, FIPS 203) by default. Node 18 and 20 are end of life and bundle OpenSSL 3.0, which cannot negotiate it. |
| Access tokens | HS256 JWTs signed with `JWT_SECRET` (`jsonwebtoken`), verified with `algorithms: ['HS256']` so `alg: none` and algorithm confusion are rejected. Refresh tokens and API keys are random bytes from `crypto.randomBytes`, stored as SHA-256 digests. | Symmetric. HMAC-SHA-256 keeps its margin against quantum search. Operators must set a `JWT_SECRET` of at least 32 random bytes. |
| Record and session ids | Memory, glossary, audit-log and agent session ids use `crypto.randomBytes` (previously `Math.random`). Request, question, builder and certificate ids use `crypto.randomUUID`. Webhook secrets and event ids use `crypto.randomBytes`. | Not affected. A test (`packages/core/tests/unit/security/secure-ids.test.ts`) fails if `Math.random` is used for these ids. |
| Passwords and secrets at rest | Passwords use bcrypt (cost 12). Stored secrets use AES-256-GCM with a random 12-byte IV and authentication tag (`packages/core/src/auth/crypto.ts`). Webhook payloads are signed with HMAC-SHA-256 and compared with `timingSafeEqual`. | AES-256 and SHA-256 keep their margin against quantum search (Grover leaves about 128-bit security). |
| Payment facilitator auth | `packages/server/src/x402/cdp.ts` signs a short-lived Ed25519 JWT to authenticate to a third-party payment facilitator. Only that facilitator verifies it, so this repository cannot add a co-signature. | Quantum-vulnerable (EdDSA). It moves when the facilitator publishes a post-quantum scheme. |
| Solana keys | Solana accounts and transactions are signed with Ed25519 (browser wallets and payment requirements in `packages/web-client` and `packages/server/src/x402`). The repository holds no wallet secret keys in source. | Quantum-vulnerable. NIST IR 8547 deprecates EdDSA after 2030 and disallows it after 2035. Account keys can only move to a post-quantum scheme through a Solana protocol change; this repository will follow one when it ships. |

Dates that apply: NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable signatures and key establishment (RSA, ECDSA, EdDSA, ECDH) after 2030 and disallows them after 2035, and disallows 112-bit symmetric ciphers in 2030. CNSA 2.0 requires quantum-resistant algorithms in new US National Security System acquisitions from 2027-01-01. AES-256 and SHA-256 or stronger keep their security margin against quantum search.

Report a weakness in this section the same way as any other vulnerability. To re-run the scan: `node scripts/pq-scan.mjs <path-to-this-repo>` from [nirholas/three.ws](https://github.com/nirholas/three.ws).
<!-- pq-crypto:end -->
