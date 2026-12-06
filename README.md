# Parola Oluştur — Security & Developer Tools

**Free browser-based security and cryptography developer tools — in Turkish and English.** Generate passwords, compare hashes, and inspect tokens locally in your browser.

[![CI](https://github.com/bahriy-dev/password-generator-parola-olustur/actions/workflows/ci.yml/badge.svg)](https://github.com/bahriy-dev/password-generator-parola-olustur/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-43853d.svg)](.nvmrc)

[Live application](https://parolaolustur.com) · [Türkçe](README.tr.md) · [Contributing](CONTRIBUTING.md) · [Deployment](docs/deployment.md) · [Security](SECURITY.md)

Generate passwords and passphrases, inspect JWTs, derive KDF hashes, compute checksums, and perform symmetric/asymmetric cryptographic operations locally in the browser. Expensive computations run inside a cancellable Web Worker.

Parola Oluştur is a **utility toolkit** for developers and everyday security tasks—it is **not** a password manager and never stores generated secrets. Store credentials in a dedicated password manager such as KeePassXC or Bitwarden.

This repository is a self-hostable **Next.js application**, not a published npm SDK or an independently audited cryptography library.

## What you can do

| Area | Capabilities |
| --- | --- |
| Passwords & Passphrases | Configurable random passwords, official EFF 7,776-word (CC BY 3.0) & expanded Turkish passphrases with independent uniform Web Crypto sampling, PINs, bulk generation, zxcvbn pattern check |
| Hashing & Checksums | SHA-2, SHA-3, BLAKE2b, BLAKE3, Keccak-256, RIPEMD-160, CRC32/CRC32C, Adler-32, FNV-1a, MurmurHash3, multi-hash, hash identification, and verification |
| Password Derivation (KDF) | Argon2id / Argon2i / Argon2d, scrypt, PBKDF2-HMAC, bcrypt generation and verification |
| Tokens & Encoding | JWT (encode, decode, HS256 verify), HOTP/TOTP, UUID v4/v7, NanoID, secure tokens, Base64, Hex, URL, HTML entity |
| Cryptography & Keys | AES-256-GCM (AEAD), RSA-OAEP/PSS, ECDSA (P-256), browser-dependent Ed25519, HKDF-SHA256, HMAC, PEM container parser, SPKI fingerprint, ECDH demo |
| PWA & Interface | Turkish and English routes, light/dark themes, command palette (`⌘K`), Android adaptive/maskable/monochrome PWA icons, versioned Service Worker, in-app issue reporting |

Tool availability is enforced explicitly in the registry and execution engine: unauthenticated `AES-CBC`, `ChaCha20-Poly1305`, and `Shamir` are disabled (`noindex`), and legacy hashes (`MD5`, `SHA-1`) display explicit security warnings.

## Quick start

Use Node.js 24 (see [.nvmrc](.nvmrc)) and npm.

```bash
git clone https://github.com/bahriy-dev/password-generator-parola-olustur.git
cd password-generator-parola-olustur
npm ci
npm run dev
```

Open <http://localhost:3000> for Turkish or <http://localhost:3000/en> for English. No database, account, API key, or environment file is required for local development.

For a production server:

```bash
npm run build
npm start
```

Use HTTPS outside localhost so browser Web Crypto, clipboard, and Service Worker APIs work. See [self-hosting and Railway](docs/deployment.md) for configuration and optional DevControl alert/report forwarding.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run check` | Type checking, lint, unit tests, production build |
| `npm test` | Reference vectors, differential checks, content, capability, report, and audit tests |
| `npm run test:tools` | Extended tool fuzz tests |
| `npm run test:e2e` | Playwright flows, route metadata, and WCAG 2.1 AA accessibility checks |
| `npm run lint -- --max-warnings 0` | Strict lint check used by CI |
| `npm audit --omit=dev` | Production dependency advisories |
| `npm run package:source` | Source archive excluding local configuration and generated files |

## Architecture

```text
src/app/                 App Router pages, locale routes, /api/reports, /api/health, PWA icon routes
src/components/          Generator, tool forms, navigation, ReportDialog, PwaRegistrar, shared UI
src/content/             Tool explanations and educational content
src/lib/crypto.ts        Random password, PIN, and independent-sampling passphrase generation
src/lib/wordlists/       Official EFF 7,776 Long Wordlist (CC BY 3.0) + expanded Turkish wordlist
src/lib/tools-engine.ts  Tool execution and algorithm dispatch
src/lib/hash/            Hash implementations, registry, and identification
src/lib/crypto.worker.ts Worker entry point for expensive computations
src/lib/i18n/            Translations and public URL mapping
src/proxy.ts             Routing and request-specific CSP nonces
public/sw.js             Versioned Network-First/Cache-First Service Worker
public/.well-known/      RFC 9116 security.txt
tests/                   Unit, differential, report API, audit, and browser E2E tests
```

## Privacy, boundaries & references

- **Randomness:** Web Crypto CSPRNG (`crypto.getRandomValues`) with rejection sampling (no `Math.random()`, zero modulo bias). Missing secure randomness fails explicitly.
- **Local processing:** Tool inputs, files (up to 10 MiB in memory), keys, and outputs are never sent to any application server.
- **Voluntary bug reports:** Submitting the optional "Report an issue" modal (`POST /api/reports`) sends only the issue category, page path, optional user note, and generated tracking ID—never tool inputs or passwords.
- **Optional analytics:** Disabled by default. When configured via environment variables, analytics load only after explicit visitor consent.
- **No independent audit:** This project has not undergone an independent third-party cryptographic audit, and JavaScript cannot guarantee constant-time execution.
- **Standards & references:**
  - [NIST SP 800-63B — Digital Identity Guidelines](https://pages.nist.gov/800-63-3/sp800-63b.html)
  - [NIST SP 800-38D — AES-GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
  - [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
  - [EFF Dice-Generated Passphrases (CC BY 3.0)](https://www.eff.org/dice) (`eff_large_wordlist.txt` SHA-256: `addd35536511597a02fa0a9ff1e5284677b8883b83e986e43f15a3db996b903e`)
  - [RFC 9106 (Argon2)](https://www.rfc-editor.org/rfc/rfc9106) · [RFC 7519 (JWT)](https://www.rfc-editor.org/rfc/rfc7519) · [RFC 4226 (HOTP)](https://www.rfc-editor.org/rfc/rfc4226) · [RFC 6238 (TOTP)](https://www.rfc-editor.org/rfc/rfc6238) · [RFC 9116 (`security.txt`)](https://www.rfc-editor.org/rfc/rfc9116)

See [SECURITY.md](SECURITY.md) for reporting vulnerabilities and [docs/remediation.md](docs/remediation.md) for historical security notes.

## License

[MIT](LICENSE) © 2026 Bahri Yilmaz. The EFF Long Wordlist is licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) by the Electronic Frontier Foundation. Third-party dependencies retain their own licenses.
