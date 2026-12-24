# Build Plan

## Core Principle

Feature-driven. Work is broken into phases, and each phase into features. Each feature is one agent session. Build in numbered order. Never start a feature before the previous one is done.

Pages with real design weight are built as UI with mock data first, verified visually, then wired to logic in a later feature. Smaller features combine UI and logic. No invisible backend phases: every feature ends with something that can be seen or tested.

Every session:

1. Read `progress-tracker.md`, `ui-registry.md`, `code-standards.md`, and the files named in the feature's **Read** line
2. Build only the feature. Nothing from later features
3. Mock data lives in `mocks/<page>.ts` at the repository root. Delete the file in the feature that wires the page to real data
4. Run typecheck, lint and Vitest. All pass before the feature is done
5. Append new components, patterns and values to `ui-registry.md`
6. Mark the feature done in `progress-tracker.md`

---

## Phase 1 — Foundation

### 01 Project Setup

**Read:** `architecture.md` (Stack, Folder Structure), `code-standards.md`, `ui-tokens.md`

**UI:**

- The existing responsive landing page at `/` is the themed app entry page; do not replace it with a temporary setup page.

**Logic:**

- Next.js 16 App Router, TypeScript strict, Tailwind v4, root-level `app/`, and `@/` alias mapped to the repository root
- Paste the Tweakcn `globals.css`. Apply the additions and overrides from `ui-tokens.md`
- Load DM Sans, Lora, IBM Plex Mono in the root layout
- shadcn/ui init. Add: button, input, textarea, select, checkbox, radio-group, label, dialog, sheet, dropdown-menu, popover, tabs, progress, skeleton, sonner, table, avatar. Restyle once in `components/ui/` to match `ui-tokens.md`
- Create the folder structure from `architecture.md`
- `server/config.ts` with `config`, `ARM_RULES`, `CAPABILITIES` and all constants from `code-standards.md`
- `app/providers.tsx`: TanStack Query provider
- `.env.example` with every variable in `code-standards.md`
- Scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `db:generate`, `db:migrate`, `db:seed`
- Vitest config. One smoke test
- GitHub Actions: typecheck, lint, test (`DATABASE_URL_TEST` as secret)
- `AGENTS.md` pointing to the `context/` files
- Create `context/progress-tracker.md` listing every feature in this plan with status

**Done when:** dev server shows the themed page and CI is green.

---

### 02 Database Schema and Seed

**Read:** `data-model.md`, `architecture.md` (Database Client Pattern), `library-docs.md` (Neon + Drizzle)

**Logic:**

- One schema file per domain in `server/db/schema/`. All enums, tables, indexes, UNIQUE and CHECK constraints from `data-model.md`
- `server/db/index.ts`: `createDb()` and `withDb()` using the `neon-serverless` Pool. Never `neon-http`
- drizzle-kit migration. Add a custom migration with triggers that raise on UPDATE or DELETE for `ledger_entries`, `review_log`, `bids`, `research_events`
- Seed script, safe to re-run: activity categories + guides, 3 to 7 weekly templates, 3 to 5 meetup spots, demo rewards, pilot sponsors, `study_settings` row (phase ACTIVE, `study_start` now)
- Seed content is placeholder text. Kareen replaces it. Keep content in `server/db/seed/content.ts`
- Vitest helper that connects to `DATABASE_URL_TEST` and resets tables between tests
- Tests: append-only triggers reject UPDATE and DELETE. CHECK rejects negative balance and `held > balance`

**Done when:** migration applies to the dev and test branches, seed runs twice without error, trigger tests pass.

---

### 03 Auth and Access

**Read:** `auth-access.md`, `api-and-modules.md` (Conventions), `library-docs.md` (Clerk, Next.js)

**UI:**

- Replace the setup page with the real landing page. Match the existing landing look. Get started and Start buttons go to `/sign-up` when signed out and `/home` when signed in
- `/sign-in` and `/sign-up` with Clerk components themed through the `appearance` prop to match tokens

**Logic:**

- Root-level `proxy.ts`: `clerkMiddleware`. Public: `/`, `/sign-in(.*)`, `/sign-up(.*)`. Everything else `auth.protect()`
- `server/auth/`: `getCurrentUser` (upsert `users` by `clerk_id`, role ADMIN if email is in `ADMIN_EMAILS`, arm null), `requireUser`, `requireOnboarded`, `requireRole`, `requireCapability`, `requirePage` for Server Components (redirects)
- `server/lib/errors.ts`: `AppError`
- `server/lib/http.ts`: `handle()` with the guard order from `auth-access.md`, Zod parse of params, query and body, per-request db opened and closed via `after()`, error mapping from `code-standards.md`. `ok()`
- Shared Zod helpers in `shared/schemas/common.ts` (`idParamSchema`, cursor query)
- `GET /api/me`: user, arm, phase, capabilities, pseudonym placeholder, unread count 0, due survey null. Later features fill the placeholders
- `(app)/layout.tsx` calls `requirePage`. Not onboarded redirects to `/onboarding`. Admin pages need ADMIN
- Tests: each guard failure returns the right code and status. Arm capability check returns FORBIDDEN. Admin email becomes ADMIN. Role is never read from the client

**Done when:** sign up creates a `users` row, `/api/me` returns the capability list, a non-admin cannot reach `/admin/*`.

---

### 04 App Shell

**Read:** `ui-rules.md` (App Shell, Page Header, States), `ui-tokens.md`, `ui-registry.md`

**UI:**

- `AppShell`: from `lg` a collapsible left sidebar (240px, 64px collapsed) with logo, nav and user block, plus a top bar with the EcoPoints chip and bell. Below `lg`: sticky header and bottom nav with a More sheet
- Admin shell: left sidebar with Moderation (Review queue, Appeals) and Operations (Challenges, Study and export), count badges, study phase pill and Log out. Below `lg`: header with a menu button that opens the sidebar in a sheet
- Shared components: `PageHeader`, `EmptyState`, `ErrorState`, `StatusBadge` (full mapping from `ui-tokens.md`), `EcoPointsAmount`, `DemoRewardBadge`, `ListRow`
- Mock capabilities in `mocks/session.ts` with a dev-only switch for A, B, C to check each nav
- `/home` placeholder page inside the shell

**Logic:**

- `hooks/useMe.ts`: TanStack Query on `GET /api/me`, key `["me"]`
- Nav items read `capabilities` from `useMe`. Nav order and More rule from `ui-rules.md`
- ADMIN gets the admin shell. USER gets the app shell
- Delete the mock session file
- Register every shared component in `ui-registry.md`

**Done when:** each arm shows the right nav on 375px and 1440px, and admin shows the admin nav.

---

### 05 Research Events and PostHog

**Read:** `architecture.md` (Analytics Pattern), `code-standards.md` (Research Events), `library-docs.md` (PostHog)

**Logic:**

- `shared/schemas/events.ts`: the 16 event names and a payload schema per event
- `server/modules/study`: `pseudonym(userId)` (first 12 hex of HMAC-SHA256 with `PSEUDONYM_SECRET`), `recordEvent(tx, e)` (inserts the internal `user_id` relation, arm, phase, and validated payload into `research_events`; skips ADMIN)
- `server/lib/requestContext.ts`: AsyncLocalStorage. `handle()` starts a context. `recordEvent` pushes to it
- `server/lib/posthog.ts`: one `posthog-node` client. After a successful handler, `after()` sends each collected event with `captureImmediate`, distinct id = pseudonym. Failures are logged and ignored
- Root-level `instrumentation-client.ts`: `posthog-js` init, `defaults: "2026-08-30"`, `autocapture: false`. Identify with the pseudonym from `/api/me`. Never send name or email
- `POST /api/events`: accepts only `session_started` and `guide_viewed`
- `hooks/useSessionStart.ts`: fires `session_started` once per browser session
- `/api/me` now returns the real pseudonym
- Tests: ADMIN writes nothing. Row has internal `user_id`, arm, phase, and a payload without personal identifiers. Pseudonym is stable and 12 hex chars. Unknown event name returns VALIDATION_ERROR

**Done when:** opening the app writes a `session_started` row and the same event appears in PostHog under the pseudonym.

---

## Phase 2 — Onboarding and Surveys

### 06 Onboarding — Full UI

**Read:** `ui-rules.md` (Onboarding, Forms), `project-overview.md` (Onboarding)

Build the full flow with mock data. No save logic.

**UI:**

- Header with logo only. Step bar ("Step 1 of 3") with progress
- Step 1: consent text in a scrollable `bg-muted` block, required checkbox "I agree", Continue. Text says rewards are demos with no real value
- Step 2: baseline survey, one question group per screen: attitude items (5-point scale) and knowledge items (single choice)
- Step 3: reward preferences. Multi-select chips of reward types. Shown only when `capabilities` includes `personalisation`
- Back as ghost, Next as primary `lg`. Final button "Finish"
- Placeholder questions and consent text in `shared/content/consent.ts` and `shared/content/surveys.ts`. Kareen replaces them. Knowledge answer keys never go in `shared/`

---

### 07 Onboarding Logic

**Read:** `auth-access.md` (Onboarding Gate), `api-and-modules.md` (study), `architecture.md` (Onboarding flow)

**Logic:**

- `POST /api/onboarding/consent`: `acceptConsent`. One tx. Take an advisory lock so concurrent sign-ups assign in order. Insert `consents`. `assignArm`: count users that have an arm, pick the arm with the lowest count, ties random. Set `users.arm` once. Events `consent_accepted`, `arm_assigned`. Return arm capabilities. 409 if consent already exists
- `POST /api/onboarding/complete`: `completeOnboarding`. Needs consent. Zod validates the survey. Server scores it (attitude mean, knowledge correct count using the key in `server/modules/study`). Save BASELINE `survey_responses`. Save reward preferences only if the user has `personalisation`, otherwise VALIDATION_ERROR. Set `onboarded_at`. Event `survey_submitted`. 409 if done
- Wire the UI: Step 1 calls consent. Step 3 shows only after consent response says `personalisation`. Finish calls complete, then redirect to `/home`
- Refresh `["me"]` after each call
- Gate: no consent opens step 1. Consent but not onboarded opens step 2
- Delete the onboarding mock
- Tests: 30 sequential and 10 concurrent sign-ups stay within one of balanced across arms. Arm never changes. Second consent and second complete return CONFLICT. Preferences from arm A or B rejected

**Done when:** a new account goes sign up to `/home` with an arm, a consent row, a BASELINE survey row and 3 events.

---

### 08 Surveys (End and Follow-up)

**Read:** `api-and-modules.md` (Surveys), `data-model.md` (survey_responses)

**UI:**

- `/survey/[phase]` narrow page. Reuses the onboarding survey form
- Banner on Home when a survey is due ("A short survey is ready"). Added in feature 18

**Logic:**

- `POST /api/surveys`: `submitSurvey`. Phase must equal `study_settings.open_survey`, else CONFLICT. UNIQUE `(user_id, phase)` so a second submit is CONFLICT. Server scoring as in 07. Event `survey_submitted`
- `/api/me` returns `dueSurvey`: the open phase if the user has no response for it, else null
- Page redirects to `/home` when the phase is not due
- Tests: wrong phase, duplicate, score calculation

**Done when:** setting `open_survey = 'END'` in the DB shows the survey and saves one response.

---

## Phase 3 — Learn and Log

### 09 Guides

**Read:** `ui-rules.md` (Screen Patterns), `api-and-modules.md` (education)

**UI:**

- `/guides`: grid of category cards (icon, name, one-line summary)
- `/guides/[category]`: narrow reading page. Title, up to 4 steps, "What counts" and "What doesn't" lists, "Log this activity" button to `/log?category={id}`

**Logic:**

- `education.listCategories`, `getGuide`. Server Components call them through `withDb()`
- Client component fires `guide_viewed` once on mount through `POST /api/events` with the category
- Unknown category is a 404
- Placeholder guides come from the seed

**Done when:** guide opens, `guide_viewed` row exists with the category.

---

### 10 Log Activity — Full UI

**Read:** `ui-rules.md` (Log activity, Forms), `ui-tokens.md`

Build with mock data. No upload or save.

**UI:**

- Narrow card: category select → proof code block (mock code in mono, copy button, "Expires in mm:ss") → two `PhotoSlot`s side by side labelled "Wide shot" and "Close-up" (empty, preview, uploading with progress, error) → Submit `lg`
- Instruction line: write the code on paper and keep it in view
- Result states after submit: Pending review (arm C), Logged (arms A, B). Button "Log another"
- Weekly challenge select: optional line "This counts toward this week's challenge" when a template is attached
- Build `PhotoSlot`, `ProofCodeBlock`, `CountdownTimer` as shared components

---

### 11 Uploads and Proof Codes

**Read:** `auth-access.md` (Uploads), `library-docs.md` (ImageKit), `api-and-modules.md` (Uploads and Proof)

**Logic:**

- `GET /api/uploads/auth`: Arcjet rate limit by user id. Returns ImageKit signed upload params
- `server/modules/files`: `verifyUpload(fileId, { userId })`. Fetch file details from ImageKit. Check folder is `/proofs/{userId}/`, private, mime in `ALLOWED_MIME`, size at most `UPLOAD_MAX_BYTES`. On failure delete the file and throw `UPLOAD_INVALID`. Also `signedUrl(path)` using `SIGNED_URL_TTL_SECONDS`
- `hooks/useProofUpload.ts`: get signed params and the server-computed user folder, call `upload()` with that folder and `isPrivateFile: true`, progress callback, abort on unmount. Returns `fileId`
- `PhotoSlot` file input: `accept="image/*" capture="environment"`. Shows local preview, progress, error with retry
- `POST /api/proof-codes`: `issueProofCode`. If the user has an active unused unexpired code, return it. Otherwise create one with `PROOF_CODE_LENGTH` characters from an unambiguous alphabet using `crypto.randomInt`. Expiry `PROOF_CODE_TTL_MINUTES`
- `hooks/useProofCode.ts`. Countdown reaches zero: show "Get a new code"
- Wire `/log` photo slots and code block. Keep Submit disabled until Feature 13 adds submission creation
- Tests with mocked ImageKit: wrong folder, public file, wrong mime, oversize all delete the file and return `UPLOAD_INVALID`. Code reuse of an active code

**Done when:** two photos upload from a phone, and are private in ImageKit under the user folder.

---

### 12 Wallet and Ledger (Arms B, C)

**Read:** `architecture.md` (Ledger Pattern), `data-model.md` (ledger_entries, Rules), `api-and-modules.md` (ledger)

**UI:**

- `/wallet` per `ui-rules.md`: balance card (spendable large, held below), daily earn meter ("40 / 100 EcoPoints today"), ledger list with signed amounts and icons, empty state "No EcoPoints yet. Log an activity to earn some."
- Header EcoPoints chip shows the balance and links here

**Logic:**

- `server/modules/ledger`: `earn`, `spend`, `hold`, `release`, `transfer`, `remainingDailyCap`, `getWallet`. All take the caller's `tx`
- Every function: lock the user row with `.for("update")`, then check the idempotency key, then insert the entry, then update `users.balance` and `users.held`
- `earn`: clamp to `remainingDailyCap`. FOLLOW_UP credits 0. Always writes an entry, even with 0. Records `ecopoints_credited { requested, credited, clamped }`
- `spend` and `hold` need spendable (`balance - held`) at least the amount, else `INSUFFICIENT_POINTS`
- `transfer`: lock both users in ascending id. Two entries with keys `:out` and `:in`. Not subject to the earn cap
- `GET /api/wallet` [wallet]: balance, held, spendable, cap remaining, ledger page by cursor
- `hooks/useWallet.ts`. The chip and wallet page both use it
- Tests on the Neon test branch: concurrent earns never pass the cap, same key twice writes one entry, overspend fails, hold then release returns to zero held, opposite concurrent transfers do not deadlock, FOLLOW_UP credits 0, `balance` always equals the sum of entries

**Done when:** all ledger tests pass. The page shows the empty state until feature 13.

---

### 13 Submission Create

**Read:** `api-and-modules.md` (Submissions, challenges.currentWeekly), `architecture.md` (Activity Submission), `data-model.md` (submissions)

**Logic:**

- `challenges.currentWeekly(db, now)`: `templates[floor((now − study_start) / cadence) % count]`, null in FOLLOW_UP. `PERSONAL_CHALLENGE_CADENCE_DAYS` sets the cadence
- `POST /api/submissions`: Arcjet. Zod schema. Verify both photo files with `verifyUpload` before opening the transaction
- `submissions.create`, one tx:
  - Lock the proof code. Must be owned, unused, unexpired, else `PROOF_CODE_INVALID`. Mark it used
  - Require one WIDE and one CLOSE_UP photo
  - Status from `ARM_RULES`: arm C PENDING. Arms A and B UNREVIEWED, or PENDING with `audit_selected` when `random < AUDIT_SAMPLE_RATE`. Inject the random source so tests are deterministic
  - `templateId` must equal the current weekly template. Store `week_index`. Allowed while the user's non-rejected logs for it this week are fewer than `target_count` (default 3), else CONFLICT. Not allowed in FOLLOW_UP
  - `challengeId` is accepted by the schema. Until feature 20, reject it with VALIDATION_ERROR
  - Arm B only: `ledger.earn()` in the same tx, key `submission:{id}`. Requested points from the category `base_points`. Set `credited_points`
  - Weekly bonus: when the linked logs reach `target_count`, arm B pays the template `points` with `ledger.earn()` key `weekly:{userId}:{weekIndex}`. Arm A pays nothing. Both record `challenge_completed { kind: weekly }` once
  - Events: `submission_created`
- Wire `/log` to the endpoint. Show the result card
- Tests: status per arm, arm B credit and arm A none, code reuse and expiry, target count caps linked logs, weekly bonus pays once, audit sampling, cap clamp on credit

**Done when:** a submission works for each arm, arm B shows a credit in the wallet, arm A shows no points anywhere.

---

### 14 My Submissions

**Read:** `ui-rules.md` (My submissions), `api-and-modules.md` (Submissions)

**UI:**

- `/submissions`: divided-row list with thumbnail, category, date, status badge. Tabs All, Pending, Approved, Rejected (arm C only). Empty state with "Log an activity"

**Logic:**

- `GET /api/submissions?status=` with cursor. `signedPhotoUrls` for owner thumbnails
- Own-view serializer: for arms A and B always return the status as UNREVIEWED ("Logged") whatever the audit state. Audit results and `audit_selected` are never returned to participants
- Arm C rejected rows return `reasonCode`. UI shows the matching tip from `shared/content/reasons.ts`
- Credited points shown only with the `wallet` capability
- `refetchInterval` returns a number while any row is PENDING, `false` otherwise
- Tests: arm A or B never sees PENDING or REJECTED, other users' submissions return 404

**Done when:** arm C shows Pending then updates in place after review (feature 17).

---

## Phase 4 — Review and Home

### 15 Admin Review — Full UI

**Read:** `ui-rules.md` (Admin review)

Build with mock data. No logic.

**UI:**

- `/admin/review` two panes. Left: queue rows (thumbnail, category, age, badge). Right: detail card with both photos, proof code check line, category, history, reason code select, Approve and Reject `lg`
- Mobile: queue, then detail on a new screen
- Audit items show a neutral "Audit" badge
- Empty state "Nothing to review"
- Reject requires a reason code. Show the inline error when missing

---

### 16 Notifications

**Read:** `api-and-modules.md` (notifications)

**UI:**

- Bell in the header with unread dot. Popover list of rows (icon, text, time). "Mark all read"

**Logic:**

- `notifications.notify(tx, userId, kind, body)`. Kinds: `submission_decision`, `outbid`, `auction_won`, `handover_requested`. Always called inside the cause's transaction
- `GET /api/notifications` (polled every 30 seconds), `PATCH /api/notifications` to mark read
- `/api/me` returns the unread count
- Body text is plain language, built in the module. Never raw codes
- Tests: own only, mark read, notify rolls back with its tx

---

### 17 Review and Audit Logic

**Read:** `architecture.md` (Review and Credit), `api-and-modules.md` (Admin, submissions)

**Logic:**

- `GET /api/admin/summary` through `study.adminSummary`: review and audit pending, open appeals, challenge and sponsor counts, users per arm, onboarded, survey responses per phase, event counts per arm. Wire the sidebar badges
- `GET /api/admin/submissions`: PENDING queue, arm C first then oldest first, signed photo URLs, polled every 10 seconds
- `POST /api/admin/submissions/[id]/review`: `submissions.review`, one tx. Lock the row. Must be PENDING, else CONFLICT. Write `review_log`
  - Arm C: decision APPROVED or REJECTED. Reject needs `reasonCode`. Approved: `ledger.earn()` key `review:{id}`, set `credited_points`. Records `submission_reviewed`. `notify` the user. Weekly: when approved linked logs reach `target_count`, pay the template bonus (`ledger.earn()`, key `weekly:{userId}:{weekIndex}`) and record `challenge_completed { kind: weekly }`. Community: `challenge_completed` when linked
  - Arm A or B with `audit_selected`: write an AUDIT log, set status. Never touches the ledger. Records `submission_audited`. No notification
- Wire the UI. Polling updates the queue. Delete the mock
- Tests: two admins approve at once gives one credit. Approving twice gives CONFLICT. Daily cap clamps an approval. Reject gives no credit. Audit leaves the balance unchanged

**Done when:** an arm C submission goes Pending to Approved, the wallet shows the credit, and the user gets a notification.

---

### 18 Home

**Read:** `ui-rules.md` (Home), `api-and-modules.md` (challenges.currentWeekly)

**UI:**

- `/home` per `ui-rules.md`: weekly challenge card (featured), balance card (`wallet`), recent submissions, guides strip, survey banner when `dueSurvey` is set

**Logic:**

- Server Component loads through `withDb()`: current weekly template, last 3 submissions, wallet summary if allowed
- Weekly card progress from `challenges.weeklyProgress`: "2 of 3 logged" and the bonus. States: not started, in progress, done. Hidden in FOLLOW_UP
- "Log it" goes to `/log?template={id}`. `/log` reads it and attaches `templateId`
- Survey banner links to `/survey/[phase]`
- Guides strip links to `/guides`. Recent submissions "See all" links to `/submissions`. Log page links to the guide for the chosen category
- Capability-gated blocks do not render when missing

**Done when:** all three arms render a correct Home with no points UI on arm A.

---

## Phase 5 — Community Challenges (Arm C)

### 19 Challenges — Full UI

**Read:** `ui-rules.md` (Challenges, Admin pages)

Build with mock data.

**UI:**

- `/challenges`: search input, Leaderboard button, card grid (16:9 thumbnail, title, sponsor, progress bar with number, Join button)
- Display name dialog (use my name or choose a username). Opens from the Join button in the mock
- `/challenges/[id]`: locked room until joined (comments and meetup note hidden). After joining: header card (title, description, progress, Join or Joined), member count, comment thread (avatar, name, time, text), composer
- `/admin/challenges`: table of challenges and a create form (sponsor select, title, type, start and end dates, target, reward points, optional meetup note)

---

### 20 Challenge Logic

**Read:** `api-and-modules.md` (Challenges), `data-model.md` (challenges)

**Logic:**

- `PATCH /api/me/display-name` through `profile.setDisplayName`. Once. Custom 3 to 20 characters, or first name + last initial from Clerk. Unique ignoring case
- `GET /api/challenges` [challenges]: `?q=` search on title and sponsor. Active and upcoming, with derived progress and `joined`
- `POST /api/challenges/[id]/join`: active window only, once, else CONFLICT. No display name returns `DISPLAY_NAME_REQUIRED`: the UI opens the dialog, then retries. Event `challenge_joined`
- Comments: `GET` and `POST`, members only, max 500 characters, Arcjet on `POST`
- `challenges.progress`: count of APPROVED linked submissions against `target`. Never stored
- `GET` and `POST /api/admin/challenges`: create for a seeded sponsor. Rejected in FOLLOW_UP
- Remove the guard from feature 13: `challengeId` needs membership and an active window. Requested credit is the challenge `reward_points` per linked submission
- `/log` shows a select of joined active challenges
- `challenge_completed` follows the credit point: on approval for arm C
- Delete the mocks
- Tests: join twice, join after end, comment as non-member returns 404, create rejected in FOLLOW_UP, progress counts only approved

**Done when:** an arm C user joins, logs against the challenge, and the shared bar moves after approval.

---

### 21 Leaderboard (Arm C)

**Read:** `ui-rules.md` (Leaderboard), `api-and-modules.md` (challenges.leaderboard)

**UI:**

- `/challenges/leaderboard` per `ui-rules.md`: "This week" label, top 10 rows, your row pinned when outside the top 10, empty state. No balances

**Logic:**

- `challenges.leaderboard(db, userId, now)`: count APPROVED submissions linked to community challenges whose `created_at` falls in the current Lagos week. Only users with a `display_name`. ADMIN excluded. Ties share a rank
- `GET /api/challenges/leaderboard` [challenges]: top 10 plus the caller's row. Fields: `rank`, `displayName`, `count`, `isMe`. Polled every 60 seconds
- Wire the Leaderboard button on `/challenges`
- Tests: ties, ADMIN and nameless users excluded, week boundary in Lagos time, response has no balance fields, arms A and B get FORBIDDEN

**Done when:** two arm C users with names appear ranked after approvals, and no balance appears anywhere on the page.

---

## Phase 6 — Rewards and Badges (Arms B, C)

### 22 Rewards — Full UI

**Read:** `ui-rules.md` (Rewards)

Build with mock data.

**UI:**

- `/rewards`: card grid (1:1 image, title, cost in mono, Demo reward badge, Redeem button)
- Redeem dialog: summary, cost, the demo label, Cancel and Redeem. Success state with the demo code
- "My redemptions" list below the grid
- Disabled Redeem with a text reason when spendable balance is too low

---

### 23 Redeem and Personalisation

**Read:** `api-and-modules.md` (rewards), `project-overview.md` (Demo Rewards)

**Logic:**

- `GET /api/rewards`: active only, each flagged demo
- `POST /api/rewards/[id]/redeem`: Arcjet. `rewards.redeem`, one tx: `ledger.spend()` key `redeem:{redemptionId}`, insert redemption, generate a random demo code, event `reward_redeemed`. Nothing is delivered
- Arm C only: order the catalogue with the user's `reward_preferences` types first. Home shows a "For you" strip of up to 3 preferred rewards
- Wire the UI. Delete the mock
- Tests: insufficient points, double submit with the same key, ordering for arm C and plain order for arm B

**Done when:** redeeming lowers the balance, shows a demo code, and every screen shows the demo label.

---

### 24 Badges

**Read:** `data-model.md` (badges)

**UI:**

- Badge strip on Wallet: earned badges in colour, locked ones muted with their rule in text

**Logic:**

- `BADGES` list in `server/config.ts`: code, title, description and a rule over counts (for example approved or credited submissions, challenges completed). Kareen supplies the real list. Seed placeholder rules
- `badges.award(tx, userId)` runs after a credit and after a challenge completes. Inserts `user_badges` once per badge
- No new research events
- Tests: a badge awards once, only with `wallet` capability

---

## Phase 7 — Auction (Arms B, C)

### 25 Auction — Full UI

**Read:** `ui-rules.md` (Auction browse, Listing detail, Create listing)

Build with mock data.

**UI:**

- `/auction`: search input, filter bar (material, currency, price range), sort select (Latest, Price high to low, Ending soon), listing card grid with image, title, seller name, bid, time left. Load more
- `/auction/[id]`: image, title, status badge, bid panel, description, meetup spot card. Mock every state: checking photo, in review, rejected with Appeal, live, ended, awaiting handover (two-sided confirm checklist), completed, not completed. Seller view and buyer view
- `/auction/new`: photo slot, title, description, material select, currency select (EcoPoints or Money), starting price, duration select, meetup spot select, fee summary. Money currency shows "Payment is arranged outside the app"
- Fixed material list in `shared/content/materials.ts`

---

### 26 Create Listing

**Read:** `api-and-modules.md` (auction.createListing), `data-model.md` (listings)

**Logic:**

- `GET /api/auction/meetup-spots`
- Listing photo uses the upload hook with folder `/listings/{userId}`
- `POST /api/auction/listings`: Arcjet. `createListing`, one tx:
  - Slots: `min(1 + floor(approved in last 7 days / 3), SLOT_MAX)` minus listings today in Lagos time. None left gives `SLOT_LIMIT`
  - `ledger.spend(LISTING_FEE)`
  - Verify the photo. Duration must be in `AUCTION_DURATION_HOURS`
  - Insert with status PENDING_AI, `duration_hours`, no `starts_at` or `ends_at`
  - Event `listing_created`
  - After commit: trigger the `verify-listing` job with the listing id as the idempotency key
- No display name returns `DISPLAY_NAME_REQUIRED`: open the display name dialog, then retry
- `GET /api/auction/listings` accepts `?q=` (title) and returns `sellerDisplayName`
- Wire `/auction/new`. Result card with the PENDING_AI badge and polling
- Tests: slot formula, fee debit, no slots left, fee refused when points are short and nothing is inserted

---

### 27 AI Verification and Appeals

**Read:** `library-docs.md` (Gemini, Trigger.dev), `architecture.md` (Background Job Pattern), `api-and-modules.md` (auction, Admin)

**Logic:**

- `server/modules/ai-verification`: `verifyRecycledArt(url)`. Gemini with a JSON schema from Zod: `{ isRecycledArt, confidence, reason }`. Model from `GEMINI_MODEL`. Never called from a request
- `server/jobs/verifyListing.ts`: retries with backoff. Loads the listing, calls `ai-verification` with a signed URL, calls `applyVerificationResult` through `withDb()`
- `applyVerificationResult`:
  - `isRecycledArt` and confidence at least `AI_PASS`: ACTIVE, `starts_at` now, `ends_at = starts_at + duration_hours`, trigger `close-auction` with `delay: ends_at` and the listing id as idempotency key
  - Confidence from `AI_REVIEW_MIN` up to `AI_PASS`, or an AI error after retries: IN_REVIEW and a system appeals row
  - Lower: REJECTED
  - Event `listing_verified`
- `POST /api/auction/listings/[id]/appeal`: seller only, REJECTED only, once. Creates an OPEN appeal
- `/admin/appeals` page (UI and logic): list from `GET /api/admin/appeals` with both photos, AI result and reason, Uphold and Deny. `PATCH /api/admin/appeals/[id]`: UPHELD sets ACTIVE and schedules the close. DENIED sets REJECTED. No refund either way. Wrong status gives `INVALID_TRANSITION`
- Detail page polls every 5 seconds until the status is terminal for this step
- Tests: three routing bands, AI error routes to IN_REVIEW, appeal once, appeal on a non-rejected listing fails, UPHELD schedules exactly one close job

---

### 28 Bidding

**Read:** `architecture.md` (Bidding), `api-and-modules.md` (placeBid)

**Logic:**

- `POST /api/auction/listings/[id]/bids`: Arcjet at `BID_LIMIT_PER_MIN`. `placeBid`, one tx:
  - Lock the listing. Must be ACTIVE and before `ends_at`, else `LISTING_CLOSED`. Not the seller
  - Amount at least highest + `MIN_BID_INCREMENT`, or at least the starting price for the first bid, else `BID_TOO_LOW`
  - ECOPOINTS: `release()` the previous holder. `hold()` the bidder. A raise by the current highest bidder holds only the difference. `INSUFFICIENT_POINTS` if short
  - MONEY: no holds
  - Append the bid. Update `current_bid` and `highest_bidder_id`
  - `notify` the outbid user. Event `bid_placed`
- Bid panel wired: amount input, minimum shown, error messages from the code map. Detail refetches every 5 seconds while ACTIVE
- Tests: two simultaneous equal bids, only one wins. Outbid releases the hold. Own raise. Insufficient points. Seller bid refused. Bid after `ends_at` refused

---

### 29 Close and Handover

**Read:** `architecture.md` (Auction Close and Handover), `api-and-modules.md` (closeListing, confirmHandover, relist)

**Logic:**

- `server/jobs/closeAuction.ts`: delayed task calls `closeListing(db, id)`
- `closeListing` is idempotent. Lock the listing and skip unless ACTIVE. With bids: AWAITING_HANDOVER, create the `handovers` row, `notify` winner (`auction_won`) and seller (`handover_requested`). No bids: EXPIRED
- Fallback: when the detail route reads an ACTIVE listing past `ends_at`, call `closeListing` in `after()`
- `POST /api/auction/listings/[id]/handover`: role is derived from the user (buyer or seller). Sets that side's timestamp once. When both are set: COMPLETED. ECOPOINTS: `release()` then `transfer()` to the seller in the same tx. Event `handover_confirmed` per confirm
- Seller "Relist" button: AWAITING_HANDOVER older than `PAY_WINDOW_HOURS`. Marks the old listing FAILED, releases the hold, creates a new ACTIVE listing with a fresh `ends_at`, no fee, no re-verification, and schedules its close
- Wire all remaining detail states from feature 25. Delete the mocks
- Tests: close runs once if triggered twice, no bids expires, both confirms complete once and transfer once, one confirm does not complete, relist before the window fails

**Done when:** a full auction runs end to end between two test accounts. Closes within 60 seconds of `ends_at`.

---

## Phase 8 — Study Operations and Release

### 30 Study Console and Follow-up

**Read:** `api-and-modules.md` (study), `project-overview.md` (Follow-up)

**UI:**

- `/admin/study`: stat cards (users per arm, onboarded count, survey response counts), phase switch with a confirm dialog, "Open END survey", "Open follow-up survey", "Close surveys" buttons, Export button (wired in 31)

**Logic:**

- Stat cards read `GET /api/admin/summary` (built in feature 17)
- `PATCH /api/admin/study/phase`: ACTIVE to FOLLOW_UP only, one way. `PATCH /api/admin/study/survey`: `openSurvey` END, FOLLOW_UP or null
- FOLLOW_UP behaviour, each with a test:
  - `ledger.earn` credits 0 and still writes an entry
  - `currentWeekly` returns null, Home hides the card, `/log` hides the weekly option
  - `challenges.create` throws
  - Logging stays open
- Admin actions never write research events

**Done when:** switching phase changes behaviour for all users on the next request.

---

### 31 Export

**Read:** `api-and-modules.md` (exportCsv), `auth-access.md` (Pseudonymisation)

**Logic:**

- `GET /api/admin/export`: ADMIN only. `exportCsv` streams CSV through a `ReadableStream` in cursor batches
- Two files in one zip or two downloads: events (pseudonym, arm, phase, event, payload, timestamp) and survey responses (pseudonym, arm, phase, scores, answers)
- Never select `email`, `clerk_id`, names or raw user ids
- Export button on `/admin/study`
- Tests: output contains no email, no uuid of a user, row counts match the tables

---

### 32 Hardening and Pilot Readiness

**Logic:**

- Access matrix test: every route against every arm, ADMIN and signed-out. Each returns the expected status
- Confirm Arcjet runs on uploads auth, proof codes, submissions, comments, redeem, listings, bids
- Check every screen at 375px, 768px and 1440px. Keyboard focus visible. No horizontal scroll. Demo label on every reward surface
- Check arm neutrality: arm A shows no points UI anywhere, no screen shows an arm name
- Run Lighthouse on `/home` and `/log` on mobile emulation. Fix anything above 3 s load
- Production setup: Neon main branch, Clerk production keys, Trigger.dev deploy, ImageKit, PostHog project, Vercel env, `ADMIN_EMAILS`
- Replace placeholder seed content with the real content
- CI green on typecheck, lint and Vitest

**Done when:** a fresh account completes sign up to first submission in under 5 minutes on a phone, and the checks above pass.

---

## Content Placeholders

Kareen supplies these. Seed placeholders until then, clearly marked as placeholder in the text.

| Content                              | Lives in                              |
| ------------------------------------ | ------------------------------------- |
| Consent text                         | `shared/content/consent.ts`           |
| Survey questions                     | `shared/content/surveys.ts`           |
| Knowledge answer key                 | `server/modules/study`                |
| Guides and categories                | `server/db/seed/content.ts`           |
| Weekly challenge templates           | `server/db/seed/content.ts`           |
| Badge list and rules                 | `server/config.ts`                    |
| Meetup spots, sponsors, rewards      | `server/db/seed/content.ts`           |
| Config values (caps, fees, rates)    | `server/config.ts`                    |

---

## Feature Count

| Phase                              | Features |
| ---------------------------------- | -------- |
| Phase 1 — Foundation               | 5        |
| Phase 2 — Onboarding and Surveys   | 3        |
| Phase 3 — Learn and Log            | 6        |
| Phase 4 — Review and Home          | 4        |
| Phase 5 — Community Challenges     | 3        |
| Phase 6 — Rewards and Badges       | 3        |
| Phase 7 — Auction                  | 5        |
| Phase 8 — Study Operations and Release | 3    |
| **Total**                          | **32**   |