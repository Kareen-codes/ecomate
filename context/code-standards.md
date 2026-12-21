# Code Standards

Implementation rules and conventions for the entire project. The AI agent must follow these in every session without exception. These rules prevent pattern drift across sessions.

---

## Engineering Mindset

The AI agent on this project operates as a senior engineer. This means:

- **Think before implementing** — understand what is being built and why before writing a single line
- **Read context files first** — never assume, always verify against project-overview.md, architecture.md, data-model.md, auth-access.md, api-and-modules.md, and library-docs.md
- **Scope is sacred** — only build what the current feature requires. Never go beyond scope even if it seems helpful
- **Every feature must be testable** — if it cannot be verified immediately after implementation, it is incomplete
- **Clean over clever** — simple readable code that a junior developer can understand is always preferred over clever abstractions
- **One thing at a time** — complete one feature fully before touching the next
- **Failures are expected** — handle errors at module and job boundaries, log them, never let one failure crash everything

---

## TypeScript

- Strict mode enabled in tsconfig.json — no exceptions
- Never use `any` — use `unknown` and narrow the type
- Never use type assertions (`as SomeType`) unless absolutely necessary and commented why
- All function parameters and return types must be explicitly typed
- Use `type` for object shapes and unions — use `interface` only for extendable component props
- All async functions must have proper error handling — never let promises float unhandled
- Use `const` by default — only use `let` when reassignment is necessary

---

## Next.js 16 Conventions

- App Router only — no Pages Router
- React 19 — use React 19 APIs throughout
- All components are Server Components by default
- Only add `"use client"` when the component requires:
  - useState or useReducer
  - useEffect
  - Browser APIs
  - Event listeners
  - Third party client-only libraries (TanStack Query provider, Clerk client components)
- Never add `"use client"` to layout files unless absolutely required
- Data fetching happens in Server Components by default — Client Components fetch only through TanStack Query hooks in `hooks/` (polling and mutations)
- Route handlers live in `app/api/` — never put business logic directly in route handlers
- Server Actions are not used — all mutations go through Route Handlers in `app/api/`
- `proxy.ts` replaces `middleware.ts`
- Caching is uncached by default — all dynamic code runs at request time
- Always read Next.js documentation before implementing any Next.js specific feature — APIs may differ from training data

---

## File and Folder Naming

- Folders: kebab-case — `ai-verification`, `weekly-challenges`
- Component files: PascalCase — `ChallengeCard.tsx`, `BidPanel.tsx`
- All other files: camelCase — `placeBid.ts`, `time.ts`, `useListing.ts`, `closeAuction.ts`
- Hooks: `use` prefix — `useListing.ts`
- API route files: always `route.ts`
- Drizzle schema files: one per domain in `server/db/schema/` — `ledger.ts`, `listings.ts`
- Zod schemas: `shared/schemas/<domain>.ts`, exported as `<action>Schema` — `createListingSchema`
- Tests: next to the code — `placeBid.test.ts`
- One component per file — never export multiple components from one file
- Index files only in `components/ui/` and as the single public entry of each `server/modules/<name>/index.ts` — no other barrel exports
- Database: tables and columns snake_case. Drizzle properties camelCase. Enum values UPPER_SNAKE.

---

## Component Structure

Every component follows this exact order:

```typescript
"use client"; // only if needed

// 1. External imports
import { Button } from "@/components/ui/button";

// 2. Internal imports
import { useJoinChallenge } from "@/hooks/useJoinChallenge";

// 3. Type definitions
type Props = {
  challengeId: string;
  rewardPoints: number;
};

// 4. Component
export function JoinButton({ challengeId, rewardPoints }: Props) {
  // state
  // derived values
  // handlers
  // return JSX
}
```

- Named exports only — never default export a component
- Props type directly above the component — separate file only if shared
- No inline styles — Tailwind classes only
- Colors come from theme CSS variables in `app/globals.css` — never hardcode hex values in components
- Use shadcn/ui components before building custom ones
- No DB calls, business logic, or arm branching in components
- Never write `if (arm === ...)` in a component. Read `capabilities` from `GET /api/me`. Navigation and page access come from it
- Every reward shown carries the "Demo reward: no real value" label
- Every form uses React Hook Form + the shared Zod schema from `shared/schemas`
- Mobile-first layouts. Every image has alt text. Every input has a label.

---

## API Route Handlers

```typescript
// app/api/challenges/[id]/join/route.ts

import { handle, ok } from "@/server/lib/http";
import { joinChallenge } from "@/server/modules/challenges";
import { idParamSchema } from "@/shared/schemas/common";

export const POST = handle(
  { access: "user", capability: "challenges", params: idParamSchema },
  async ({ db, user, params }) => ok(await joinChallenge(db, user.id, params.id)),
);
```

- Every handler is wrapped in `handle()` from `server/lib/http.ts`
- `handle()` awaits `params`, parses params, query, and body with Zod, and opens and closes the per-request `db`
- `handle()` maps `AppError` → `{ error: { code, message } }` with its status, `ZodError` → 400 `VALIDATION_ERROR`, anything else → log `[METHOD pathname]` + 500 `INTERNAL_ERROR` with a generic message
- Success: `ok(data)` → `{ data }`. Never return raw data.
- Guard order is fixed inside `handle()` and defined in `auth-access.md`
- Handlers contain no business logic and call exactly one module function
- Validate params, query, and body with Zod from `shared/schemas`

---

## Server Modules

- Every module is `server/modules/<name>/` and exposes only `index.ts`
- Every file in `server/` starts with `import "server-only"`
- Modules throw `AppError`. They never return `{ success }` wrappers.
- Modules never import from `app/`, `components/`, `hooks/`, or another module's internal files
- Modules never use React hooks or browser APIs
- `server/` code is imported only by `app/` (route handlers, Server Components) and other `server/` code. Never from `components/`, `hooks/`, or `shared/`.
- Every module function takes `db` or `tx` as its first argument. Modules never create a db
- Only `server/modules/ledger` writes `ledger_entries` or `users.balance` / `users.held`
- Every ledger function takes the caller's `tx`
- Multi-step writes run in one `db.transaction`. Pass `tx` down. Never open a second transaction inside one.
- Lock `users` rows with `.for("update")` inside the ledger module only. When locking two users, lock in ascending `id`. Lock first, then check the idempotency key
- Every ledger entry has an idempotency key in the formats from `data-model.md`
- Points are integers. Never use floats for EcoPoints.
- All day/week logic goes through `server/lib/time.ts` (Lagos). Never call `new Date()` for day or week boundaries elsewhere.
- No magic numbers. Read fees, caps, thresholds, limits from `server/config.ts`.
- Arm-specific behaviour is read from `ARM_RULES` and `CAPABILITIES` in config. Never write `if (arm === ...)`
- Status changes go through the allowed transitions in `data-model.md`. Anything else throws `INVALID_TRANSITION`.
- Research events are written only through `server/modules/study`, inside the action's transaction, never from components.
- AI calls run only in `server/jobs/`. A request never waits on AI.

---

## Database Usage

```typescript
import { withDb } from "@/server/db";

await withDb((db) =>
  db.transaction(async (tx) => {
    // ledger + row changes together
  }),
);
```

- Drizzle runs only in `server/`. Never import the db in components, hooks, or `shared/`.
- Use a driver that supports interactive transactions with row locks: `drizzle-orm/neon-serverless` with `@neondatabase/serverless` Pool. Never use the `neon-http` driver. Verify against Drizzle and Neon docs.
- The pool lives for one request or one job run. `handle()`, jobs, and Server Components create it with `createDb()` or `withDb()`. Never module-level.
- Schema changes: edit `server/db/schema/`, generate a migration with drizzle-kit. Never edit an applied migration.
- Select only needed columns. Paginate every list (cursor).
- Exports go through `exportCsv` in `server/modules/study` only. Never select `email` or `clerk_id` for research output.
- Clerk server helpers are used only inside `server/auth/`.
- Scope every user-owned query by the owner id from the session. Never trust an id from the request body for ownership.

---

## Error Handling

```typescript
// server/modules/auction/placeBid.ts
if (amount < minBid) throw new AppError("BID_TOO_LOW", 409);
```

| Code | Status |
|---|---|
| `UNAUTHENTICATED` | 401 |
| `ONBOARDING_REQUIRED`, `FORBIDDEN` | 403 |
| `NOT_FOUND` | 404 |
| `VALIDATION_ERROR`, `UPLOAD_INVALID` | 400 |
| `CONFLICT`, `DISPLAY_NAME_REQUIRED`, `PROOF_CODE_INVALID`, `INSUFFICIENT_POINTS`, `SLOT_LIMIT`, `BID_TOO_LOW`, `LISTING_CLOSED`, `INVALID_TRANSITION` | 409 |
| `RATE_LIMITED` | 429 |
| `INTERNAL_ERROR` | 500 |

- Never use empty catch blocks — log or handle
- Console errors include a context prefix: `[module/function]`
- Error messages shown to users are human readable. The UI maps `code` → message. Never show raw errors.
- 500 responses never expose internals
- Background jobs: log `[jobs/<name>]` with the id, then rethrow so Trigger.dev retries. Jobs must be safe to retry (idempotency keys, status checks).
- AI failure never blocks a user flow: after retries, the listing goes to `IN_REVIEW`.
- A PostHog failure is logged and ignored. It never fails a request.

---

## Client Data Fetching

- All client fetching lives in `hooks/` using TanStack Query. Components never call `fetch` directly.
- Live data (listing, bids, status, review queue, notifications) polls via `refetchInterval`. Return `false` once a status is terminal. No WebSockets.
- Mutations use `useMutation`, then invalidate the affected queries.
- Query keys: `[domain, ...params]` — `["listing", id]`.
- Handle loading, empty, and error states in every data component.

---

## Research Events

Event names are fixed. Never invent a new name without adding it here first. Events are stored in `research_events` (`payload` jsonb), with the actor linked only through the table's internal `user_id` relation. Payloads never contain email, name, or user id. Every event records arm and phase at write time. Exports and PostHog use the HMAC pseudonym, never the raw user id.

| Event | When | Written by |
|---|---|---|
| `session_started` | App opened | client via `POST /api/events` |
| `guide_viewed` | Guide opened (props: category) | client via `POST /api/events` |
| `consent_accepted` | Consent saved | server |
| `arm_assigned` | Arm assigned at onboarding | server |
| `survey_submitted` | Baseline, end, or follow-up survey saved (props: phase) | server |
| `submission_created` | Proof submitted | server |
| `submission_reviewed` | Admin approves or rejects an arm C submission (props: decision, reasonCode) | server |
| `submission_audited` | Admin audits an arm A or B submission (props: decision) | server |
| `ecopoints_credited` | EARN entry written (props: requested, credited, clamped) | server |
| `challenge_joined` | User joins a community challenge | server |
| `challenge_completed` | A linked submission reaches its credit point: on create (arm A, B), on approval (arm C) (props: kind) | server |
| `reward_redeemed` | Demo reward redeemed | server |
| `listing_created` | Listing submitted | server |
| `listing_verified` | AI or admin decides (props: result) | server |
| `bid_placed` | Bid accepted | server |
| `handover_confirmed` | Buyer or seller confirms (props: role) | server |

These 16 events are the only events. ADMIN activity is never recorded.

---

## Environment Variables

Defined in `.env.local` for development and in Vercel for deployment. Never hardcode any key, URL, or secret. Keep `.env.example` (names only) in sync.

| Variable | Used In |
|---|---|
| `DATABASE_URL` | `server/db` |
| `DATABASE_URL_TEST` | Vitest integration tests (Neon test branch) |
| `CLERK_SECRET_KEY` | `server/auth` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk client |
| `ADMIN_EMAILS` | `server/auth` |
| `PSEUDONYM_SECRET` | `server/modules/study` |
| `IMAGEKIT_PRIVATE_KEY` | `server/modules/files` |
| `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY`, `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Upload client, signed URLs |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | `server/modules/ai-verification` |
| `TRIGGER_SECRET_KEY` | `server/jobs`, Trigger client |
| `ARCJET_KEY` | `server/lib` |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`, `NEXT_PUBLIC_POSTHOG_HOST` | PostHog client and `server/lib` |

`NEXT_PUBLIC_` means exposed to the browser. Only publishable or public keys get it. Never add it to a secret. Confirm exact variable names against each provider's docs.

---

## Config Constants

All fees, caps, thresholds, and limits live in one file. Never hardcode these values anywhere else.

```typescript
// server/config.ts
export const config = {
  SLOT_BASE: 1,
  SLOT_PER_APPROVED: 3,
  SLOT_MAX: 3,
  SLOT_WINDOW_DAYS: 7,
  AI_PASS: 0.8,
  AI_REVIEW_MIN: 0.4,
  UPLOAD_MAX_BYTES: 5_000_000,
  BID_LIMIT_PER_MIN: 10,
  PERSONAL_CHALLENGE_CADENCE_DAYS: 7,
  TIMEZONE: "Africa/Lagos",
  AUCTION_DURATION_HOURS: [24, 48, 72],
  AUCTION_DEFAULT_DURATION_HOURS: 48,
  LISTING_FEE: 20,
  DAILY_EARN_CAP: 100,
  MIN_BID_INCREMENT: 5,
  AUDIT_SAMPLE_RATE: 0.2,
  ALLOWED_MIME: ["image/jpeg", "image/png", "image/webp"],
  GUIDE_STEP_MAX: 4,
  MEETUP_NOTE_MAX_CHARS: 200,
  COMMENT_MAX_CHARS: 500,
  PAY_WINDOW_HOURS: 72,
  PROOF_CODE_LENGTH: 6,
  PROOF_CODE_TTL_MINUTES: 30,
  PROOF_CODE_ALPHABET: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
  SIGNED_URL_TTL_SECONDS: 300,
  POLL_INTERVALS_MS: {
    reviewQueue: 15_000,
    notifications: 30_000,
    activeListing: 10_000,
  },
} as const;

export const ARM_RULES = {
  A: { credit: "NONE", review: "AUDIT_SAMPLE" },
  B: { credit: "ON_SUBMIT", review: "AUDIT_SAMPLE" },
  C: { credit: "ON_APPROVAL", review: "ALWAYS" },
} as const;
```

Also in this file: `CAPABILITIES`, `ARM_ASSIGNMENT_LOCK_ID`, and `ARM_RULES`. `CONSENT_VERSION` is imported from `shared/content/consent.ts`. The auction durations and default, audit rate, file MIME types, guide-step limit, meetup-note/comment limits, payment window, proof-code alphabet and limits, signed-URL TTL, and polling intervals above are the agreed project defaults. Import `config` wherever a value is needed.

AI routing: `isRecycledArt` and confidence ≥ `AI_PASS` → ACTIVE. Confidence from `AI_REVIEW_MIN` up to `AI_PASS`, or an AI error after retries → `IN_REVIEW`. Anything lower → REJECTED.

---

## Testing (Vitest)

- Every module function with points, status, or access logic has a test
- Integration tests run against a dedicated Neon test branch (`DATABASE_URL_TEST`). Never against the main branch.
- Required tests: ledger concurrency, idempotent approval, earn cap (partial and zero), FOLLOW_UP credits 0, slot formula, AI routing, access control (403, including arm capability), weekly rotation, arm assignment balance, auction close runs once, handover transfers once, no deadlock on opposite transfers
- A feature is not done until its tests pass

---

## Import Aliases

Use the `@/` alias (maps to the repository root, as configured in `tsconfig.json`). Never use relative imports that go up more than one level.

```typescript
// Correct
import { Button } from "@/components/ui/button";
import { config } from "@/server/config";

// Never
import { Button } from "../../../components/ui/button";
```

---

## Comments

- No comments explaining what the code does — code must be self-explanatory
- Comments only for why — a non-obvious decision
- Allowed: lock-order reasoning, idempotency key formats, why a driver or API is used
- Never leave TODO comments in committed code

---

## Dependencies

Never install a new package without a clear reason. Before installing anything check:

1. Does shadcn/ui already have this component?
2. Does Next.js already provide this functionality?
3. Is there a simpler native solution?

Approved dependencies:

- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `shadcn/ui` components, `lucide-react`, `@tanstack/react-table` (shadcn data table)
- shadcn Base UI primitives and styling support: `@base-ui/react`, `class-variance-authority`, `cn`, `next-themes`, `sonner`
- `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`
- `@clerk/nextjs`
- `drizzle-orm`, `drizzle-kit` (dev), `@neondatabase/serverless`
- `server-only`
- `@trigger.dev/sdk`
- `@arcjet/next`
- `@google/genai`
- `@imagekit/nodejs`, `@imagekit/next`
- `posthog-js`, `posthog-node`
- `date-fns`, `date-fns-tz`
- `vitest`

Do not install any other packages without updating this list first.