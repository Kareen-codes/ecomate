# Architecture

## Stack

| Layer              | Tool                      | Purpose                                                  |
| ------------------ | ------------------------- | -------------------------------------------------------- |
| Framework          | Next.js (App Router)      | Full stack framework                                     |
| Language           | TypeScript strict         | Throughout                                               |
| Database           | Neon Postgres             | Serverless Postgres                                      |
| ORM                | Drizzle ORM               | Schema, queries, migrations                              |
| Auth               | Clerk                     | Sign-up, sessions, route protection                      |
| Background jobs    | Trigger.dev               | AI verification, delayed auction close                   |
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
├── config.ts                                  → All tunable constants + arm capability map
├── proxy.ts                                   → Clerk clerkMiddleware (Next.js 16)
├── instrumentation-client.ts                  → PostHog browser init
├── trigger.config.ts                          → Trigger.dev config, dirs: ["./jobs"]
├── context/
│   ├── project-overview.md
│   ├── architecture.md
│   ├── data-model.md
│   ├── auth-access.md
│   ├── api-and-modules.md
│   ├── code-standards.md
│   ├── build-plan.md
│   └── progress-tracker.md
├── app/
│   ├── layout.tsx                             → Root layout, Clerk + Query providers
│   ├── page.tsx                               → Landing
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── (app)/
│   │   ├── onboarding/page.tsx                → Consent, baseline survey, reward preferences
│   │   ├── home/page.tsx                      → Arm-based home
│   │   ├── guides/[category]/page.tsx
│   │   ├── log/page.tsx                       → Submit activity with proof
│   │   ├── submissions/page.tsx
│   │   ├── challenges/page.tsx                → Arm C
│   │   ├── challenges/[id]/page.tsx           → Arm C
│   │   ├── auction/page.tsx                   → Arms B, C
│   │   ├── auction/[id]/page.tsx
│   │   ├── auction/new/page.tsx
│   │   ├── rewards/page.tsx                   → Arms B, C
│   │   ├── wallet/page.tsx                    → Arms B, C
│   │   └── survey/[phase]/page.tsx
│   ├── (admin)/admin/
│   │   ├── review/page.tsx                    → Proof review + audit queue
│   │   ├── appeals/page.tsx
│   │   ├── challenges/page.tsx                → Sponsors + challenges
│   │   └── study/page.tsx                     → Phase switch, arm counts, export
│   └── api/
│       ├── me/route.ts                        → Current user, arm, phase, capabilities
│       ├── onboarding/route.ts                → Consent, arm assignment, baseline survey
│       ├── surveys/route.ts
│       ├── uploads/auth/route.ts              → ImageKit signed upload params
│       ├── proof-codes/route.ts               → Issue one-time proof code
│       ├── submissions/route.ts
│       ├── challenges/route.ts
│       ├── challenges/[id]/join/route.ts
│       ├── challenges/[id]/comments/route.ts
│       ├── wallet/route.ts
│       ├── rewards/route.ts
│       ├── rewards/[id]/redeem/route.ts
│       ├── auction/listings/route.ts
│       ├── auction/listings/[id]/route.ts
│       ├── auction/listings/[id]/bids/route.ts
│       ├── auction/listings/[id]/appeal/route.ts
│       ├── auction/listings/[id]/handover/route.ts
│       ├── notifications/route.ts
│       ├── events/route.ts                    → Client events: guide_viewed, session_started
│       └── admin/
│           ├── submissions/route.ts               → Review + audit queue (polled)
│           ├── submissions/[id]/review/route.ts
│           ├── appeals/[id]/route.ts
│           ├── challenges/route.ts
│           ├── study/phase/route.ts
│           ├── study/survey/route.ts              → Open END or FOLLOW_UP survey
│           └── export/route.ts
├── modules/
│   ├── ledger/                                → earn, spend, hold, release, transfer
│   ├── submissions/                           → create, review, audit selection, proof codes
│   ├── challenges/                            → community + weekly, progress
│   ├── rewards/                               → demo catalogue + redeem
│   ├── auction/                               → listings, bids, close, handover
│   ├── study/                                 → arm assignment, phase, surveys, research events, export
│   ├── education/                             → guides
│   └── notifications/
├── jobs/
│   ├── verify-listing.ts                      → Gemini recycled-art check
│   └── close-auction.ts                       → Delayed close at ends_at
├── db/
│   ├── schema.ts
│   ├── index.ts                               → Drizzle client (neon-serverless Pool)
│   ├── migrations/
│   └── seed.ts
├── schemas/                                   → zod schemas shared by routes and forms
├── components/
│   ├── ui/                                    → shadcn/ui components only
│   ├── layout/
│   ├── onboarding/
│   ├── logging/
│   ├── challenges/
│   ├── auction/
│   ├── rewards/
│   ├── wallet/
│   └── admin/
├── lib/
│   ├── handle.ts                              → Route wrapper, AppError mapping
│   ├── errors.ts                              → AppError
│   ├── access.ts                              → requireUser, requireRole, requireCapability
│   ├── imagekit.ts
│   ├── gemini.ts
│   ├── arcjet.ts
│   ├── posthog-server.ts
│   ├── request-context.ts                     → AsyncLocalStorage for request events
│   └── utils.ts
├── types/
│   └── index.ts
└── tests/
```

---

## System Boundaries

| Folder        | Owns                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------- |
| `app/`        | Pages and API route handlers only. Routes validate input, call one module function, return. Pages may call module read functions via `withDb()`. |
| `modules/`    | All business logic and DB writes. Nothing here touches React or `Request`.                    |
| `jobs/`       | Trigger.dev tasks. Call modules. Contain no business rules of their own.                      |
| `db/`         | Schema, `createDb()`, `withDb()`, migrations, seed. `handle()`, jobs and Server Components create the client. |
| `schemas/`    | zod schemas. One schema per payload, shared by route and form.                                |
| `components/` | UI only. No data fetching logic. No direct DB calls.                                          |
| `lib/`        | Third party client setup, route wrapper, access guards, shared utilities.                     |
| `config.ts`   | Constants and the arm capability map. No magic numbers elsewhere.                             |
| `types/`      | TypeScript types shared across the project.                                                   |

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
Module function in modules/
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
POST /api/onboarding: consent accepted
        ↓
modules/study assigns arm (balanced random) — once, immutable
        ↓
Baseline survey saved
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
Completion = normal submission linked to the template + week index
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
Gemini error → listing PENDING_ADMIN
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
- `proxy.ts` (Next.js 16) runs `clerkMiddleware()`. Public routes are listed there, everything else calls `auth.protect()`. Arm and role checks run again in every route via `lib/access.ts`
- Details in `context/auth-access.md`

---

## Database Client Pattern

Pool driver only (WebSocket). Transactions need it. Never use neon-http. Node 22+ (global WebSocket, no `ws` package).

Pool lives for one request or one job run. Never module-level.

```typescript
// db/index.ts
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
// modules/ledger/earn.ts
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

Tasks live in `jobs/`. Set `dirs: ["./jobs"]` in `trigger.config.ts`. Tasks call modules through `withDb()`.

```typescript
// jobs/close-auction.ts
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
// jobs/verify-listing.ts — Gemini call lives here, never in a request
const result = await verifyRecycledArt(photoUrl); // lib/gemini.ts, zod-validated output
await withDb((db) => applyVerificationResult(db, listingId, result)); // modules/auction
```

---

## Arm Capability Pattern

```typescript
// config.ts
export const CAPABILITIES = {
  A: ["guides", "log", "weekly"],
  B: ["guides", "log", "weekly", "wallet", "rewards", "auction"],
  C: ["guides", "log", "weekly", "wallet", "rewards", "auction", "challenges", "personalisation"],
} as const;

// lib/access.ts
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
// lib/request-context.ts — AsyncLocalStorage holds this request's events
// modules/study/events.ts
export async function recordEvent(tx: Tx, e: ResearchEvent) {
  await tx.insert(researchEvents).values(e);
  getStore().events.push(e);
}

// lib/handle.ts — after the handler succeeds
after(() => mirrorEvents(store.events));
```

```typescript
// lib/posthog-server.ts — one module-scope client, reused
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
- Intervals live in `config.ts`

---

## Invariants

Rules the AI agent must never violate:

- Route handlers contain no business logic. Components contain no DB logic.
- Every mutation is an API route wrapped in `handle()`. No Server Actions.
- `modules/` never imports from `components/` or `app/`. `jobs/` call modules only.
- Only `modules/ledger` writes `ledger_entries` or `users.balance`.
- Every ledger write: caller-opened transaction, row lock on the user first, then idempotency check.
- Modules take `db` or `tx` as first argument. Only `handle()`, jobs and Server Components create a db, via `createDb()` or `withDb()`. Never module-level.
- Balance never below 0. Credits clamp to the daily cap. A clamped or zero credit still writes an entry.
- Arm, role and phase are checked server-side on every route. Never trust the client.
- Arm is set once at onboarding and never updated.
- Research events are written only through `modules/study/events.ts`, inside the same transaction as the action, using the fixed 16 event names. No ad-hoc events.
- Research events always carry arm, phase and timestamp.
- `research_events` in Postgres is the source of truth. PostHog is a mirror sent after commit. Mirror failure never fails a request. Distinct id is the pseudonym.
- Trigger.dev tasks use idempotency keys. Tasks call modules through `withDb()`.
- AI calls run only in `jobs/`. No request waits on AI. Gemini failure sends the listing to PENDING_ADMIN.
- Proof photos are private. Signed URLs only for the owner and ADMIN.
- App never processes, stores or escrows money. Auction payment is in person.
- Rewards are demos. Every screen showing a reward renders the "Demo reward: no real value" label.
- A reviewed submission is never reviewed twice. Reject requires a reason code.
- Proof codes are single use and expire.
- Auction close and handover are idempotent. Status is checked under lock.
- Export never contains names, emails or raw user ids.
- Constants live in `config.ts`. No magic numbers.
- Arcjet only on submissions, bids, listings, onboarding and auth routes.
- All timestamps stored in UTC.