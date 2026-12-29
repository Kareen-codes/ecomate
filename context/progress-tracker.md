# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** 3 — Learn and Log (in progress)
**Last completed:** 10 Log Activity — protected mock UI with six local categories, local photo previews, and mock result states
**Next:** 11 Uploads and Proof Codes

---

## Progress

### Phase 1 — Foundation

- [x] 01 Project Setup (existing homepage preserved; local typecheck, lint, Vitest/Node tests, production build, and development response pass)
- [x] 02 Database Schema and Seed (schema, additive migrations, placeholder seed, and integration tests added; migration, seed, and constraint verification passes on the test database; configured `.env` migration was previously applied)
- [x] 03 Auth and Access (shared guards, `/api/me`, and ADMIN route boundary added; signed-in role/database verification and Arcjet rate limiting remain)
- [x] 04 App Shell (USER/ADMIN shells use the `/api/me` response; render tests cover roles, capabilities, empty/loading/error states, and mobile/desktop breakpoint classes)
- [x] 05 Research Events and PostHog (strict schemas, transactional recorder, pseudonym, allowlisted API, SDK mirroring, and client identify/reset implemented; user confirms database and end-to-end behavior work)

### Phase 2 — Onboarding and Surveys

- [x] 06 Onboarding — Full UI (inspiration-matched mint canvas/white workspace, EcoMate logo-only header with no hamburger, dynamic accessible dot progress, shared responsive question tiles, and capability-gated preferences; placeholder copy remains pending approval)
- [x] 07 Onboarding Logic (DB-backed consent, arm assignment, scoring, and completion use `meQueryKey` invalidation; all five database integration tests pass)
- [x] 08 Surveys (END/FOLLOW_UP schema, due-phase page/API, transactional scoring and event writes are implemented; all five database integration tests pass; Home banner remains planned for feature 18)

### Phase 3 — Learn and Log

- [x] 09 Guides (persisted summaries and sorting lists, active-category grid, focused reader, existing event route tracking, and migration/seed preservation tests)
- [x] 10 Log Activity — Full UI (protected `/log` route, six local mock categories, guide preselection aliases, fixed proof code/countdown, local photo slots and presentation states, and capability-driven result states; no activity database/API/upload/save; focused tests, typecheck, and lint pass)
- [ ] 11 Uploads and Proof Codes (proof-code persistence and mocked upload-policy checks pass; live two-photo USER upload remains pending)
- [x] 12 Wallet and Ledger (Arms B, C; all eight Neon ledger invariant tests pass)
- [x] 13 Submission Create (atomic proof/photo/event/ledger flow, safe POST result, current weekly progress, and real Log submission)
- [x] 14 My Submissions (owner-only list API, C-only status/count tabs, participant-safe rows, signed thumbnails, mapped rejection guidance, cursor paging, and pending-only polling)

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

- 2026-12-23: Feature 11 uses ImageKit direct browser uploads with server-issued auth parameters and a server-computed `/proofs/{userId}/` folder from `server/config.ts`; each slot reports its `fileId` to the form. Server verification enforces folder, private-file, MIME, and size policy and removes rejected files. Proof codes are cryptographically random, serialized per user, reused while active, and expire after the configured TTL. Arcjet limits are 10 upload-auth and 3 proof-code requests per minute per authenticated Clerk user. Submission remains disabled until Feature 13.
- 2026-12-23: Feature 10 uses six local mock categories and fixed proof-code/countdown fixtures; it performs no activity data reads/writes, API calls, uploads, or saves. The existing authentication guard and AppShell profile request remain, and guide detail links preserve the guide UUID while adding a stable `mockCategory` alias for Log preselection. Photo selection creates only a local preview.
- 2026-12-23: Pending review versus Logged is passed from the server using the `challenges` capability; client components receive only the result status and never branch on a study arm. All challenge examples and result copy identify the flow as a preview.
- 2026-12-23: Guides adds only `activity_categories.summary`, `guides.what_counts`, and `guides.what_doesnt`; server components read through `education` inside `withDb()`, while the existing `POST /api/events` route records one `guide_viewed` event per mounted category. The forward migration upgrades only exact seeded placeholders and preserves edited guide content and existing fields.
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
- 2026-12-23: Fixed two accessibility findings: onboarding primary-button hover now uses an opaque darker semantic token to preserve white-label contrast, and the loading spinner/shared button transitions honor reduced-motion preferences. Added regression assertions and updated the token/interaction registry.
- 2026-12-23: At the user's request, pulled forward a scoped Home dashboard refresh with real balance/guide content, empty states for unavailable metrics, a visible desktop sidebar logout action, and protected Wallet/Challenges placeholders. This is not completion of feature 18: its challenge, submission, and wallet data wiring remains pending, and feature 10 remains the next full roadmap feature.
- 2026-12-23: Refined the scoped Home dashboard against the supplied design: added the local meditating mascot, accessible five-minute recycling tips, and the warning-token leaf + EP balance treatment; adjusted the collapsed sidebar header to prevent the toggle from covering the logo. Home data features remain incomplete, and feature 10 remains next.
- 2026-12-23: Replaced the temporary five-tip rotation with the shared 50-tip recycling content module, selecting a non-repeating tip by 30-minute window; removed manual rotation and schedule copy while keeping the tip counter. Home data features remain incomplete, and feature 10 remains next.
- 2026-12-23: Restored the Home tip card's manual Next tip control and “Updates every 30 minutes” label at the user's request; automatic shared-window rotation remains active. Home data features remain incomplete, and feature 10 remains next.

---

## Notes

_Add notes here as the build progresses — workarounds, patterns, anything that differs from the context files._

- The public landing page and auth entry pages remain public. Protected onboarding and Home access reads the database; a Clerk session alone does not grant Home access.
- Consent, survey, and education seed content are placeholders and must be replaced with approved research materials before participant enrollment. Guides migration, placeholder backfill, and idempotent seed verification passed on `DATABASE_URL_TEST`; the configured `.env` database was not changed during feature 09 implementation.
- React Hook Form remains uninstalled; TanStack Query is configured through the app provider. Onboarding and survey forms use native accessible controls and TanStack mutations that invalidate `meQueryKey`.
- The Phase 1 setup checks pass locally. GitHub Actions will run after the changes are pushed; set `DATABASE_URL_TEST` in repository secrets before database integration tests are required.
- Signed-out `/api/me` returns 401, and public `/`, `/sign-in`, and `/sign-up` return 200 in production mode. Signed-in `/api/me` and USER-versus-ADMIN page/API behavior remain unverified without a test branch and authenticated session.
- Feature 11 adds Arcjet to the upload-auth and proof-code routes; configure `ARCJET_KEY` before production rate-limit enforcement.
- `/rate-limited` is a presentation route only. Connect it to a future Arcjet `RATE_LIMITED` response/redirect when that integration is implemented.
- Live authenticated USER/ADMIN browser checks at 375px and 1440px remain blocked without a configured test database and role-specific sessions; automated component tests cover both role branches and their responsive breakpoint classes.
- The user reports that the configured database and live end-to-end event behavior for Phase 1 feature 05 were verified. This session did not independently repeat those checks; Phase 1 remains in progress for outstanding feature 02/03 verification.
- Phase 2 features 07 and 08 now pass all ten database integration tests on `DATABASE_URL_TEST`. The due-survey Home banner remains intentionally deferred to feature 18.
- The requested Home refresh is a visual and navigation slice only; no Home, Wallet, or Challenges data workflows were added, so feature 18 and later Wallet/Challenges features remain incomplete.
- 2026-12-23: For the Home visual refinement, typecheck, lint, production build, focused Home/shell tests, and all 14 Node tests pass. The full Vitest run had four slow database test timeouts at the default five seconds; a serial diagnostic confirmed slow remote DB work and encountered a reset deadlock after the onboarding assignment exceeded 20 seconds. No Home UI tests failed.
- 2026-12-23: Feature 10 revised verification: all 19 focused Log Activity/Guide tests, typecheck, lint, and scoped diff checks pass. No database-backed feature tests are needed for the mock-only Log flow; the prior full Vitest run's database integration failures were caused by rejected `DATABASE_URL_TEST` authentication.
- 2026-12-23: Feature 11's 27 focused UI, ImageKit-mock, proof-code-generator, and Arcjet tests pass; typecheck, lint, production build, and `git diff --check` pass. The proof-code persistence test could not reach its assertions because the configured test DB rejected authentication; live upload verification also needs ImageKit credentials and a signed-in USER session.
- 2026-12-24: Feature 13 contract exception: `POST /api/submissions` does not use `Idempotency-Key`; retries use the consumed proof code and must match category plus both kind-to-file-ID pairs. `challengeId` remains rejected until Feature 20.
- 2026-12-24: Feature 13 passes nine Neon submission integration tests, 26 focused route/schema/Log/time tests, typecheck, lint, production build, and `git diff --check`. Feature 13 is complete; Features 11 and 12 remain pending and `Next` remains Feature 11.
- 2026-12-24: Feature 14 adds list-only `GET /api/submissions`, strictly scopes rows and cursor anchors to the authenticated user, and never accepts a user ID. Arms A/B receive only UNREVIEWED/Logged rows; Arm C alone receives review tabs/counts and mapped reason guidance. No detail route or schema migration was added.
- 2026-12-24: Feature 14 passes four Neon list-isolation/status/cursor tests, 36 focused route/schema/UI tests, typecheck, lint, production build, and `git diff --check`. Feature 14 is complete; Features 11 and 12 remain pending and `Next` remains Feature 11.
- 2026-12-28: Feature 11's proof-code active/reuse/expiry persistence case and 14 focused ImageKit-mock, proof-code, photo-slot, and Arcjet tests pass. Live two-photo upload through a signed-in USER session remains unverified, so Feature 11 stays pending. Feature 12 passes all eight Neon ledger invariant tests plus the Lagos-day boundary test (with a 30-second database-test timeout) and is complete; `Next` remains Feature 11.