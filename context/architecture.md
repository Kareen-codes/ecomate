# Architecture

## Stack

| Layer              | Tool                      | Purpose                                                  |
| ------------------ | ------------------------- | -------------------------------------------------------- |
| Framework          | Next.js (App Router)      | Full stack framework                                     |
| Language           | TypeScript strict         | Throughout                                               |
| Database           | Neon Postgres             | Serverless Postgres                                      |
| ORM                | Drizzle ORM               | Schema, queries, migrations                              |
| Auth               | Clerk                     | Sign-up, sessions, route protection                      |
| Background jobs    | Trigger.dev               | AI Verification, delayed auction close                   |
| AI model           | Gemini (vision)           | Recycled-art check on listing photos                     |
| Images             | ImageKit                  | Proof photos, listing photos                             |
| Data fetching      | TanStack Query            | Client cache + polling. No WebSockets                    |
| Forms              | react-hook-form + zod     | Forms and validation. zod schemas shared with API routes |
| Security           | Arcjet                    | Rate limiting on sensitive routes only                   |
| Analytics          | PostHog                   | Research event mirror, product analytics                 |
| Styling            | Tailwind CSS + shadcn/ui  | UI components and styling                                |
| Testing            | Vitest                    | Unit + integration. Neon test branch                     |
| Hosting            | Vercel                    | Serverless deploy                                        |

---

## Folder Structure

```
/
├── AGENTS.md
├── trigger.config.ts                          → Trigger.dev config, dirs: ["./server/jobs"]
├── drizzle.config.ts
├── .env.example
├── context/
│   ├── project-overview.md
│   ├── architecture.md
│   ├── detailed-architecture/
│   │   ├── data-model.md
│   │   ├── auth-access.md
│   │   └── api-and-modules.md
│   ├── library-docs.md
│   ├── code-standards.md
│   ├── build-plan.md
│   └── progress-tracker.md
├── Root-level application sources (visual grouping; not a directory)
│   ├── proxy.ts                               → Clerk clerkMiddleware (Next.js 16)
│   ├── instrumentation-client.ts              → PostHog browser init
│   ├── app/
│   │   ├── layout.tsx                             → Root layout, Clerk provider
│   │   ├── providers.tsx                          → TanStack Query provider
│   │   ├── page.tsx                               → Landing
│   │   ├── (auth)/
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   ├── (app)/
│   │   │   ├── onboarding/page.tsx                → Consent, baseline survey, reward preferences
│   │   │   ├── home/page.tsx                      → Arm-based home
│   │   │   ├── guides/page.tsx                    → Category list
│   │   │   ├── guides/[category]/page.tsx
│   │   │   ├── log/page.tsx                       → Submit activity with proof
│   │   │   ├── submissions/page.tsx
│   │   │   ├── challenges/page.tsx                → Arm C
│   │   │   ├── challenges/leaderboard/page.tsx    → Arm C
│   │   │   ├── challenges/[id]/page.tsx           → Arm C
│   │   │   ├── auction/page.tsx                   → Arms B, C
│   │   │   ├── auction/[id]/page.tsx
│   │   │   ├── auction/new/page.tsx
│   │   │   ├── rewards/page.tsx                   → Arms B, C
│   │   │   ├── wallet/page.tsx                    → Arms B, C
│   │   │   └── survey/[phase]/page.tsx
│   │   ├── (admin)/admin/
│   │   │   ├── review/page.tsx                    → Proof review + audit queue
│   │   │   ├── appeals/page.tsx
│   │   │   ├── challenges/page.tsx                → Sponsors + challenges
│   │   │   └── study/page.tsx                     → Phase switch, arm counts, export
│   │   └── api/
│   │       ├── me/route.ts                        → Current user, arm, phase, capabilities
│   │       ├── onboarding/consent/route.ts        → Consent + arm assignment
│   │       ├── onboarding/complete/route.ts       → Baseline survey, reward preferences
│   │       ├── surveys/route.ts
│   │       ├── uploads/auth/route.ts              → ImageKit signed upload params
│   │       ├── proof-codes/route.ts               → Issue one-time proof code
│   │       ├── submissions/route.ts
│   │       ├── challenges/route.ts
│   │       ├── challenges/leaderboard/route.ts
│   │       ├── challenges/[id]/route.ts
│   │       ├── challenges/[id]/join/route.ts
│   │       ├── challenges/[id]/comments/route.ts
│   │       ├── me/display-name/route.ts
│   │       ├── wallet/route.ts
│   │       ├── rewards/route.ts
│   │       ├── rewards/[id]/redeem/route.ts
│   │       ├── auction/listings/route.ts
│   │       ├── auction/listings/[id]/route.ts
│   │       ├── auction/listings/[id]/bids/route.ts
│   │       ├── auction/listings/[id]/appeal/route.ts
│   │       ├── auction/listings/[id]/handover/route.ts
│   │       ├── notifications/route.ts
│   │       ├── events/route.ts                    → Client events: guide_viewed, session_started
│   │       └── admin/
│   │           ├── submissions/route.ts               → Review + audit queue (polled)
│   │           ├── submissions/[id]/review/route.ts
│   │           ├── summary/route.ts
│   │           ├── appeals/route.ts
│   │           ├── appeals/[id]/route.ts
│   │           ├── challenges/route.ts
│   │           ├── study/phase/route.ts
│   │           ├── study/survey/route.ts              → Open END or FOLLOW_UP survey
│   │           └── export/route.ts
│   ├── server/                                → Server-only. Every file imports "server-only"
│   │   ├── config.ts                          → Constants, CAPABILITIES, ARM_RULES
│   │   ├── auth/                              → Clerk helpers, requireUser, requireOnboarded, requireRole, requireCapability
│   │   ├── db/
│   │   │   ├── index.ts                       → createDb(), withDb() (neon-serverless Pool)
│   │   │   ├── schema/                        → One file per domain
│   │   │   ├── migrations/
│   │   │   └── seed.ts
│   │   ├── lib/
│   │   │   ├── http.ts                        → handle(), ok()
│   │   │   ├── errors.ts                      → AppError
│   │   │   ├── time.ts                        → Lagos day and week helpers
│   │   │   ├── arcjet.ts
│   │   │   ├── posthog.ts                     → posthog-node client
│   │   │   └── requestContext.ts              → AsyncLocalStorage for request events
│   │   ├── modules/                           → Business logic. Each has a single index.ts entry
│   │   │   ├── ledger/                        → earn, spend, hold, release, transfer
│   │   │   ├── submissions/                   → create, review, audit selection, proof codes
│   │   │   ├── challenges/                    → community + weekly, progress, leaderboard
│   │   │   ├── rewards/                       → demo catalogue + redeem
│   │   │   ├── auction/                       → listings, bids, close, handover
│   │   │   ├── study/                         → arm assignment, phase, surveys, research events, export
│   │   │   ├── education/                     → guides
│   │   │   ├── profile/                       → display name
│   │   │   ├── notifications/
│   │   │   ├── files/                         → ImageKit upload auth, file verification, signed URLs
│   │   │   └── ai-verification/               → Gemini recycled-art check
│   │   └── jobs/
│   │       ├── verifyListing.ts               → Calls ai-verification, then auction
│   │       └── closeAuction.ts                → Delayed close at ends_at
│   ├── shared/
│   │   ├── schemas/                           → zod schemas per domain, shared by routes and forms
│   │   └── types/
│   ├── hooks/                                 → TanStack Query hooks
│   └── components/
│       ├── ui/                                → shadcn/ui components only
│       ├── layout/
│       ├── onboarding/
│       ├── logging/
│       ├── challenges/
│       ├── auction/
│       ├── rewards/
│       ├── wallet/
│       └── admin/
└── tests/
```

All entries under the root-level application sources grouping are direct children of `/`; this repository does not use a `src/` directory. The `@/` alias maps to the repository root as configured in `tsconfig.json`.


---

## System Boundaries

| Folder               | Owns                                                                                          |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `app/`               | Pages and API route handlers only. Routes validate input, call one module function, return. Pages may call module read functions via `withDb()`. |
| `server/modules/`    | All business logic and DB writes. Nothing here touches React or `Request`.                    |
| `server/jobs/`       | Trigger.dev tasks. Call modules. Contain no business rules of their own.                      |
| `server/db/`         | Schema, `createDb()`, `withDb()`, migrations, seed.                                           |
| `server/lib/`        | Route wrapper, errors, time helpers, Arcjet, PostHog server client, request context.          |
| `server/auth/`       | Clerk helpers and access guards.                                                              |
| `server/config.ts`   | Constants, `CAPABILITIES`, `ARM_RULES`. No magic numbers elsewhere.                           |
| `shared/`            | zod schemas and types used by both server and client. No server imports.                      |
| `hooks/`             | TanStack Query hooks. The only place the client fetches.                                      |
| `components/`        | UI only. No data fetching logic. No direct DB calls.                                          |


---

## Data Flow

### Mutations (API Routes)

```
User interaction in component
        ↓
TanStack Query mutation → fetch API route
        ↓
handle() wrapper: auth, rate limit, onboarding gate, arm capability, zod parse, opens db
        ↓
Module function in server/modules/
        ↓
Drizzle transaction (Pool driver)
        ↓
Research event written in the same transaction
        ↓
Query cache invalidated
```

### Onboarding

```
Clerk sign-up
        ↓
First request upserts users row by clerk_id
        ↓
POST /api/onboarding/consent: consent saved
        ↓
server/modules/study assigns arm (balanced random, advisory lock) — once, immutable
        ↓
UI reads capabilities from the response
        ↓
POST /api/onboarding/complete: baseline survey saved
        ↓
Arm C only: reward preferences saved
        ↓
Redirect to /home
```

### Activity Submission

```
User opens guide, then /log
        ↓
POST /api/proof-codes → one-time code, expiry from config
        ↓
User writes code on paper, takes WIDE + CLOSE_UP photos
        ↓
Browser uploads photos direct to ImageKit (signed params from /api/uploads/auth)
        ↓
POST /api/submissions with photo file ids + code. Server verifies each file with ImageKit
        ↓
Transaction: consume code, insert submission (Pending for arm C; Unreviewed for A/B, Pending if audit-sampled)
        ↓
Arm B only: ledger.earn() in the same transaction
        ↓
Arm A/B: no review gate. Arm C: queued for admin
```

### Review and Credit (Arm C)

```
Admin opens /admin/review
        ↓
POST /api/admin/submissions/[id]/review
        ↓
Transaction: lock submission row, check still Pending
        ↓
Write review log (reviewer, time, decision, reason code)
        ↓
Approved: ledger.earn() clamps to daily cap, writes idempotent entry
        ↓
Challenge progress recomputed
```

### Weekly Personal Challenge (no job)

```
Current challenge = templates[ floor((now - study.start) / cadence) % templates.length ]
        ↓
Computed on read. Nothing scheduled
        ↓
Progress = logs linked to the template + week index, against target_count (default 3)
        ↓
Target reached: pay the template bonus once (arm B on the log, arm C on approval, arm A none)
```

### Reward Redemption (Arms B, C)

```
POST /api/rewards/[id]/redeem
        ↓
Transaction: ledger.spend() + insert redemption + demo code
        ↓
Nothing delivered
```

### Auction Listing

```
POST /api/auction/listings
        ↓
Transaction: check daily slots, ledger.spend(listing fee), insert listing (PENDING_AI)
        ↓
Trigger verify-listing task
        ↓
Gemini returns { isRecycledArt, confidence, reason }
        ↓
Pass → listing ACTIVE, close-auction scheduled with delay until ends_at
Fail → listing REJECTED, seller may appeal once
Gemini error → listing IN_REVIEW
        ↓
Client polls listing status
```

### Bidding

```
POST /api/auction/listings/[id]/bids
        ↓
Transaction: lock listing row
        ↓
Validate: ACTIVE, before ends_at, not seller, amount ≥ highest + min increment
        ↓
EcoPoints bid: ledger.hold() for bidder, ledger.release() for previous highest
        ↓
Update highest bid, insert bid
```

### Auction Close and Handover

```
close-auction task fires at ends_at
        ↓
Transaction: lock listing, status check (idempotent)
        ↓
Bids exist → AWAITING_HANDOVER. None → EXPIRED
        ↓
Losing holds already released at outbid time
        ↓
Buyer + seller confirm in person via POST .../handover
        ↓
Both confirmed → COMPLETED. EcoPoints bid transferred to seller
```

### Study Operations (Admin)

```
POST /api/admin/study/phase → study_settings.phase
        ↓
FOLLOW_UP: ledger.earn() credits 0. No new community challenges. Logging stays open
        ↓
GET /api/admin/export → streams CSV, user ids replaced by HMAC pseudonyms
```

---

## Database

Neon Postgres via Drizzle. Full columns, enums and constraints live in `context/data-model.md`.

| Table                | Purpose                                                    |
| -------------------- | ---------------------------------------------------------- |
| `users`              | Clerk id, role, arm, balance cache, reward preferences     |
| `study_settings`     | Single row: phase, study start                             |
| `consents`           | Accepted text version + timestamp                          |
| `survey_responses`   | Responses per user per phase                               |
| `guides`             | Education content per activity category                    |
| `activity_categories`| Categories, base points                                    |
| `proof_codes`        | One-time codes with expiry and used flag                   |
| `submissions`        | Status, arm-aware credit, audit flag, challenge link       |
| `submission_photos`  | WIDE / CLOSE_UP ImageKit file ids                          |
| `review_log`         | Append-only decisions                                      |
| `sponsors`           | Name, logo. No login                                       |
| `challenges`         | Community challenges                                       |
| `challenge_members`  | Join records                                               |
| `challenge_comments` | One thread per challenge                                   |
| `weekly_templates`   | 3 to 7 seeded templates                                    |
| `ledger_entries`     | Append-only. Types: EARN, SPEND, HOLD, RELEASE, TRANSFER   |
| `rewards`            | Demo catalogue                                             |
| `redemptions`        | Demo redemptions                                           |
| `listings`           | Auction listings, status, meetup spot, ends_at             |
| `bids`               | Append-only bids                                           |
| `meetup_spots`       | Admin-seeded public campus locations                       |
| `handovers`          | Buyer + seller confirmations                               |
| `appeals`            | One per rejected listing                                   |
| `badges`, `user_badges` | Milestone badges                                        |
| `notifications`      | In-app only                                                |
| `research_events`    | Append-only. Fixed 16 event names                          |

---

## Storage (ImageKit)

| Folder                 | Contents       | Access                          |
| ---------------------- | -------------- | ------------------------------- |
| /proofs/{user_id}/     | Proof photos   | Private. Owner + ADMIN via signed URL |
| /listings/{user_id}/   | Listing photos | Public                          |

---

## Authentication

- Provider: Clerk
- Methods: email + Google
- Protected routes: everything except `/`, `/sign-in`, `/sign-up`
- `/admin/*` and `/api/admin/*`: ADMIN only
- Role and arm live in the DB. Never in Clerk metadata
- `proxy.ts` (Next.js 16) runs `clerkMiddleware()`. Public routes are listed there, everything else calls `auth.protect()`. Arm and role checks run again in every route via `server/auth/access.ts`
- Details in `context/auth-access.md`

---

## Database Client Pattern

Pool driver only (WebSocket). Transactions need it. Never use neon-http. Node 22+ (global WebSocket, no `ws` package).

Pool lives for one request or one job run. Never module-level.

```typescript
// server/db/index.ts
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

export function createDb() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle({ client: pool, schema });
  return { db, close: () => pool.end() };
}

export type Db = ReturnType<typeof createDb>["db"];
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export async function withDb<T>(fn: (db: Db) => Promise<T>) {
  const { db, close } = createDb();
  try {
    return await fn(db);
  } finally {
    await close();
  }
}
```

- `handle()` calls `createDb()` and closes with `after(close)` from `next/server`
- Jobs and Server Components use `withDb()`
- Modules receive `db` or `tx` as first argument. They never create one

---

## Ledger Pattern

Single write path for EcoPoints. Caller opens the transaction. Ledger functions take `tx`.

```typescript
// server/modules/ledger/earn.ts
export async function earn(tx: Tx, userId: string, requested: number, key: string, meta: object) {
  // 1. Lock first, so concurrent retries serialise
  const [user] = await tx.select().from(users).where(eq(users.id, userId)).for("update");

  // 2. Idempotent: same key returns the original entry
  const existing = await tx.query.ledgerEntries.findFirst({ where: eq(ledgerEntries.idempotencyKey, key) });
  if (existing) return existing;

  const phase = await getPhase(tx);
  const credit = phase === "FOLLOW_UP" ? 0 : Math.min(requested, await remainingDailyCap(tx, userId));

  const [entry] = await tx.insert(ledgerEntries)
    .values({ userId, type: "EARN", deltaBalance: credit, deltaHeld: 0, idempotencyKey: key, meta: { requested, ...meta } })
    .returning();
  await tx.update(users).set({ balance: user.balance + credit }).where(eq(users.id, userId));
  return entry; // credit may be 0. Entry is still written
}

// caller
await db.transaction(async (tx) => {
  await updateSubmissionStatus(tx, id, "APPROVED");
  await earn(tx, userId, requested, `earn:submission:${id}`, { submissionId: id });
});
```

---

## Background Job Pattern

Tasks live in `server/jobs/`. Set `dirs: ["./server/jobs"]` in `trigger.config.ts`. Tasks call modules through `withDb()`.

```typescript
// server/jobs/closeAuction.ts
import { task } from "@trigger.dev/sdk";

export const closeAuction = task({
  id: "close-auction",
  run: async ({ listingId }: { listingId: string }) =>
    withDb((db) => closeListing(db, listingId)), // module call only
});

// scheduled when listing goes ACTIVE (inside verify-listing)
const idempotencyKey = await idempotencyKeys.create(`close-auction:${listingId}`);
await closeAuction.trigger({ listingId }, { delay: listing.endsAt, idempotencyKey });
```

```typescript
// server/jobs/verifyListing.ts — Gemini call lives here, never in a request
const result = await verifyRecycledArt(photoUrl); // server/modules/ai-verification, zod-validated output
await withDb((db) => applyVerificationResult(db, listingId, result)); // server/modules/auction
```

---

## Arm Capability Pattern

```typescript
// server/config.ts
export const CAPABILITIES = {
  A: ["guides", "log", "weekly"],
  B: ["guides", "log", "weekly", "wallet", "rewards", "auction"],
  C: ["guides", "log", "weekly", "wallet", "rewards", "auction", "challenges", "personalisation"],
} as const;

// server/auth/access.ts
export function requireCapability(user: User, cap: Capability) {
  if (!CAPABILITIES[user.arm].includes(cap)) throw new AppError("FORBIDDEN", 403);
}
```

---

## Analytics Pattern

- `research_events` in Postgres is the source of truth. Written inside the action's transaction
- PostHog is a mirror for dashboards. Sent after commit. A mirror failure never fails a request
- PostHog `distinctId` = the user's pseudonym (see auth-access.md). Never name, email, or raw user id
- ADMIN activity is never recorded or mirrored

```typescript
// server/lib/requestContext.ts — AsyncLocalStorage holds this request's events
// server/modules/study/events.ts
export async function recordEvent(tx: Tx, e: ResearchEvent) {
  await tx.insert(researchEvents).values(e);
  getStore().events.push(e);
}

// server/lib/http.ts — after the handler succeeds
after(() => mirrorEvents(store.events));
```

```typescript
// server/lib/posthog.ts — one module-scope client, reused
import { PostHog } from "posthog-node";

const client = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
});

export async function mirrorEvents(events: MirroredEvent[]) {
  try {
    for (const e of events) {
      await client.captureImmediate({
        distinctId: e.pseudonym,
        event: e.name,
        properties: { arm: e.arm, phase: e.phase, ...e.payload },
      });
    }
  } catch (err) {
    console.error("posthog mirror failed", err);
  }
}
```

```typescript
// instrumentation-client.ts — browser
import posthog from "posthog-js";

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: "2026-08-30",
  autocapture: false,
});
```

- Client calls `posthog.identify(pseudonym)` after `/api/me` loads, and `posthog.reset()` on sign-out
- Jobs run inside the same request context wrapper, then mirror at the end of the run

---

## Polling Pattern

- Listing status, auction detail, review queue, notifications: `refetchInterval` via TanStack Query
- Pass a function that returns `false` once the status is terminal
- TanStack pauses polling in background tabs by default. Keep it
- Intervals live in `server/config.ts`

---

## Invariants

Rules the AI agent must never violate:

- Route handlers contain no business logic. Components contain no DB logic.
- Every mutation is an API route wrapped in `handle()`. No Server Actions.
- `server/modules/` never imports from `components/`, `hooks/` or `app/`. `server/jobs/` call modules only.
- Only `server/modules/ledger` writes `ledger_entries` or `users.balance`.
- Every ledger write: caller-opened transaction, row lock on the user first, then idempotency check.
- Modules take `db` or `tx` as first argument. Only `handle()`, jobs and Server Components create a db, via `createDb()` or `withDb()`. Never module-level.
- Balance never below 0. Credits clamp to the daily cap. A clamped or zero credit still writes an entry.
- Arm, role and phase are checked server-side on every route. Never trust the client.
- Arm is set once at onboarding and never updated.
- Research events are written only through `server/modules/study/events.ts`, inside the same transaction as the action, using the fixed 16 event names. No ad-hoc events.
- Research events always carry arm, phase and timestamp.
- `research_events` in Postgres is the source of truth. PostHog is a mirror sent after commit. Mirror failure never fails a request. Distinct id is the pseudonym.
- Trigger.dev tasks use idempotency keys. Tasks call modules through `withDb()`.
- AI calls run only in `server/jobs/`. No request waits on AI. Gemini failure sends the listing to IN_REVIEW.
- Proof photos are private. Signed URLs only for the owner and ADMIN.
- App never processes, stores or escrows money. Auction payment is in person.
- Rewards are demos. Every screen showing a reward renders the "Demo reward: no real value" label.
- A reviewed submission is never reviewed twice. Reject requires a reason code.
- Proof codes are single use and expire.
- Auction close and handover are idempotent. Status is checked under lock.
- Export never contains names, emails or raw user ids.
- Constants live in `server/config.ts`. No magic numbers.
- Arcjet only on submissions, bids, listings, onboarding and auth routes.
- All timestamps stored in UTC.