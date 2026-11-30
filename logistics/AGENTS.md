<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project instructions

- Inspect the relevant code and existing project guidance before changing anything. Preserve current behavior, architecture, and UI unless the request explicitly calls for a change; avoid rebuilding unrelated pages or components.
- Never open, search, parse, copy, or disclose `.env` files or variants such as `.env.local` and `.env.production`. Do not expose secrets found elsewhere.
- Use production-quality, maintainable code. Validate changes with the narrowest relevant lint, test, build, and other checks that are feasible; report checks that could not be completed.

## Agent skills

Read the relevant project skill before starting work:

- For Next.js development, read [nextjs-production](.agents/skills/nextjs-production/SKILL.md). Follow this project's existing Next.js-generated instructions above and consult the installed Next.js documentation for the exact version before using version-sensitive APIs.
- For UI creation, UI changes, or redesign, read both [Hallmark](.agents/skills/hallmark/SKILL.md) and [Senior UI/UX Designer](.agents/skills/senior-uiux-designer/SKILL.md). Hallmark is the primary visual design quality standard; the designer skill guides user needs, information architecture, interaction, accessibility, and consistency. Preserve the existing design system and limit changes to the requested scope.
- For security-related changes or security reviews, read [Cloudflare Security Audit](.agents/skills/security-audit/SKILL.md) and its [project integration guidance](.agents/skills/security-audit/PROJECT-INTEGRATION.md). Use Cloudflare-specific checks only when project evidence shows Cloudflare is used.
- For significant full-stack changes, combine the relevant skills above. Do not load unrelated skills or treat a skill as permission to expand scope.
