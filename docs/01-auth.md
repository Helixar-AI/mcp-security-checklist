# Authentication & Authorization

**Audience:** All teams deploying MCP servers
**Risk level if skipped:** Critical

---

## Why It Matters

MCP servers execute tools on behalf of AI agents. Without strong authentication and authorization, any caller, legitimate or malicious, can invoke those tools. This is the single highest-risk surface in an MCP deployment.

---

## Checklist

### Authentication

- [ ] **Require authentication on all MCP endpoints**: no unauthenticated tool invocation, ever.
- [ ] **Use short-lived tokens**: API keys and session tokens should expire. Long-lived static keys are a liability.
- [ ] **Use mTLS for server-to-server MCP links when mutual certificate identity is required**: it adds transport-level identity checks, but it is not an MCP protocol requirement and does not replace endpoint authorization.
- [ ] **Do not embed credentials in agent prompts or tool descriptions**: agents can leak these in responses.
- [ ] **Rotate credentials on a defined schedule**: and immediately on any suspected compromise.
- [ ] **Use a secrets manager** (e.g., Vault, AWS Secrets Manager) rather than environment variables for MCP server credentials.

### Authorization

- [ ] **Apply least-privilege scoping to every tool**: a tool that reads files should not have write permissions.
- [ ] **Separate read-only and write/execute tools**: require explicit elevated authorization for destructive or sensitive tools.
- [ ] **Enforce per-agent identity**: do not allow a shared credential to act on behalf of multiple agents if individual traceability matters.
- [ ] **Validate that the calling agent is authorized for the specific tool being invoked**, not just authenticated to the server.
- [ ] **Restrict which tools are visible to which agents**: tool discovery itself is an attack surface.
- [ ] **Audit authorization rules before every production deployment**: tools added during development often carry over-permissive access.

### MCP Authorization (spec revision 2026-07-28)

These apply to HTTP-based MCP servers and clients that use OAuth, as the [MCP authorization spec](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) defines it. STDIO servers should take credentials from the environment instead.

**Servers**

- [ ] **Publish OAuth 2.0 Protected Resource Metadata (RFC 9728)**: list `authorization_servers`, and advertise the document through the `resource_metadata` parameter of the `WWW-Authenticate` header or at `/.well-known/oauth-protected-resource`.
- [ ] **Accept only access tokens issued for this server as the audience**: reject every other token, including valid tokens minted for other services.
- [ ] **Never pass a client's token through to upstream APIs**: obtain a separate token for each upstream call. Token passthrough bypasses upstream audience checks and makes the server a confused deputy.
- [ ] **Return the required scopes in the `WWW-Authenticate` challenge**: use HTTP 401 for missing or invalid tokens and HTTP 403 with `error="insufficient_scope"` for step-up, so clients request only what the operation needs.

**Clients**

- [ ] **Send the RFC 8707 `resource` parameter** in authorization and token requests, set to the MCP server's canonical URI, even if the authorization server does not advertise support.
- [ ] **Require PKCE with `S256`**: if the authorization server metadata has no `code_challenge_methods_supported`, do not proceed.
- [ ] **Register with Client ID Metadata Documents or pre-registration**: Dynamic Client Registration is deprecated as of revision 2026-07-28. Redirect URIs must be `localhost` or HTTPS and must match registered values exactly.
- [ ] **Check the issuer**: the `issuer` in authorization server metadata must match the URL it was fetched from, and the RFC 9207 `iss` check must pass before the authorization code is used.

---

## Common Mistakes

| Mistake | Risk |
|--------|------|
| Single shared API key for all agents | Compromise of one agent exposes all |
| Tools scoped to server-level permissions | One tool invocation can escalate to full server access |
| No expiry on session tokens | Stolen tokens are valid indefinitely |
| Auth checks only at the gateway, not the tool layer | Bypass via direct MCP calls |
| Forwarding the client's token to upstream APIs | Confused deputy; upstream audience checks are bypassed |
| Accepting any token the authorization server signed | Tokens minted for other services work against the MCP server |

---

## References

- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [MCP Specification 2026-07-28: Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [RFC 9728: OAuth 2.0 Protected Resource Metadata](https://www.rfc-editor.org/rfc/rfc9728)
- [RFC 8707: Resource Indicators for OAuth 2.0](https://www.rfc-editor.org/rfc/rfc8707)
- [RFC 9207: OAuth 2.0 Authorization Server Issuer Identification](https://www.rfc-editor.org/rfc/rfc9207)
- [NIST SP 800-63B: Digital Identity Guidelines](https://pages.nist.gov/800-63-4/sp800-63b.html)

---

*[← Back to README](../README.md) | [Next: Input Validation →](02-input-validation.md)*
