# Security Policy

## Supported versions

| Version           | Supported |
| ----------------- | --------- |
| Latest (`main`)   | ✅        |
| Older releases    | ❌        |

## Reporting a vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

Email **<support@smartofficesinc.com>** with:

- A description of the vulnerability and its potential impact
- Steps to reproduce or a minimal proof-of-concept
- Affected version(s) and platform(s)

We aim to acknowledge reports within **2 business days** and to release a fix within **14 days** of confirmation for critical issues.

We will credit you in the release notes unless you prefer to remain anonymous.

## Scope

In scope:

- Authentication and authorization bypasses
- Server-Side Request Forgery (SSRF) in the tile proxy
- Cross-Site Scripting (XSS) or injection vulnerabilities
- Sensitive data exposure (tokens, credentials, user data)
- Electron-specific issues (Node.js integration, preload sandbox escape, etc.)

Out of scope:

- Theoretical vulnerabilities without a practical impact
- Rate limiting / denial-of-service against self-hosted instances
- Findings from automated scanners without manual verification
