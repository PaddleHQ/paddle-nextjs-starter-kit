# Agent notes

Read README.md for what this app is and how it fits together.

Skills for common tasks in this app are in `.agents/skills/` (also linked at `.claude/skills/`). If your tool doesn't load skills on its own, open the matching `SKILL.md` before starting:

- `edit-plans`: set up or change plans and Paddle price IDs in `src/catalog.ts`.
- `gate-features`: limit pages, components and actions to paying users or specific plans.
- `extend-billing`: webhooks and plugin callbacks, checkout, plan changes, pause and cancel, the Paddle API.
- `test-billing-locally`: run against the Paddle sandbox and debug a purchase that doesn't show up.
- `deploy-and-go-live`: deploy to Vercel or any host, and switch to live payments.

- Never invent Paddle IDs (`pri_`, `pro_`, `ctm_`, `sub_`, `txn_`). Create them with the Paddle MCP server if it's connected, or ask the user.
- Don't print, copy or commit values from `.env.local` or any other env file.
- Ask before anything that touches production: deploying, setting production variables, or running migrations against a production database.
- Leave the block below as it is. `next dev` rewrites it.

@CONTRIBUTING.md

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
