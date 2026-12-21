# Auth and Access

## Roles

| Role  | Who                    | Study participant |
| ----- | ---------------------- | ----------------- |
| USER  | Campus student         | Yes. Has an arm   |
| ADMIN | Researcher / moderator | No. `arm` is null |

- ADMIN is set only via `ADMIN_EMAILS` env on first sign-in. No UI to grant it
- ADMIN activity never writes research events
- SPONSOR is a database entity. No login

---

## Session

- Clerk handles sign-up, sign-in, sessions
- `getCurrentUser()` upserts `users` by `clerk_id` on first authenticated request
- Role and arm are read from the DB every request. Never from Clerk metadata or the client
- Clerk keys: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`

---

## Onboarding Gate

- USER with `onboarded_at` null can only reach `/onboarding`, `/api/onboarding/*`, `/api/me`
- Anything else: page redirects to `/onboarding`, API returns `ONBOARDING_REQUIRED` (403)
- Consent assigns the arm. `onboarded_at` is set only after consent + baseline survey are saved

---

## Route Access

| Routes                                          | Access                         |
| ----------------------------------------------- | ------------------------------ |
| `/`, `/sign-in`, `/sign-up`                     | Public                         |
| `/onboarding`                                   | Signed in USER                 |
| `/home`, `/guides`, `/log`, `/submissions`, `/survey` | Onboarded USER, all arms |
| `/challenges*`                                  | Onboarded USER, arm C          |
| `/auction*`, `/rewards`, `/wallet`              | Onboarded USER, arms B, C      |
| `/admin/*`, `/api/admin/*`                      | ADMIN                          |

- API routes mirror the page they serve
- Capability names come from `CAPABILITIES` in server/config.ts

---

## Guard Order

Inside `handle()`, in this order. Stop at first failure.

1. Authenticated → `UNAUTHENTICATED` (401)
2. Arcjet rate limit by user id (sensitive routes only) → `RATE_LIMITED` (429)
3. Onboarded → `ONBOARDING_REQUIRED` (403)
4. Role → `FORBIDDEN` (403)
5. Arm capability → `FORBIDDEN` (403)
6. zod parse → `VALIDATION_ERROR` (400)
7. Module call. Module checks ownership → `NOT_FOUND` (404). Never reveal other users' records

---

## Ownership Rules

| Resource            | USER                                   | ADMIN        |
| ------------------- | -------------------------------------- | ------------ |
| Submission + photos | Own only                               | All          |
| Ledger, balance     | Own only                               | Read all     |
| Survey responses    | Own only                               | Read all     |
| Notifications       | Own only                               | None         |
| Listings            | All ACTIVE. Own in any status          | All          |
| Bids                | Place on others' listings. See own     | All          |
| Handover            | Buyer or seller of that listing only   | Read all     |
| Challenge comments  | Members read and post. Edit own none   | Delete any   |

- No user ever sees another user's balance, submissions, or photos
- Public display: `display_name` + count of approved challenges. The leaderboard is arm C only and never shows balances
- `display_name` is chosen by the user (custom username or first name + last initial). Never the email. Never in research exports or PostHog

---

## Rules by Action

- Reviews and audits act only on PENDING submissions
- Seller cannot bid on own listing
- Only the seller can appeal, once per listing
- Only ADMIN creates challenges, sponsors, meetup spots, phase changes
- Review and audit rows are written once. No edits
- FOLLOW_UP phase: `ledger.earn()` credits 0. No new community challenges. Everything else unchanged

---

## Uploads

- `/api/uploads/auth` returns ImageKit signed params for signed-in, onboarded USERs only
- Allowed: jpeg, png, webp. Max `UPLOAD_MAX_BYTES` in server/config.ts
- Client sets folder and privacy during upload, so the server verifies every file before use: fetch file details by id, require folder `/proofs/{user_id}/` and `isPrivateFile: true` (proofs) or `/listings/{user_id}/` (listing photos), allowed mime, size within max
- Verification fails → delete the file, return `UPLOAD_INVALID` (400)
- Proof photo URLs: private, signed, expire after `SIGNED_URL_TTL_SECONDS`. Issued only to owner and ADMIN

---

## Rate Limits (Arcjet)

- Routes: onboarding, submissions, bids, listings, uploads auth, proof codes
- Keyed by Clerk user id (`characteristics: ["userId"]`). Sign-in limits are Clerk's job
- Limits live in server/config.ts
- Over limit → `RATE_LIMITED` (429)

---

## Pseudonymisation

- Export user id = first 12 hex of `HMAC_SHA256(user_id, PSEUDONYM_SECRET)`
- Same secret for the whole study. Never change it
- The same pseudonym is the PostHog distinct id
- Export excludes name, email, clerk_id, photo URLs

---

## Environment Variables

```
DATABASE_URL
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
ADMIN_EMAILS
PSEUDONYM_SECRET
ARCJET_KEY
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY
IMAGEKIT_PRIVATE_KEY
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
GEMINI_API_KEY
GEMINI_MODEL
TRIGGER_SECRET_KEY
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
NEXT_PUBLIC_POSTHOG_HOST
```

- Secrets are server-only. Only `NEXT_PUBLIC_*` reach the browser