# Post-Quantum Readiness

**Audience:** Security engineers, platform teams and architects
**Risk level if skipped:** Medium, on a timeline set by the NIST IR 8547 transition dates

---

## Why It Matters

An MCP deployment carries long-lived sensitive traffic: agent instructions, tool calls and tokens. An adversary can record encrypted traffic today and decrypt it once a capable quantum computer exists, an approach known as **harvest now, decrypt later**. Signatures are exposed too: a future attacker could forge tokens or certificates signed with quantum-vulnerable algorithms.

NIST IR 8547 deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035. NSA CNSA 2.0 sets its own requirements for national security systems. Migration starts with knowing what you use.

---

## Checklist

### Inventory

- [ ] **Keep a cryptographic inventory of each MCP deployment**: TLS key exchange, certificate chains, the token-signing keys the authorization server publishes, and key material in agent and MCP config files. A CycloneDX 1.6 cryptographic bill of materials (CBOM) is a portable format for it.
- [ ] **Inventory the cryptography inside release artifacts before they ship**: certificates, keys and crypto libraries bundled into an MCP server's build output. Gate releases on deprecated algorithms.

### Transport

- [ ] **Offer hybrid post-quantum key exchange on MCP endpoints**: TLS 1.3 hybrid groups such as `X25519MLKEM768` combine ML-KEM with a classical curve, so the connection stays protected if either holds.

### Tokens and keys

- [ ] **Inventory the token-signing algorithms in the authorization server's JWKS** and plan a move to ML-DSA or composite (ML-DSA plus classical) signatures.
- [ ] **Reject unsafe token algorithms today**: `alg: none` and RSA keys below 2048 bits, independent of any quantum timeline.
- [ ] **Keep private keys out of agent and MCP config files** and the `.env` files they reference. Keys in config files travel wherever the config is copied, committed or shared.

### Planning

- [ ] **Set migration dates against NIST IR 8547**, and CNSA 2.0 where it applies, for each system in the inventory.

---

## Common Mistakes

| Mistake | Risk |
|--------|------|
| Treating post-quantum as a future problem | Traffic recorded now is exposed later |
| Inventorying TLS only | Token-signing keys and keys in configs are missed |
| Reading a clean scan as readiness | An inventory shows what was observed, not that nothing else is in use |

---

## Tooling

The controls above are vendor-neutral. Two open-source tools from the checklist's maintainers automate part of them:

- [Sentinel](https://github.com/Helixar-AI/sentinel) (Apache-2.0): its opt-in post-quantum module (preview) checks hybrid ML-KEM key exchange, certificate and token-signing algorithms and key material in agent configs, and writes a CycloneDX 1.6 CBOM.
- [ReleaseGuard](https://github.com/Helixar-AI/ReleaseGuard) (Apache-2.0): version 0.2.0 inventories the certificates, keys, crypto libraries and Go build information inside a release artifact and turns post-quantum readiness ratings into policy findings.

---

## References

- [NIST IR 8547: Transition to Post-Quantum Cryptography Standards](https://csrc.nist.gov/pubs/ir/8547/final)
- [NIST FIPS 203: ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204: ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [NSA: Commercial National Security Algorithm Suite 2.0](https://media.defense.gov/2025/May/30/2003728741/-1/-1/0/CSA_CNSA_2.0_ALGORITHMS.PDF)
- [CycloneDX 1.6: Cryptographic Bill of Materials](https://cyclonedx.org/capabilities/cbom/)

---

*[← CISO Summary](07-ciso-summary.md) | [Back to README](../README.md)*
