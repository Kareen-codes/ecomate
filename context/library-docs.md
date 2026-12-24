# Library Docs

Project-specific usage patterns for every third party library in this project. This file only covers how we use each library in this specific project — rules, patterns, and constraints specific to EcoMate.

Read the relevant section before implementing any feature that touches these libraries.

---

## Before Using Any Library

Before implementing any feature that uses a third party library:

1. **Check AGENTS.md** at the project root — it lists every skill installed for this project and how to use them. Skills contain up-to-date API documentation and usage patterns.

2. **Check if an MCP server is configured** for that library. If an MCP server is available — use it before falling back to general knowledge.

3. **Read this file** for project-specific patterns that override general library knowledge.

The order of authority is:

```
MCP server (real-time docs) → Skills via AGENTS.md → This file (project rules) → General training knowledge
```

Never rely on general training knowledge alone for library APIs — they change frequently.

---

## Next.js

**Check first:** Check AGENTS.md for an installed Next.js skill.

- Next.js 16. App Router only
- `proxy.ts` replaces `middleware.ts`. Same contents
- `params` in pages and route handlers is a Promise. Always `await params`
- Mutations are API route handlers. No Server Actions
- `after()` from `next/server` runs work after the response is sent

```typescript
// app/api/example/[id]/route.ts
import { after } from "next/server";

export const POST = handle({ access: "user" }, async (ctx) => {
  const { id } = await ctx.params;
  // ...
});
```

**Rules:**

- Use `after()` for pool close and PostHog mirror. Never `await` them before responding
- Route handlers run on the Node runtime. Never set `runtime = "edge"`

---

## Clerk

**Check first:** Check AGENTS.md for an installed Clerk skill. If a Clerk MCP server is configured — use it.

### Setup

- Package: `@clerk/nextjs`. Never `@clerk/clerk-react`
- Env: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
- `ClerkProvider` goes inside `<body>`, not around `<html>`
- Signed-in / signed-out UI: `<Show when="signed-in">` and `<Show when="signed-out">`

```typescript
// proxy.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublic = createRouteMatcher(["/", "/sign-in(.*)", "/sign-up(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublic(req)) await auth.protect();
});
```

### Server

```typescript
// lib/access.ts
import { auth } from "@clerk/nextjs/server";

const { userId } = await auth(); // async. Always await
if (!userId) throw new AppError("UNAUTHENTICATED", 401);
```

**Rules:**

- `clerkMiddleware()` protects nothing by default. Public routes are listed in `proxy.ts`
- Route handlers still check `auth()` themselves. Never rely on proxy alone
- Role and arm come from the DB. Never read them from Clerk metadata
- Upsert the `users` row by `clerk_id` on first request

---

## Neon + Drizzle

**Check first:** Check AGENTS.md for an installed Drizzle skill. If a Neon MCP server is configured — use it.

### Client

- Driver: `drizzle-orm/neon-serverless` with `Pool` from `@neondatabase/serverless`
- Pool per request or job. Close it after. See `architecture.md`
- Node 22+ has a global WebSocket. No `ws` package
- Never use `neon-http`. It cannot run interactive transactions

```typescript
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });
```

### Transactions and Locks

```typescript
await db.transaction(async (tx) => {
  const [user] = await tx
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .for("update"); // row lock
  // ...
});
```

### Migrations

- Schema in `db/schema.ts`. Generate with `drizzle-kit generate`. Apply with `drizzle-kit migrate`
- Append-only triggers go in a hand-written SQL migration

**Rules:**

- Pass `schema` to `drizzle()` so `tx.query.*` works
- Lock the row first, then check idempotency, then write
- Never run UPDATE or DELETE on `ledger_entries`, `review_log`, `bids`, `research_events`
- Handle unique violations on idempotency keys by returning the existing row
- Never query without the ownership filter when the data belongs to a user

---

## Trigger.dev

**Check first:** Check AGENTS.md for an installed Trigger.dev skill. If a Trigger.dev MCP server is configured — use it.

### Task

```typescript
// jobs/verify-listing.ts
import { task } from "@trigger.dev/sdk";

export const verifyListing = task({
  id: "verify-listing",
  run: async (payload: { listingId: string }) => {
    // call module via withDb()
  },
});
```

### Trigger From a Route

```typescript
import { tasks } from "@trigger.dev/sdk";
import type { verifyListing } from "@/jobs/verify-listing"; // type-only import

await tasks.trigger<typeof verifyListing>("verify-listing", { listingId });
```

### Delay and Idempotency

```typescript
import { idempotencyKeys } from "@trigger.dev/sdk";

const key = await idempotencyKeys.create(`close-auction:${listingId}`);
await closeAuction.trigger({ listingId }, { delay: endsAt, idempotencyKey: key }); // Date, ISO string, or "1h"
```

### Cancel or Reschedule

```typescript
import { runs } from "@trigger.dev/sdk";

await runs.cancel(runId);
await runs.reschedule(runId, { delay: newEndsAt });
```

**Rules:**

- Env: `TRIGGER_SECRET_KEY`. Backend triggering uses a key with trigger-only access
- Tasks run on Trigger.dev, not on Vercel. Deploy them with the Trigger CLI
- Always use a type-only import of the task in routes, so task code is not bundled into the app
- Every delayed or retried trigger carries an idempotency key
- Tasks contain no business rules. They call a module function
- All AI calls run in tasks. Requests never wait on them

---

## Gemini

**Check first:** Check AGENTS.md for an installed Gemini skill. The SDK API changes often.

### Recycled-Art Check

```typescript
// lib/gemini.ts
import { GoogleGenAI } from "@google/genai";
import * as z from "zod";

const client = new GoogleGenAI({}); // reads GEMINI_API_KEY

const resultSchema = z.object({
  isRecycledArt: z.boolean(),
  confidence: z.number().min(0).max(1),
  materials: z.array(z.string()),
  reason: z.string(),
});

export async function verifyRecycledArt(photoUrl: string, mimeType: string) {
  const interaction = await client.interactions.create({
    model: process.env.GEMINI_MODEL!,
    input: [
      { type: "text", text: PROMPT },
      { type: "image", uri: photoUrl, mime_type: mimeType },
    ],
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: z.toJSONSchema(resultSchema),
    },
  });
  return resultSchema.parse(JSON.parse(interaction.output_text));
}
```

**Prompt:**

```
You judge listings for a campus recycled-art auction.
Decide if the photo shows an artwork or crafted object made mainly from recycled or waste materials.
Reject plain waste, unmodified products, stock photos, and screenshots.
Return JSON: isRecycledArt, confidence (0 to 1), materials (list), reason (one sentence).
```

**Rules:**

- Model name always from `GEMINI_MODEL`. Never hardcode
- Listing photos are public in ImageKit, so pass the `uri`. Use base64 `data` only if a photo is private
- Supported images: PNG, JPEG, WEBP, HEIC, HEIF. Inline requests max 20 MB
- Always validate output with zod. A parse or API error is not a rejection: set the listing IN_REVIEW
- Pass threshold is `AI_PASS` and `AI_REVIEW_MIN` in server/config.ts
- Verification runs only in `jobs/verify-listing.ts`
- If the installed SDK has no `interactions`, use `models.generateContent` with `responseMimeType` and `responseJsonSchema`

---

## ImageKit

**Check first:** Check AGENTS.md for an installed ImageKit skill.

### Upload Auth (Server)

```typescript
// app/api/uploads/auth/route.ts
import { getUploadAuthParams } from "@imagekit/next/server";
import { getProofFolderForUser } from "@/server/config";

const { token, expire, signature } = getUploadAuthParams({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
});
return ok({
  token,
  expire,
  signature,
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
  folder: getProofFolderForUser(user.id),
});
```

### Upload (Client)

```typescript
import { upload } from "@imagekit/next";

const result = await upload({
  ...auth, // token, expire, signature, publicKey
  file,
  fileName: file.name,
  folder: auth.folder,
  isPrivateFile: true, // proofs only
  useUniqueFileName: true,
  abortSignal: controller.signal,
  onProgress: (e) => setProgress((e.loaded / e.total) * 100),
});
// result.fileId is sent to the API, never the URL
```

### Signed URL (Server)

```typescript
import ImageKit from "@imagekit/nodejs";

const client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY! });
const url = client.helper.buildSrc({
  urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!,
  src: filePath,
  signed: true,
  expiresIn: SIGNED_URL_TTL_SECONDS,
});
```

**Rules:**

- Packages: `@imagekit/next` (client upload, auth params), `@imagekit/nodejs` (server)
- The client chooses folder and privacy, so it can lie. On every submission or listing, fetch file details by `fileId` server-side. Require the right folder, `isPrivateFile` for proofs, allowed mime, size within max. If it fails, delete the file and return `UPLOAD_INVALID`
- Proof photos: always `isPrivateFile: true`. A private file can only be read through a signed URL
- Listing photos: public
- Store `fileId` and path. Build signed URLs on demand. Never store signed URLs
- Create the `AbortController` per upload, in a ref. Never inside render
- Check the installed SDK types for the file-details method name before using it

---

## TanStack Query

**Check first:** Check AGENTS.md for an installed TanStack Query skill.

- Version 5. Object syntax only
- One `QueryClientProvider` in the root layout
- Query keys live in one file per module. Mutations invalidate by key

### Polling

```typescript
useQuery({
  queryKey: ["listing", id],
  queryFn: () => fetchListing(id),
  refetchInterval: (query) => {
    const status = query.state.data?.status;
    return status === "ACTIVE" || status === "PENDING_AI" ? POLL_LISTING_MS : false;
  },
});
```

**Rules:**

- Polling stops when the function returns `false`. Use terminal statuses
- Do not set `refetchIntervalInBackground`. Polling pauses in background tabs by default
- Intervals come from `config.ts`
- No WebSockets anywhere

---

## react-hook-form + zod

**Check first:** Check AGENTS.md for an installed react-hook-form skill.

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { submissionSchema, type SubmissionInput } from "@/schemas/submission";

const form = useForm<SubmissionInput>({ resolver: zodResolver(submissionSchema) });
```

**Rules:**

- Zod 4. Resolvers version must support it
- One schema per payload in `schemas/`. The route and the form import the same file
- Routes parse with `schema.parse(body)`. A failure becomes `VALIDATION_ERROR` (400)
- Never trust client validation. Server always re-validates

---

## Arcjet

**Check first:** Check AGENTS.md for an installed Arcjet skill. If an Arcjet MCP server is configured — use it.

```typescript
// lib/arcjet.ts
import arcjet, { fixedWindow } from "@arcjet/next";

export const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    fixedWindow({
      characteristics: ["userId"],
      mode: "LIVE",
      window: "60s",
      max: RATE_LIMIT_MAX,
    }),
  ],
});

// inside handle(), after auth
const decision = await aj.protect(req, { userId });
if (decision.isDenied()) throw new AppError("RATE_LIMITED", 429);
```

**Rules:**

- Package: `@arcjet/next`
- Always pass `userId` when `characteristics: ["userId"]` is set. Otherwise everyone shares one limit
- Sensitive routes only: onboarding, submissions, bids, listings, uploads auth, proof codes
- Free plan has a monthly request cap. Never add Arcjet to polling or read routes
- Use `mode: "DRY_RUN"` in development

---

## PostHog

**Check first:** Check AGENTS.md for an installed PostHog skill. If a PostHog MCP server is configured — use it.

### Client

```typescript
// instrumentation-client.ts
import posthog from "posthog-js";

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: "2026-08-30",
  autocapture: false,
});
```

### Server

```typescript
// lib/posthog-server.ts
import { PostHog } from "posthog-node";

const client = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
});

await client.captureImmediate({
  distinctId: pseudonym,
  event: "submission_created",
  properties: { arm, phase, submissionId },
});
```

**Rules:**

- Packages: `posthog-js` (client), `posthog-node` (server)
- Client init lives in `instrumentation-client.ts`. No provider
- Server: one module-scope client. Use `captureImmediate()` and await it. `capture()` can be lost when a serverless function freezes
- Never call `shutdown()` per request. It is for process exit
- Only the 16 events in project-overview.md. Event names must match exactly
- `distinctId` is the pseudonym. Never email, name, or raw user id
- `posthog.identify(pseudonym)` after `/api/me` loads. `posthog.reset()` on sign-out
- ADMIN is never identified or captured
- Postgres `research_events` is the source of truth. A PostHog failure is logged and ignored

---

## Vitest

**Check first:** Check AGENTS.md for an installed Vitest skill.

- Integration tests run against a Neon test branch. Connection string in `DATABASE_URL_TEST`
- Each test file creates its own db with `createDb()` and closes it after
- Reset data between tests by truncating tables in `beforeEach`
- Pure logic (slot math, weekly index, cap clamp) gets plain unit tests

**Required tests:**

- Partial daily cap credits the remainder
- Zero remaining cap writes an entry with 0 credit
- Duplicate approval is idempotent
- N parallel `earn()` calls with one key write one entry (`Promise.all`)
- Balance never goes below 0 under parallel spends
- Concurrent bids keep a single highest bid
- `closeListing` twice changes nothing
- Arm capability map blocks a disallowed route

---

## shadcn/ui

**Check first:** Check AGENTS.md for an installed shadcn skill.

- Add components with the shadcn CLI into `components/ui/`
- Never edit generated files in `components/ui/`. Wrap them in feature components
- Colors and spacing come from CSS variables. No hardcoded hex values or raw Tailwind color classes in feature components