# Memory — Guides and Home Dashboard

Last updated: 2026-12-23 16:42

## What was built

- Implemented Guides with additive content fields/migration, survey-aligned educational seeds, server-side reads, browse/reader pages, and one-time `guide_viewed` tracking.
- Refreshed `/home` with live member balance and guide categories, honest empty states, a meditating mascot, and an accessible recycling-tip card with automatic shared 30-minute rotation.
- Restored the tip card’s manual Next tip control and “Updates every 30 minutes” label; the counter and automatic rotation remain.
- Added protected light “coming soon” pages for `/wallet` and `/challenges`; adjusted the USER sidebar footer/navigation and updated `context/ui-registry.md` and `context/progress-tracker.md`.

## Decisions made

- Home displays real data only; full challenge, wallet, and submission data workflows remain deferred.
- Tips use one shared tip per 30-minute window and users may manually advance the displayed tip.
- Wallet and Challenges are token-based light placeholders. Feature 10 Log Activity remains the next full roadmap feature; full Home feature 18 and full Wallet/Challenges features remain incomplete.
- Keep application and documentation edits uncommitted unless a commit is explicitly requested; preserve unrelated worktree changes.

## Problems solved

- Prevented desktop sidebar navigation items from compressing on short viewports and grouped the pinned profile with a visible sign-out action.
- Kept the EcoPoints link pointed at `/wallet` and the Home challenge action pointed at `/challenges` for eligible members.
- Restored the Home tip card’s manual rotation and schedule copy without removing automatic rotation.

## Current state

- Latest focused tip/Home tests passed: 7 tests across 3 files. `npm run typecheck`, `npm run lint`, and `git diff --check` passed.
- Earlier Guides/Home verification included a production build, full Vitest and Node test runs, and database-backed checks; no browser screenshot review was performed.
- Changes remain in the working tree; no commit was requested.

## Next session starts with

- Continue with roadmap feature 10, Log Activity. Do not treat the Home/Wallet/Challenges placeholders as completed feature work.

## Open questions

- None. A browser visual review can be done later if an authenticated preview environment is available.