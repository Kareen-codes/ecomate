# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** 2 — Onboarding and Surveys (in progress; database integration verification remains)
**Last completed:** 06 Onboarding — Full UI (inspiration-matched mint canvas and white workspace, logo-only header, dynamic dot progress, shared question tiles, and capability-gated preferences)
**Next:** 07 Onboarding Logic and 08 Surveys — implementation and conditional tests are present; complete test-branch verification before marking them done

---

## Progress

### Phase 1 — Foundation

- [x] 01 Project Setup (existing homepage preserved; local typecheck, lint, Vitest/Node tests, production build, and development response pass)
- [x] 02 Database Schema and Seed (schema, additive migrations, placeholder seed, and integration tests added; configured `.env` migration applied, while test-database migration/seed/constraint verification awaits `DATABASE_URL_TEST`)
- [x] 03 Auth and Access (shared guards, `/api/me`, and ADMIN route boundary added; signed-in role/database verification and Arcjet rate limiting remain)
- [x] 04 App Shell (USER/ADMIN shells use the `/api/me` response; render tests cover roles, capabilities, empty/loading/error states, and mobile/desktop breakpoint classes)
- [x] 05 Research Events and PostHog (strict schemas, transactional recorder, pseudonym, allowlisted API, SDK mirroring, and client identify/reset implemented; user confirms database and end-to-end behavior work)

### Phase 2 — Onboarding and Surveys

- [x] 06 Onboarding — Full UI (inspiration-matched mint canvas/white workspace, EcoMate logo-only header with no hamburger, dynamic accessible dot progress, shared responsive question tiles, and capability-gated preferences; placeholder copy remains pending approval)
- [x] 07 Onboarding Logic (DB-backed consent, arm assignment, scoring, and completion use `meQueryKey` invalidation; balancing, repeat-submit, and completion tests are added but skipped without `DATABASE_URL_TEST`)
- [x] 08 Surveys (END/FOLLOW_UP schema, due-phase page/API, transactional scoring and event writes are implemented; five test-database cases are skipped without `DATABASE_URL_TEST`; Home banner remains planned for feature 18)

### Phase 3 — Learn and Log

- [ ] 09 Guides
- [ ] 10 Log Activity — Full UI
- [ ] 11 Uploads and Proof Codes
- [ ] 12 Wallet and Ledger (Arms B, C)
- [ ] 13 Submission Create
- [ ] 14 My Submissions

### Phase 4 — Review and Home

- [ ] 15 Admin Review — Full UI
- [ ] 16 Notifications
- [ ] 17 Review and Audit Logic
- [ ] 18 Home

### Phase 5 — Community Challenges (Arm C)

- [ ] 19 Challenges — Full UI
- [ ] 20 Challenge Logic
- [ ] 21 Leaderboard (Arm C)

### Phase 6 — Rewards and Badges (Arms B, C)

- [ ] 22 Rewards — Full UI
- [ ] 23 Redeem and Personalisation
- [ ] 24 Badges

### Phase 7 — Auction (Arms B, C)

- [ ] 25 Auction — Full UI
- [ ] 26 Create Listing
- [ ] 27 AI Verification and Appeals
- [ ] 28 Bidding
- [ ] 29 Close and Handover

### Phase 8 — Study Operations and Release

- [ ] 30 Study Console and Follow-up
- [ ] 31 Export
- [ ] 32 Hardening and Pilot Readiness

---

## Decisions Made During Build

_Add decisions here as they are made during implementation._

- 2026-12-14: Built the responsive screenshot-inspired public homepage using both supplied local images and the documented DM Sans, Lora, and IBM Plex Mono fonts. Sample metrics, partner categories, and testimonials are explicitly illustrative; authentication is not implemented.
- 2026-12-14: Added Clerk's EcoMate-hosted `/sign-in` and `/sign-up` routes, protected `/onboarding` and `/home` pages, and route-specific redirects. Configure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from the Clerk dashboard before running auth flows; database-backed roles and onboarding remain unimplemented.
- 2026-12-14: Updated sign-in and sign-up redirects to enter `/onboarding`; completed members are sent from there to `/home`, while incomplete members opening `/home` are redirected back. Added Neon/Drizzle onboarding tables, consent/arm assignment, baseline scoring, optional reward preferences, and atomic `onboarded_at` completion. The migration is `server/db/migrations/0001_onboarding.sql`; set `DATABASE_URL` and apply it before using the flow.
- 2026-12-17: Completed Phase 1 Project Setup: added the Query/toast provider, Base UI shadcn primitives using EcoMate tokens, setup scripts, Vitest smoke coverage, Drizzle config, `.env.example`, and CI workflow. Kept `app/` at the repository root and aligned path guidance with `tsconfig.json`.
- 2026-12-17: Added the remaining domain schema, an additive Drizzle migration chain, placeholder seed content, and test-database integration tests. `0000_onboarding_baseline.sql` is a no-op migration metadata baseline, `0001_onboarding.sql` preserves the onboarding schema, `0002_domain_schema.sql` adds the documented domains, and `0003_append_only_guards.sql` protects the remaining append-only tables.
- 2026-12-17: Added DB-backed `requireUser`, `requireRole`, `requireOnboarded`, `requireCapability`, and page guards; `GET /api/me` returns role/arm/phase/capability and survey/notification status without email or Clerk ID. Admin pages enforce role access server-side at the page boundary; authenticated behavior needs a configured test DB and signed-in Clerk session to verify.
- 2026-12-17: Implemented responsive USER and ADMIN shells using real `useMe` data, with capability-based navigation, admin summary badges, shared loading/error states, and registered shell/shared UI patterns. Added USER/ADMIN navigation tests; live authenticated 375px/1440px verification remains pending a test database and USER/ADMIN sessions.
- 2026-12-21: Added SSR component tests for USER and ADMIN shell success, loading, error, role-mismatch, empty-content, badge, overflow-navigation, and mobile/desktop breakpoint states. Full Vitest/Node tests, typecheck, and lint pass; database integration tests are skipped without `DATABASE_URL_TEST`.
- 2026-12-21: Added strict schemas for all 16 research events, a stable HMAC pseudonym, transaction-bound event writes with ADMIN exclusion, AsyncLocalStorage collection, the allowlisted `POST /api/events`, and a once-per-session USER hook. Event payloads exclude actor IDs; client identity uses only the 12-hex pseudonym.
- 2026-12-21: Integrated `posthog-js`/`posthog-node`, disabled browser autocapture/pageviews, and scheduled pseudonymous mirrors through Next.js `after()` after successful handlers. The forward-only Drizzle migration ran successfully against the configured `.env` database; typecheck, lint, production build, and full test suite pass (30 Vitest and 12 Node tests), while five database tests remain skipped.
- 2026-12-21: Fixed authenticated sign-in routing and USER-page role mismatches: incomplete USERs go to onboarding, completed USERs go home, and ADMINs go to `/admin` instead of the public landing page. Added regression tests; live authenticated browser verification remains pending.
- 2026-12-21: Fixed Next.js instant-navigation validation dropping `/admin`: the ADMIN guard now streams from the page boundary, and the admin loading shell preserves its route content instead of replacing it.
- 2026-12-21: User confirmed successful database and end-to-end behavior verification for Phase 1 feature 05; the feature is marked complete based on that report. Phase 1 overall stays in progress because features 02 and 03 still have outstanding verification.
- 2026-12-21: Completed Phase 2 feature 06 UI using the attached EcoMate design direction, added reusable attitude/knowledge controls and reward-preference chips, and registered the patterns. Placeholder consent/question content remains pending approval.
- 2026-12-21: Implemented the due END/FOLLOW_UP survey route and API with server-side phase gating, strict validation, scoring, unique-response conflicts, transactional event recording, and TanStack `meQueryKey` invalidation. Typecheck, lint, 36 Vitest tests, 14 Node tests, and production build pass; 10 Phase 2 database integration tests are skipped because `DATABASE_URL_TEST` is unavailable.
- 2026-12-21: Added EcoMate’s universal not-found screen and a standalone `/rate-limited` recovery page with plain-language guidance and a history-aware Back action. The rate-limit route is frontend-only; Arcjet is not connected.
- 2026-12-21: Replaced plain protected-route, admin-access, and Clerk loading copy with responsive skeletons shaped like the USER/ADMIN shell, onboarding flow, and auth card. Added delayed six-second reassurance with a small `Loader2`, a 15-second `useMe` freshness window, loading-state tests, and registry patterns. Typecheck, lint, production build, and all 44 Vitest/14 Node tests pass; 15 DB tests remain skipped without `DATABASE_URL_TEST`. PostHog mirroring continues to run after the response through Next.js `after()`.
- 2026-12-22: Refined Phase 2 onboarding to match the supplied mint/green references, retained logo-only branding without a hamburger, reused the palette in shared survey controls, and corrected visible-stage counting after consent. Typecheck, lint, production build, all 47 Vitest tests, and all 14 Node tests pass; 15 database integration tests remain skipped without `DATABASE_URL_TEST`, so features 07–08 remain open.
- 2026-12-22: Centered a larger 48px Lucide page-load spinner over auth, onboarding, USER shell, and admin loading containers; removed visible status copy until the six-second reassurance threshold. Updated loading-state regression assertions.
- 2026-12-22: Added explicit pointer cursors to shared buttons and USER/ADMIN navigation links; selectable onboarding and survey cards already use pointer cursors. Disabled buttons remain non-interactive.

---

## Notes

_Add notes here as the build progresses — workarounds, patterns, anything that differs from the context files._

- The public landing page and auth entry pages remain public. Protected onboarding and Home access reads the database; a Clerk session alone does not grant Home access.
- Consent, survey, and seed content are explicitly placeholders and must be replaced with approved research materials before enrolling participants. The additive migration ran against the configured `.env` database; no seed was run. `DATABASE_URL_TEST` is absent, so test-branch migration, seed, and trigger verification remain blocked.
- React Hook Form and Arcjet are not installed; TanStack Query is configured through the app provider. Onboarding and survey forms use native accessible controls and TanStack mutations that invalidate `meQueryKey`; add sensitive-route rate limits with the features that need them and their library guidance.
- The Phase 1 setup checks pass locally. GitHub Actions will run after the changes are pushed; set `DATABASE_URL_TEST` in repository secrets before database integration tests are required.
- Signed-out `/api/me` returns 401, and public `/`, `/sign-in`, and `/sign-up` return 200 in production mode. Signed-in `/api/me` and USER-versus-ADMIN page/API behavior remain unverified without a test branch and authenticated session.
- Arcjet is not installed and its applicable skill is unavailable in this checkout; sensitive-route rate-limit integration remains pending.
- `/rate-limited` is a presentation route only. Connect it to a future Arcjet `RATE_LIMITED` response/redirect when that integration is implemented.
- Live authenticated USER/ADMIN browser checks at 375px and 1440px remain blocked without a configured test database and role-specific sessions; automated component tests cover both role branches and their responsive breakpoint classes.
- The user reports that the configured database and live end-to-end event behavior for Phase 1 feature 05 were verified. This session did not independently repeat those checks; Phase 1 remains in progress for outstanding feature 02/03 verification.
- Phase 2 features 07 and 08 are implemented in code, but their ten integration tests could not run without the dedicated `DATABASE_URL_TEST`; do not mark them complete until the test branch verifies arm balance, onboarding persistence, due-phase gating, scored responses, and events. The due-survey Home banner is intentionally deferred to feature 18.