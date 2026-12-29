# API and Modules

## Conventions

- Every route: `export const POST = handle({ access, capability?, schema?, rateLimit? }, async (ctx) => ...)`
- `ctx` = `{ user, db, body, params, query }`. Route calls one module function and returns
- Success: `{ data }` (200, or 201 on create). Error: `{ error: { code, message } }`
- Lists: `?cursor=&limit=` (default 20, max 50). Response `{ data, nextCursor }`
- Ids are uuid. Timestamps ISO 8601 UTC
- `params` is a Promise in Next.js 16. Always `await params`
- Client sends `Idempotency-Key` on listings, bids, and redemptions. `POST /api/submissions` deliberately does not use that header; the consumed proof code is its natural retry key
- Ledger keys come from entity ids, never from the client

---

## Error Codes

See the error table in `code-standards.md`. Codes and statuses are defined there only. Modules throw `AppError(code, status)`.

---

## Endpoints

Access: U = onboarded USER, A = ADMIN, S = signed in. Arm in brackets = capability required.

### Session and Study

| Method | Path                   | Access | Notes                                                              |
| ------ | ---------------------- | ------ | ------------------------------------------------------------------ |
| GET    | /api/me                | S      | User, arm, phase, capabilities, pseudonym, displayName, unread count, due survey |
| PATCH  | /api/me/display-name   | U      | `{ displayName }` or `{ useRealName: true }`. Once. 409 CONFLICT if set or taken |
| POST   | /api/onboarding/consent  | S    | `{ consentVersion }`. Saves consent, assigns arm. 409 if done      |
| POST   | /api/onboarding/complete | S    | `{ survey, rewardPreferences? }`. Needs consent. 409 if done. Preferences only with `personalisation` |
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
| POST   | /api/submissions        | U      | `{ categoryId, proofCode, photos: [{ kind, fileId }], challengeId?, templateId?, note? }`. No `Idempotency-Key`; matching consumed-code retries return the saved result |
| GET    | /api/submissions        | U      | Own rows only. `?status=&cursor=`; status counts/filters only for Arm C. No item-by-ID route |

### Challenges

| Method | Path                            | Access      | Notes                                   |
| ------ | ------------------------------- | ----------- | --------------------------------------- |
| GET    | /api/challenges                 | U [challenges] | `?q=`. Active + upcoming, with progress |
| GET    | /api/challenges/[id]            | U [challenges] | Detail with progress, member count, `joined`. `meetupNote` only when joined |
| GET    | /api/challenges/leaderboard     | U [challenges] | Top 10 this week + caller row. `{ rank, displayName, count, isMe }`. No balances |
| POST   | /api/challenges/[id]/join       | U [challenges] | 409 if joined or ended. `DISPLAY_NAME_REQUIRED` (409) if no display name |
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
| GET    | /api/auction/meetup-spots               | U [auction] | Active admin-seeded spots                                |
| GET    | /api/auction/listings                   | U [auction] | `?q=&material=&currency=&minPrice=&maxPrice=&sort=latest\|price_desc\|ending_soon`. ACTIVE only. Each item includes `sellerDisplayName` |
| POST   | /api/auction/listings                   | U [auction] | Create. Status PENDING_AI. `DISPLAY_NAME_REQUIRED` (409) if no display name |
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
| GET    | /api/admin/summary                     | A      | Counts for the admin cards and sidebar badges, one request. No personal data |
| GET    | /api/admin/appeals                     | A      | OPEN appeals, including system-created ones for IN_REVIEW listings. Signed photo URLs |
| PATCH  | /api/admin/appeals/[id]                | A      | `{ decision: UPHELD\|DENIED }`                               |
| GET    | /api/admin/challenges                  | A      | All challenges + sponsors                                    |
| POST   | /api/admin/challenges                  | A      | Create for a sponsor                                         |
| PATCH  | /api/admin/study/phase                 | A      | `{ phase }`                                                  |
| PATCH  | /api/admin/study/survey                | A      | `{ openSurvey: END\|FOLLOW_UP\|null }`                       |
| GET    | /api/admin/export                      | A      | CSV stream: events + survey responses, pseudonymised         |

---

## Modules

All functions take `db` or `tx` first. Each function documents its transaction boundary; lower-level mutations use the caller-owned transaction.

### `study`

| Function                          | Rules                                                                            |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `acceptConsent(db, user, input)`  | One tx. Advisory lock, then `assignArm`. Writes consent, sets arm once, events `consent_accepted`, `arm_assigned` |
| `completeOnboarding(db, user, input)` | One tx: BASELINE survey, preferences (arm C), `onboarded_at`, event `survey_submitted` |
| `adminSummary(db)`                | Review and audit pending, open appeals, challenge and sponsor counts, users per arm, onboarded, survey responses per phase, event counts per arm, phase, `open_survey` |
| `assignArm(tx)`                   | Count USERs with an arm, per arm. Pick the lowest. Ties random                    |
| `getPhase(tx)`, `setPhase`        | Single settings row                                                              |
| `openSurvey(db, phase \| null)`   | Sets `open_survey`                                                               |
| `submitSurvey(db, user, input)`   | Computes attitude and knowledge scores. UNIQUE `(user, phase)`                   |
| `recordEvent(tx, e)`              | Inserts into `research_events`. Skips ADMIN. Adds arm, phase, pseudonym          |
| `pseudonym(userId)`               | First 12 hex of HMAC-SHA256                                                      |
| `exportCsv(db)`                   | Streams. No names, emails, raw ids                                               |

### `profile`

| Function                            | Rules                                                                                   |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| `setDisplayName(db, user, input)`   | Once. Custom: 3 to 20 characters, letters, digits, underscore, space. Real name: first name + last initial from Clerk. Unique ignoring case, else CONFLICT |

### `education`

| Function                     | Rules                                  |
| ---------------------------- | -------------------------------------- |
| `listCategories(db)`         | Active only                            |
| `getGuide(db, categoryId)`   | Steps max 4                            |

### `submissions`

| Function                              | Rules                                                                                              |
| ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `issueProofCode(db, user)`            | Random code. Expires after `PROOF_CODE_TTL_MINUTES` minutes                                                  |
| `create(db, user, input, verifiedPhotos, options)` | One tx after the route verifies both private uploads. Takes a per-user advisory transaction lock and locks the proof code; consumes an owned, unused, unexpired code and saves WIDE/CLOSE_UP photos |
| `create` retry                        | The consumed proof code is the natural key. Same owner, category, and kind-to-file-ID pairs return the original result; payload mismatch is CONFLICT. Wrong owner, expired unused code, or consumed code without a submission is PROOF_CODE_INVALID |
| `create` status                       | Arm C: PENDING. Arms A/B: UNREVIEWED, or internal PENDING when the injected random source selects an audit. Participant responses always serialize A/B as UNREVIEWED |
| `create` credit                       | Arm B earns category `base_points` through `ledger.earn()` in the same tx, clamped to the daily cap. `creditedPoints` reports this category earn only; a weekly bonus is separate. Arm A receives no create-time credit; Arm C credit waits for review |
| `create` links                        | `challengeId` is rejected with VALIDATION_ERROR until Feature 20. `templateId` must be the current ACTIVE weekly template, not FOLLOW_UP, and the user's non-rejected logs for it this week must be below `target_count`, else CONFLICT |
| weekly bonus                          | When linked logs reach `target_count`: Arm B earns template `points` once with key `weekly:{userId}:{weekIndex}`; Arms A/B record `challenge_completed { kind: weekly }` at creation. Arm C completion and credit wait for approval |
| `review(db, admin, id, input)`        | Lock row. Must be PENDING and arm C. Write review_log. Approved: `earn()`, set `credited_points`    |
| `audit(db, admin, id, input)`         | PENDING and `audit_selected` only. Write AUDIT log, set status. Never touches ledger               |
| `listOwn(db, user, query)`            | Every row and cursor anchor are scoped to `user.id`; stable descending timestamp/ID cursor. Arms A/B serialize all review states as UNREVIEWED, with no status tabs/counts or rejection guidance. Arm C gets lifecycle filters/counts and mapped rejection guidance |
| `listOwn` serialization               | Include credited points only for wallet-capable users; sign only the owner's WIDE-photo thumbnail. Never return `audit_selected` or raw reason codes |
| `listQueue`                           | Queue: arm C first, oldest first                                                                   |
| `signedPhotoUrls(sub, viewer)`        | Owner or ADMIN only. Expires after `SIGNED_URL_TTL_SECONDS`                                        |

`review` routes by arm: arm C submissions use REVIEW, arm A/B submissions use AUDIT. One route, module decides.

### `challenges`

| Function                         | Rules                                                                    |
| -------------------------------- | ------------------------------------------------------------------------ |
| `currentWeekly(db, now)`         | Active templates rotate by `floor((Lagos calendar days since study_start) / cadence) % count`; returns the template and `weekIndex`, or none in FOLLOW_UP |
| `get(db, user, id)`              | Detail. Returns `meetupNote` only to members                             |
| `weeklyProgress(db, user, now)`  | `{ template, count, target, done }`. Arm C counts APPROVED, arms A and B count non-rejected |
| `create(db, admin, input)`       | Rejected in FOLLOW_UP                                                    |
| `join(db, user, id)`             | Active window only. Once. Needs `display_name`, else `DISPLAY_NAME_REQUIRED` |
| `leaderboard(db, userId, now)`   | APPROVED community-challenge submissions this Lagos week, per user with a display name. Top 10 plus the caller. Ties share a rank. Arm C users only |
| `progress(db, id)`               | Count of APPROVED linked submissions vs `target`                         |
| `addComment`, `listComments`     | Members only                                                             |

### `ledger`

| Function                                   | Rules                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `earn(tx, userId, requested, key, ref, meta)` | Clamp to daily cap. FOLLOW_UP credits 0. Always writes an entry and event |
| `spend(tx, userId, amount, key, ref)`      | Needs spendable ≥ amount. Else `INSUFFICIENT_POINTS`                     |
| `hold`, `release`                          | Move `held`. Hold needs spendable ≥ amount; both require `ref`            |
| `transfer(tx, fromId, toId, amount, key, ref)` | Two rows: `:out`, `:in`. Not subject to earn cap; requires `ref`       |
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
| `createListing(db, user, input)`      | One tx. Slots: `min(1 + floor(approved in last 7 days / 3), SLOT_MAX)` minus listings today. `spend(LISTING_FEE)`. Photo verified. Status PENDING_AI. Triggers `verify-listing` after commit |
| `applyVerificationResult(db, id, r)`  | Pass (`isRecycledArt` and `confidence ≥ AI_PASS`): ACTIVE, `starts_at` now, schedule close. Between `AI_REVIEW_MIN` and `AI_PASS`, or an AI error after retries: IN_REVIEW and a system appeals row. Below `AI_REVIEW_MIN`: REJECTED |
| `createAppeal`, `decideAppeal`        | One appeal per listing. UPHELD: ACTIVE and schedule close. DENIED: REJECTED. IN_REVIEW rows are decided the same way. No refund either way    |
| `placeBid(db, user, id, amount)`      | Lock listing. ACTIVE, before `ends_at`, not seller, amount ≥ highest + `MIN_BID_INCREMENT` (or ≥ starting price). ECOPOINTS: `release()` previous holder, `hold()` bidder (own raise holds the difference). MONEY: no holds. Append bid |
| `closeListing(db, id)`                | Idempotent. Lock, skip if not ACTIVE. Bids: AWAITING_HANDOVER, create handover. None: EXPIRED               |
| `confirmHandover(db, user, id)`       | Buyer or seller sets own timestamp. Both set: COMPLETED. ECOPOINTS: `release()` then `transfer()` to seller |
| `relist(db, user, id)`                | Seller only. AWAITING_HANDOVER older than `PAY_WINDOW_HOURS`. Marks FAILED. Releases hold. Creates new listing, no fee |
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
| Community or weekly done    | `challenge_completed` at the credit point: on approval for arm C, on create for arms A and B. Weekly fires when the target is reached |
| Challenge joined            | `challenge_joined`                                    |
| Reward redeemed             | `reward_redeemed`                                     |
| Listing created             | `listing_created`                                     |
| Verification result         | `listing_verified`                                    |
| Bid placed                  | `bid_placed`                                          |
| Handover confirmed          | `handover_confirmed`                                  |

- `recordEvent` runs inside the action's transaction
- Payload fields are the ones listed in project-overview.md