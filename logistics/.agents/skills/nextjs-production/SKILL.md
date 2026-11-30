---
name: nextjs-production
description: Production engineering guidance for this Next.js App Router project. Use for Next.js implementation, architecture, data fetching, caching, performance, accessibility, SEO, error handling, or deployment work.
---

# Next.js Production Engineering

Apply this skill to changes in this Next.js application. Inspect the target files and package manifest first. This project currently declares Next.js 16.4.6; verify `package.json` again for each task because the installed version and APIs may change.

## Version-aware workflow

1. Read the nearest `AGENTS.md` and relevant source before editing.
2. Read the version-matched documentation installed with Next.js, starting at `node_modules/next/dist/docs/`. Follow this project's root `AGENTS.md` instruction to locate the relevant guide. If the installed guide is missing or unclear, consult the official Next.js documentation for the exact installed version.
3. Check current config and existing conventions before selecting an API. This project enables `cacheComponents` in `next.config.mjs`; verify the installed guide's caching behavior rather than applying assumptions from older Next.js versions.
4. Make the smallest change that fits the existing architecture, then run relevant lint, tests, and build checks when feasible.

Do not assume APIs, defaults, or cache behavior from memory. Avoid deprecated patterns and do not migrate unrelated code as part of a feature.

## App Router and component boundaries

- Use the App Router structure already present in `app/`. Prefer Server Components and server-side rendering by default.
- Add `'use client'` only for browser APIs, client state, effects, or event-driven interaction that cannot be handled on the server. Keep the client boundary as low and small as practical.
- Keep secrets, privileged data access, and authorization on the server. Never import server-only modules into client components or serialize secrets into props or rendered output.
- Separate data access, business rules, and presentation using the patterns already established in the project. Reuse shared components and helpers where appropriate.

## Data, caching, and mutations

- Fetch data close to the server-rendered route or component that needs it. Prefer direct server-side data access over calling the application's own HTTP endpoint from a Server Component.
- Use the cache and revalidation APIs documented for the installed Next.js version. State the intended freshness and invalidation behavior; do not cache user-specific or authorization-sensitive responses in a shared cache.
- Verify cache keys and tags include every relevant tenant, principal, and resource boundary. Revalidate only the affected data after a successful mutation.
- Validate all untrusted inputs on the server using existing project validators. Treat Server Actions and Route Handlers as public entry points: authenticate the caller, authorize the requested operation and resource, validate input, and return a safe response.
- Use parameterized database queries and existing data-access abstractions. Do not rely on client-side checks or hidden UI controls as authorization.
- Preserve safe, explicit error behavior. Do not return stack traces, secrets, or internal implementation details to clients.

## Performance and user experience

- Protect Core Web Vitals by minimizing client JavaScript, avoiding unnecessary hydration and waterfalls, and loading non-critical work only when needed.
- Use the project's existing image and font patterns, including Next.js optimization features where suitable. Set image dimensions or aspect ratios to avoid layout shift.
- Keep bundles and dependencies lean. Dynamically load expensive, non-critical client-only code when it measurably improves the initial experience.
- Provide route-appropriate loading, empty, not-found, and error states. Use App Router conventions such as `loading.js`, `error.js`, `not-found.js`, and `global-error.js` only where appropriate for the installed version and existing structure.
- Make interactions keyboard-operable, use semantic HTML, label controls, preserve visible focus, and respect reduced-motion preferences.

## Metadata, security, and delivery

- Define accurate route metadata with the supported Metadata API. Use canonical URLs, social metadata, and robots/sitemap features only when appropriate to the actual product; do not invent claims or expose private route content to indexing.
- Apply authentication, authorization, server-side validation, safe redirects, and secure cookie/session practices at the relevant server boundary. Use security headers and CSP consistent with actual scripts, hosting, and application requirements.
- Do not assume a hosting provider. Check the existing deployment configuration and official platform guidance before making runtime, image-host, cache, or networking assumptions.
- Verify the exact behavior requested. Prefer focused lint/tests first, then a production build when the change warrants it. Report any unavailable checks and any remaining assumptions.
