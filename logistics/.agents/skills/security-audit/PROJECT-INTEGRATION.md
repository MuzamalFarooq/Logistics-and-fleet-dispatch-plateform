# Project Integration

This is the project-specific adapter for Cloudflare's upstream `security-audit` skill. It supplements the upstream methodology; the upstream skill's sandbox, validation, and evidence requirements remain mandatory.

Upstream source: [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill), pinned at commit `c1c8a8c1471069fb0e188eeaff69b8e8db6564a8`.

## Non-negotiable handling rules

- Never open, read, search, parse, copy, print, or otherwise inspect `.env` files or variants. Never enumerate or dump ambient environment variables. Do not disclose secrets found elsewhere.
- Do not probe production or other live endpoints, Cloudflare zones, DNS, accounts, or shared infrastructure. Do not run target-controlled code unless every OS-enforced sandbox control in the upstream skill is available.
- If execution cannot be sandboxed, keep the review static and describe any required local or owner-verified check as `needs_validation`. Use dummy identities and values for any approved local fixture.
- Do not infer a vulnerability from a missing defense alone. Record affected trust boundaries, attacker control, source evidence, impact, severity, and a bounded remediation. Keep unverified deployment facts distinct from confirmed source findings.

## Next.js application coverage

First identify the actual routes, data-access paths, authentication patterns, framework version, and deployment configuration. Review applicable parts of the upstream hunting references for:

- Authentication, session lifecycle, cookie scope/flags, authorization, tenant and object ownership, and IDOR across pages, APIs, and mutations.
- Route Handlers, Server Actions, middleware or proxy logic, request parsing, server-side input validation, unsafe redirects, and error responses.
- SQL/NoSQL injection, stored/reflected/DOM XSS, CSRF, SSRF, unsafe deserialization, and trust in forwarded headers or request-derived URLs.
- Rate limiting, brute-force and abuse controls, public API exposure, security headers, CSP, CORS, HTTPS assumptions, and cache isolation.
- Secret handling, sensitive data in client bundles, rendered output, logs, or errors. Do not inspect `.env` to verify these; use source paths and non-secret configuration only.
- Direct and transitive dependencies using the committed package manifest and lockfile, plus locally available approved advisory tooling. Do not install packages or fetch dependencies as part of an audit.

Treat Server Actions and Route Handlers as independently reachable server entry points. Verify authentication, authorization, validation, and resource ownership on the server; a hidden button or client-side check is not an access-control boundary. Follow user-controlled data from source to sensitive operation or output, and verify any relevant framework behavior against documentation for the installed Next.js version.

## Cloudflare checks are conditional

Do not assume Cloudflare is configured or available. First establish its use from non-secret project evidence such as tracked deployment/configuration files, dependencies, or explicit project documentation. If evidence exists, review only the relevant configured controls, including WAF rules, rate limits, DNS records, proxy modes, origin exposure, and deployment/build settings. Distinguish repository-visible configuration from account-level or live state. Mark external facts `needs_validation`; do not claim a Cloudflare control is active or recommend a Cloudflare-only fix without evidence that it applies.

## Reporting

Use the upstream skill's finding schema, independent verification, severity rules, and report workflow when full-audit mode is explicitly requested. For a focused review, report only the requested scope. Include concise evidence references, exploit preconditions and impact, severity, and actionable remediation; separate confirmed findings, hardening observations, and items needing validation. Avoid copying secrets or unrelated personal data into reports.
