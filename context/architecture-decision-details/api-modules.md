# API and Modules

## Conventions

- Every route: `export const POST = handle({ access, capability?, schema?, rateLimit? }, async (ctx) => ...)`
- `ctx` = `{ user, db, body, params, query }`. Route calls one module function and returns
- Success: `{ data }` (200, or 201 on create). Error: `{ error: { code, message } }`
- Lists: `?cursor=&limit=` (default 20, max 50). Response `{ data, nextCursor }`
- Ids are uuid. Timestamps ISO 8601 UTC
- `params` is a Promise in Next.js 16. Always `await params`
- Client sends `Idempotency-Key` header on submissions, listings, bids, redemptions
- Ledger keys come from entity ids, never from the client

---

## Error Codes

| Code                | HTTP | When                                          |
| ------------------- | ---- | --------------------------------------------- |
| UNAUTHENTICATED     | 401  | No session                                    |
| ONBOARDING_REQUIRED | 403  | User not onboarded                            |
| FORBIDDEN           | 403  | Role or arm capability missing                |
| NOT_FOUND           | 404  | Missing, or not yours                         |
| VALIDATION          | 400  | zod parse failed                              |
| CONFLICT            | 409  | Already reviewed, onboarded, joined, handed over |
| UPLOAD_INVALID      | 422  | Photo failed server verification              |
| PROOF_CODE_INVALID  | 422  | Code missing, used, expired, not yours        |
| INSUFFICIENT_POINTS | 422  | Spendable balance too low                     |
| SLOT_LIMIT          | 422  | No listing slots left today                   |
| BID_TOO_LOW         | 422  | Below highest + `MIN_BID_INCREMENT`           |
| LISTING_CLOSED      | 409  | Not ACTIVE or past `ends_at`                  |
| RATE_LIMITED        | 429  | Arcjet denied                                 |
| INTERNAL            | 500  | Unexpected                                    |

---

## Endpoints

Access: U = onboarded USER, A = ADMIN, S = signed in. Arm in brackets = capability required.

### Session and Study

| Method | Path                   | Access | Notes                                                              |
| ------ | ---------------------- | ------ | ------------------------------------------------------------------ |
| GET    | /api/me                | S      | User, arm, phase, capabilities, pseudonym, unread count, due survey |
| POST   | /api/onboarding        | S      | `{ consentVersion, survey, rewardPreferences? }`. 409 if done       |
| POST   | /api/surveys           | U      | `{ phase, answers }`. Phase must equal `open_survey`. One per phase |
| POST   | /api/events            | U      | `{ name, payload }`. Only `guide_viewed`, `session_started`         |

### Uploads and Proof

| Method | Path                | Access | Notes                                                             |
| ------ | ------------------- | ------ | ----------------------------------------------------------------- |
| GET    | /api/uploads/auth   | U      | ImageKit signed params. Rate limited                              |
| POST   | /api/proof-codes    | U      | Issues code. One active unused code per user                      |

### Submissions

| Method | Path                    | Access | Notes                                                                                  |
| ------ | ----------------------- | ------ | -------------------------------------------------------------------------------------- |
| POST   | /api/submissions        | U      | `{ categoryId, proofCode, photos: [{ kind, fileId }], challengeId?, templateId?, note? }` |
| GET    | /api/submissions        | U      | Own. `?status=`                                                                         |

### Challenges

| Method | Path                            | Access      | Notes                                   |
| ------ | ------------------------------- | ----------- | --------------------------------------- |
| GET    | /api/challenges                 | U [challenges] | Active + upcoming, with progress     |
| POST   | /api/challenges/[id]/join       | U [challenges] | 409 if joined or ended               |
| GET    | /api/challenges/[id]/comments   | U [challenges] | Members only                         |
| POST   | /api/challenges/[id]/comments   | U [challenges] | Members only. Max 500 chars          |

### Wallet and Rewards

| Method | Path                         | Access     | Notes                                  |
| ------ | ---------------------------- | ---------- | -------------------------------------- |
| GET    | /api/wallet                  | U [wallet] | Balance, held, spendable, ledger page  |
| GET    | /api/rewards                 | U [rewards] | Demo catalogue                        |
| POST   | /api/rewards/[id]/redeem     | U [rewards] | Returns demo code                     |

### Auction

| Method | Path                                    | Access      | Notes                                                    |
| ------ | --------------------------------------- | ----------- | -------------------------------------------------------- |
| GET    | /api/auction/listings                   | U [auction] | `?material=&currency=&minPrice=&maxPrice=&sort=latest\|price_desc\|ending_soon`. ACTIVE only |
| POST   | /api/auction/listings                   | U [auction] | Create. Status PENDING_AI                                |
| GET    | /api/auction/listings/[id]              | U [auction] | Detail. Polled. Seller sees own in any status            |
| POST   | /api/auction/listings/[id]/bids         | U [auction] | `{ amount }`                                             |
| POST   | /api/auction/listings/[id]/appeal       | U [auction] | Seller only. REJECTED only. Once                         |
| POST   | /api/auction/listings/[id]/handover     | U [auction] | `{ role }` derived from user. Buyer or seller confirms   |

### Notifications

| Method | Path                | Access | Notes                         |
| ------ | ------------------- | ------ | ----------------------------- |
| GET    | /api/notifications  | U      | Own, newest first. Polled     |
| PATCH  | /api/notifications  | U      | `{ ids }` mark read           |

### Admin

| Method | Path                                   | Access | Notes                                                       |
| ------ | -------------------------------------- | ------ | ----------------------------------------------------------- |
| GET    | /api/admin/submissions                 | A      | Queue of PENDING (review and audit). Signed photo URLs. Polled |
| POST   | /api/admin/submissions/[id]/review     | A      | `{ decision, reasonCode?, note? }`. Reject needs reasonCode  |
| PATCH  | /api/admin/appeals/[id]                | A      | `{ decision: UPHELD\|DENIED }`                               |
| POST   | /api/admin/challenges                  | A      | Create for a sponsor                                         |
| PATCH  | /api/admin/study/phase                 | A      | `{ phase }`                                                  |
| PATCH  | /api/admin/study/survey                | A      | `{ openSurvey: END\|FOLLOW_UP\|null }`                       |
| GET    | /api/admin/export                      | A      | CSV stream: events + survey responses, pseudonymised         |

---

## Modules

All functions take `db` or `tx` first. Callers open transactions for multi-step writes.

### `study`

| Function                          | Rules                                                                            |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `onboard(db, user, input)`        | One tx: consent, arm, BASELINE survey, preferences (arm C), `onboarded_at`, events |
| `assignArm(tx)`                   | Count onboarded USERs per arm. Pick the lowest. Ties random                      |
| `getPhase(tx)`, `setPhase`        | Single settings row                                                              |
| `openSurvey(db, phase \| null)`   | Sets `open_survey`                                                               |
| `submitSurvey(db, user, input)`   | Computes attitude and knowledge scores. UNIQUE `(user, phase)`                   |
| `recordEvent(tx, e)`              | Inserts into `research_events`. Skips ADMIN. Adds arm, phase, pseudonym          |
| `pseudonym(userId)`               | First 12 hex of HMAC-SHA256                                                      |
| `exportCsv(db)`                   | Streams. No names, emails, raw ids                                               |

### `education`

| Function                     | Rules                                  |
| ---------------------------- | -------------------------------------- |
| `listCategories(db)`         | Active only                            |
| `getGuide(db, categoryId)`   | Steps max 4                            |

### `submissions`

| Function                              | Rules                                                                                              |
| ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `issueProofCode(db, user)`            | Random code. Expires after `PROOF_CODE_TTL_HOURS`                                                  |
| `create(db, user, input)`             | One tx. Code owned, unused, unexpired. Both photos WIDE and CLOSE_UP, each verified. Consumes code |
| `create` status                       | Arm C: PENDING. Arms A/B: UNREVIEWED, or PENDING when random < `AUDIT_SAMPLE_RATE` (`audit_selected`) |
| `create` credit                       | Arm B only: `earn()` in the same tx. Requested = challenge `reward_points`, template `points`, or category `base_points` |
| `create` links                        | `challengeId` needs membership and active window. `templateId` must equal the current weekly template. One per template per week |
| `review(db, admin, id, input)`        | Lock row. Must be PENDING and arm C. Write review_log. Approved: `earn()`, set `credited_points`    |
| `audit(db, admin, id, input)`         | PENDING and `audit_selected` only. Write AUDIT log, set status. Never touches ledger               |
| `listOwn`, `listQueue`                | Queue: arm C first, oldest first                                                                   |
| `signedPhotoUrls(sub, viewer)`        | Owner or ADMIN only. Expires after `SIGNED_URL_TTL_SECONDS`                                        |

`review` routes by arm: arm C submissions use REVIEW, arm A/B submissions use AUDIT. One route, module decides.

### `challenges`

| Function                         | Rules                                                                    |
| -------------------------------- | ------------------------------------------------------------------------ |
| `currentWeekly(db, now)`         | `templates[floor((now − study_start) / cadence) % count]`. None in FOLLOW_UP |
| `create(db, admin, input)`       | Rejected in FOLLOW_UP                                                    |
| `join(db, user, id)`             | Active window only. Once                                                 |
| `progress(db, id)`               | Count of APPROVED linked submissions vs `target`                         |
| `addComment`, `listComments`     | Members only                                                             |

### `ledger`

| Function                                   | Rules                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `earn(tx, userId, requested, key, meta)`   | Clamp to daily cap. FOLLOW_UP credits 0. Always writes an entry          |
| `spend(tx, userId, amount, key, ref)`      | Needs spendable ≥ amount. Else `INSUFFICIENT_POINTS`                     |
| `hold`, `release`                          | Move `held`. Hold needs spendable ≥ amount                               |
| `transfer(tx, fromId, toId, amount, key)`  | Two rows: `:out`, `:in`. Not subject to earn cap                         |
| `remainingDailyCap(tx, userId)`            | `DAILY_EARN_CAP` minus EARN today (`TIMEZONE`)                           |
| `getWallet(db, userId, cursor)`            | Balance, held, ledger page                                               |

### `rewards`

| Function                      | Rules                                                                       |
| ----------------------------- | --------------------------------------------------------------------------- |
| `list(db)`                    | Active only. Each flagged demo                                              |
| `redeem(db, user, rewardId)`  | One tx: `spend()`, insert redemption, generate demo code, event             |

### `auction`

| Function                              | Rules                                                                                                       |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `createListing(db, user, input)`      | One tx. Slots: `min(1 + floor(approved in last 7 days / 3), MAX_LISTING_SLOTS)` minus listings today. `spend(LISTING_FEE)`. Photo verified. Status PENDING_AI. Triggers `verify-listing` after commit |
| `applyVerificationResult(db, id, r)`  | Pass (`isRecycledArt` and `confidence ≥ AI_PASS_CONFIDENCE`): ACTIVE, `starts_at` now, schedule close. Fail: REJECTED. Error: PENDING_ADMIN and an appeals row |
| `createAppeal`, `decideAppeal`        | One appeal per listing. UPHELD: ACTIVE and schedule close. DENIED: stays REJECTED. No refund either way    |
| `placeBid(db, user, id, amount)`      | Lock listing. ACTIVE, before `ends_at`, not seller, amount ≥ highest + `MIN_BID_INCREMENT` (or ≥ starting price). ECOPOINTS: `release()` previous holder, `hold()` bidder (own raise holds the difference). MONEY: no holds. Append bid |
| `closeListing(db, id)`                | Idempotent. Lock, skip if not ACTIVE. Bids: AWAITING_HANDOVER, create handover. None: EXPIRED               |
| `confirmHandover(db, user, id)`       | Buyer or seller sets own timestamp. Both set: COMPLETED. ECOPOINTS: `release()` then `transfer()` to seller |
| `relist(db, user, id)`                | Seller only. AWAITING_HANDOVER older than `HANDOVER_TIMEOUT_DAYS`. Releases hold. Creates new listing, no fee |
| `browse(db, filters)`                 | Filters: material, currency, price range. Sorts: latest, price high to low, ending soon                    |

### `notifications`

| Function                  | Rules                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `notify(tx, userId, kind, body)` | In the same tx as the cause. Kinds: submission_decision, outbid, auction_won, handover_requested |
| `list`, `markRead`        | Own only                                                                                 |

---

## Events Emitted

| Action                      | Event(s)                                              |
| --------------------------- | ----------------------------------------------------- |
| Onboarding                  | `consent_accepted`, `arm_assigned`, `survey_submitted` |
| Survey                      | `survey_submitted`                                    |
| App opened (client)         | `session_started`                                     |
| Guide opened (client)       | `guide_viewed`                                        |
| Submission created          | `submission_created`, plus `ecopoints_credited` (arm B) |
| Review (arm C)              | `submission_reviewed`, plus `ecopoints_credited` if approved |
| Audit (arms A, B)           | `submission_audited`                                  |
| Community or weekly done    | `challenge_completed` when an approved submission is linked. Arm B on create |
| Challenge joined            | `challenge_joined`                                    |
| Reward redeemed             | `reward_redeemed`                                     |
| Listing created             | `listing_created`                                     |
| Verification result         | `listing_verified`                                    |
| Bid placed                  | `bid_placed`                                          |
| Handover confirmed          | `handover_confirmed`                                  |

- `recordEvent` runs inside the action's transaction
- Payload fields are the ones listed in project-overview.md