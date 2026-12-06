# MCP Security Checklist

> A practical, community-maintained security checklist for teams building and deploying **Model Context Protocol (MCP)** servers and AI agent infrastructure.

[![License: MIT](https://img.shields.io/badge/License-MIT-2E3A8C.svg)](LICENSE)
[![Version 1.1.1](https://img.shields.io/badge/version-1.1.1-0B1F3A.svg)](#changelog)
[![MCP spec 2026-07-28](https://img.shields.io/badge/MCP%20spec-2026--07--28-0B1F3A.svg)](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
[![Maintained by Helixar](https://img.shields.io/badge/maintained%20by-Helixar-2E3A8C)](https://helixar.ai)

**Interactive checklist: [checklist.helixar.ai](https://checklist.helixar.ai/)**

---

## Why This Exists

MCP is being adopted rapidly. Security guidance is lagging behind.

This checklist gives security engineers, platform teams and technical leaders a **clear, actionable baseline** for securing MCP deployments, whether you're shipping an internal tool or a customer-facing AI agent.

It is **not** vendor-specific, complete, or a replacement for a full security review. It is a starting point.

---

## The Checklists

Seven domains, 52 controls.

| Checklist | Audience | Description |
|-----------|----------|-------------|
| [Authentication & Authorization](docs/01-auth.md) | All | Identity, token scope, access control, and the MCP OAuth requirements (spec 2026-07-28) |
| [Input Validation & Prompt Injection](docs/02-input-validation.md) | Engineers | Sanitizing inputs before tool execution |
| [Tool & Resource Exposure](docs/03-tool-exposure.md) | Engineers / Architects | Limiting blast radius of MCP tools |
| [API Session Security](docs/04-api-session.md) | Platform Teams | Securing inbound sessions from agents |
| [Monitoring & Observability](docs/05-monitoring.md) | SecOps | What to log, alert on, and review |
| [Network & Infrastructure](docs/06-network.md) | Platform Teams | Network-layer hardening |
| [Post-Quantum Readiness](docs/08-post-quantum.md) | Security / Platform / Architects | Cryptographic inventory, hybrid key exchange, token signing, migration dates |
| [CISO Summary](docs/07-ciso-summary.md) | CISOs / Leadership | Non-technical risk summary |

---

## Quick Start: Top 10 Controls

If you do nothing else, cover these:

1. **Protect every remotely reachable MCP server with HTTPS, caller authentication and tool-level authorization (OAuth, as the MCP authorization spec defines it).** Add mTLS where you need mutual certificate identity; it does not replace authorization.
2. **Accept only access tokens issued for this MCP server, and never pass them through to upstream APIs.**
3. **Scope every tool to the minimum necessary permissions.**
4. **Validate and sanitize all inputs before they reach tool execution.**
5. **Log every tool invocation with the originating session context.**
6. **Set rate limits on the MCP server and on the downstream APIs it calls.**
7. **Separate read and write tools, and require explicit approval for write operations in sensitive contexts.**
8. **Rotate MCP server credentials on a defined schedule, and keep private keys out of agent configs.**
9. **Watch for unusual tool chains, high-frequency calls and off-hours access.**
10. **Review the tool inventory and the cryptographic inventory before every production deployment.**

---

## Machine-Readable Version

Use the JSON or YAML version in CI/CD pipelines, compliance tooling or custom dashboards. Every control has a stable ID (`auth-001`, `pq-003`), and IDs are never reused.

- [`checklist.json`](checklist.json): the source of truth. Also served at [checklist.helixar.ai/checklist.json](https://checklist.helixar.ai/checklist.json).
- [`checklist.yaml`](checklist.yaml): generated from `checklist.json`.

After editing `checklist.json`, run:

```sh
node scripts/build.mjs
```

This regenerates `checklist.yaml` and the data the interactive site loads (`docs/checklist.js`, `docs/checklist.json`). CI fails if they are out of date.

---

## Tooling

The checklist stays vendor-neutral. These open-source tools come from its maintainers and automate part of it. An automated scan covers only some controls, and a clean result is not proof that a deployment is secure.

| Tool | What it checks |
|------|----------------|
| [Sentinel](https://github.com/Helixar-AI/sentinel) (Apache-2.0) | MCP server configs, live endpoints and Docker containers. The opt-in post-quantum module (preview) checks hybrid ML-KEM key exchange, certificate and token-signing algorithms and key material in agent configs, and writes a CycloneDX 1.6 CBOM. |
| [ReleaseGuard](https://github.com/Helixar-AI/ReleaseGuard) (Apache-2.0) | Release artifacts. Version 0.2.0 inventories the certificates, keys, crypto libraries and Go build information inside a build output and turns post-quantum readiness ratings into policy findings. |

---

## Contributing

This checklist improves through community input. If you've encountered a gap, misconfiguration or attack pattern in real-world MCP deployments, we want to hear about it.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get involved.

---

## Scope & Limitations

This checklist covers:
- MCP server deployment and configuration security
- MCP authorization for HTTP transports
- Inbound session and API request security
- Agent-to-tool interaction surface
- Operational logging and alerting
- Post-quantum readiness of MCP transport, tokens and release artifacts

This checklist **does not** cover:
- Model weights or training pipeline security
- End-user data privacy compliance (GDPR, CCPA, etc.)
- General cloud infrastructure hardening

---

## Changelog

### 1.1.1 (6 December 2026)

- **mTLS:** `auth-003`, the network page and Top 10 #1 now treat mTLS as an optional control for mutual certificate identity. It is not an MCP protocol requirement and does not replace per-request authorization. Proposed in #4 by @kantorcodes.

### 1.1.0 (6 December 2026)

- **Authorization:** eight new controls (`auth-011` to `auth-018`) for MCP authorization spec revision 2026-07-28: protected resource metadata (RFC 9728), audience validation, no token passthrough, the RFC 8707 `resource` parameter, PKCE with S256, Client ID Metadata Documents (Dynamic Client Registration is deprecated), scope challenges, and issuer checks.
- **Post-Quantum Readiness:** new domain with seven controls (`pq-001` to `pq-007`).
- **Network:** `net-006`, TLS 1.3 by default.
- **Top 10:** revised for audience validation, token passthrough and cryptographic inventory.
- **Site:** rebuilt at [checklist.helixar.ai](https://checklist.helixar.ai/) in the current Helixar branding. It reads `checklist.json`, so the site and the machine-readable files can no longer drift. Progress is saved in the browser.
- **Format:** `checklist.json` is the single source; `checklist.yaml` is generated. Added `quick_start` and `tooling` keys and `metadata.mcp_spec_revision`.

### 1.0.0 (9 March 2026)

- Initial release: six domains, 36 controls, CISO summary.

---

## License

MIT. Use it freely. Attribution appreciated.

---

*Maintained by [Helixar](https://helixar.ai). Helixar builds runtime guardrails and tamper-evident records for AI agents.*
