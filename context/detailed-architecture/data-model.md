# Data Model

Drizzle + Neon Postgres. All ids `uuid` default `gen_random_uuid()`. All `created_at` `timestamptz` default `now()`.

---

## Enums

| Enum              | Values                                                              |
| ----------------- | ------------------------------------------------------------------- |
| role              | USER, ADMIN                                                         |
| arm               | A, B, C                                                             |
| phase             | ACTIVE, FOLLOW_UP                                                   |
| survey_phase      | BASELINE, END, FOLLOW_UP                                            |
| submission_status | PENDING, APPROVED, REJECTED, UNREVIEWED                             |
| reason_code       | UNCLEAR_PHOTO, CODE_NOT_VISIBLE, WRONG_ACTION, DUPLICATE            |
| photo_kind        | WIDE, CLOSE_UP                                                      |
| challenge_type    | QUANTITY, ACTION, COMMUNITY                                         |
| ledger_type       | EARN, SPEND, HOLD, RELEASE, TRANSFER                                |
| currency          | ECOPOINTS, MONEY                                                    |
| reward_type       | AIRTIME, DATA, VOUCHER, GIFT_CARD                                   |
| listing_status    | PENDING_AI, IN_REVIEW, ACTIVE, REJECTED, EXPIRED, AWAITING_HANDOVER, COMPLETED, FAILED |
| appeal_status     | OPEN, UPHELD, DENIED                                                |
| event_name        | the 16 names in project-overview.md                                 |

---

## Identity and Study

### `users`

| Column             | Type        | Notes                                        |
| ------------------ | ----------- | -------------------------------------------- |
| clerk_id           | text        | Unique                                       |
| email              | text        |                                              |
| display_name       | text        | Null until the user sets it. Unique ignoring case. Set once. Never in exports |
| role               | role        | Default USER                                 |
| arm                | arm         | Null until onboarding. ADMIN stays null      |
| balance            | integer     | Cached sum of ledger `delta_balance`         |
| held               | integer     | Cached sum of ledger `delta_held`            |
| reward_preferences | reward_type[] | Arm C only                                 |
| onboarded_at       | timestamptz | Null until consent + baseline survey done    |

- CHECK `balance >= 0`, `held >= 0`, `held <= balance`
- Spendable = `balance - held`

### `study_settings`

| Column      | Type | Notes                  |
| ----------- | ---- | ---------------------- |
| id          | int  | Always 1               |
| phase       | phase| Default ACTIVE         |
| study_start | date | Anchors weekly index   |
| open_survey | survey_phase | Null. Admin opens END or FOLLOW_UP survey |

### `consents`

user_id, text_version text, accepted_at.

### `survey_responses`

| Column          | Type          | Notes                       |
| --------------- | ------------- | --------------------------- |
| user_id         | uuid          |                             |
| phase           | survey_phase  |                             |
| answers         | jsonb         | Raw answers                 |
| attitude_score  | numeric       | Computed on save            |
| knowledge_score | numeric       | Computed on save            |

- UNIQUE `(user_id, phase)`

---

## Education and Logging

### `activity_categories`

name (unique), summary text, base_points int, is_active bool.

### `guides`

category_id, title, steps text[] (max 4), common_mistakes text, what_counts text[], what_doesnt text[].

### `proof_codes`

user_id, code text (unique), expires_at, used_at (null until consumed).

### `submissions`

| Column            | Type              | Notes                                          |
| ----------------- | ----------------- | ---------------------------------------------- |
| user_id           | uuid              |                                                |
| category_id       | uuid              |                                                |
| proof_code_id     | uuid              | Unique                                         |
| status            | submission_status | Arm C: PENDING. Arms A/B: UNREVIEWED, or PENDING if audit_selected |
| audit_selected    | boolean           | Arms A/B random sample                         |
| reason_code       | reason_code       | Required when REJECTED                         |
| note              | text              | Optional                                       |
| challenge_id      | uuid              | Null unless community challenge                |
| template_id       | uuid              | Null unless weekly challenge                   |
| week_index        | integer           | With template_id                               |
| credited_points   | integer           | Actually credited. Default 0                   |

- Index `(status, created_at)`, `(user_id, created_at)`
- Index `(user_id, template_id, week_index)`. Several logs per template per week are allowed, up to `target_count`

### `submission_photos`

submission_id, kind photo_kind, imagekit_file_id, url. UNIQUE `(submission_id, kind)`.

### `review_log` (append-only)

submission_id, kind (REVIEW or AUDIT), reviewer_id, decision (APPROVED or REJECTED), reason_code, note.

- One REVIEW row per submission max
- AUDIT rows never change credit

---

## Challenges

### `sponsors`

name, logo_url.

### `challenges`

| Column        | Type           | Notes                                           |
| ------------- | -------------- | ----------------------------------------------- |
| sponsor_id    | uuid           |                                                 |
| title         | text           |                                                 |
| description   | text           |                                                 |
| type          | challenge_type |                                                 |
| category_id   | uuid           | Null = any category                             |
| target        | integer        | Approved linked submissions, all members total  |
| reward_points | integer        | Requested per approved linked submission        |
| starts_at     | timestamptz    |                                                 |
| ends_at       | timestamptz    |                                                 |
| meetup_note   | text           | Null. Optional place and time for an offline meetup, max 200 chars. Members only |
| created_by    | uuid           | ADMIN                                           |

### `challenge_members`

PK `(challenge_id, user_id)`, joined_at.

### `challenge_comments`

challenge_id, user_id, body (max 500).

### `weekly_templates`

title, instruction, category_id, points int (bonus paid when the target is reached), target_count int (default 3), is_active. 3 to 7 rows.

---

## EcoPoints

### `ledger_entries` (append-only)

| Column          | Type        | Notes                                          |
| --------------- | ----------- | ---------------------------------------------- |
| user_id         | uuid        |                                                |
| type            | ledger_type |                                                |
| delta_balance   | integer     | Signed                                         |
| delta_held      | integer     | Signed                                         |
| idempotency_key | text        | Unique                                         |
| ref_type        | text        | submission, redemption, listing, bid           |
| ref_id          | uuid        |                                                |
| meta            | jsonb       | EARN: `{ requested, clamped, cap }`            |

| Type     | delta_balance | delta_held |
| -------- | ------------- | ---------- |
| EARN     | +credit (may be 0) | 0     |
| SPEND    | −cost         | 0          |
| HOLD     | 0             | +amount    |
| RELEASE  | 0             | −amount    |
| TRANSFER | −amount (buyer), +amount (seller). Two rows, keys `…:out` / `…:in` | 0 |

### `rewards`

type reward_type, title, ecopoints_cost int, is_active. Demo only.

### `redemptions`

user_id, reward_id, cost, demo_code text.

### `badges` and `user_badges`

badges: code (unique), title, description. user_badges: PK `(user_id, badge_id)`, awarded_at.

---

## Auction

### `meetup_spots`

name, description, is_active. Admin-seeded.

### `listings`

| Column            | Type           | Notes                                    |
| ----------------- | -------------- | ---------------------------------------- |
| seller_id         | uuid           |                                          |
| title             | text           |                                          |
| description       | text           |                                          |
| materials         | text           |                                          |
| photo_url         | text           |                                          |
| imagekit_file_id  | text           |                                          |
| currency          | currency       | MONEY = label only. App never moves money|
| starting_price    | integer        | Whole units of currency                  |
| current_bid       | integer        | Null until first bid                     |
| highest_bidder_id | uuid           | Null until first bid                     |
| meetup_spot_id    | uuid           |                                          |
| status            | listing_status | Default PENDING_AI                       |
| ai_result         | jsonb          | `{ isRecycledArt, confidence, reason }`  |
| duration_hours    | integer        | From `AUCTION_DURATION_HOURS` options    |
| starts_at         | timestamptz    | Null until ACTIVE                        |
| ends_at           | timestamptz    | Null until ACTIVE. `starts_at + duration_hours` |

- Index `(status, ends_at)`, `(seller_id, created_at)`

### `bids` (append-only)

listing_id, bidder_id, amount int, hold_entry_id uuid (null for MONEY). Index `(listing_id, amount desc)`.

### `handovers`

listing_id (PK), buyer_id, seller_id, buyer_confirmed_at, seller_confirmed_at.

### `appeals`

listing_id (unique), message (null when system-created for IN_REVIEW), status appeal_status, decided_by, decided_at.

---

## System

### `notifications`

user_id, kind text, body text, read_at.

### `research_events` (append-only)

user_id, arm, phase, name event_name, payload jsonb. Index `(name, created_at)`.

---

## Status Transitions

Any other transition throws `INVALID_TRANSITION`.

| Entity      | Allowed                                                                                       |
| ----------- | --------------------------------------------------------------------------------------------- |
| submission  | PENDING → APPROVED, REJECTED. Arms A, B: PENDING → UNREVIEWED when not sampled for audit; audit may move UNREVIEWED → APPROVED, REJECTED |
| listing     | PENDING_AI → ACTIVE, IN_REVIEW, REJECTED. IN_REVIEW → ACTIVE, REJECTED. ACTIVE → EXPIRED (no bids), AWAITING_HANDOVER (bids). AWAITING_HANDOVER → COMPLETED, FAILED |
| appeal      | OPEN → UPHELD, DENIED. UPHELD moves the listing to ACTIVE                                     |
| handover    | No status. Completes when both `buyer_confirmed_at` and `seller_confirmed_at` are set, once   |

---

## Rules

- Append-only: `ledger_entries`, `review_log`, `bids`, `research_events`. Add a DB trigger that raises on UPDATE or DELETE
- `users.balance` and `users.held` change only with a ledger insert in the same transaction
- Derived, never stored:
  - Daily earned = sum of EARN `delta_balance` since local midnight (`TIMEZONE` in server/config.ts)
  - Daily listing slots = `1 + floor(approved in last 7 days / 3)`, max 3
  - Weekly index = `floor((now − study_start) / cadence)`; template = `index % active template count`
  - Challenge progress = count of APPROVED linked submissions
  - Weekly progress = linked submissions for this `template_id` and `week_index`, not REJECTED (arm C counts APPROVED only), against `target_count`
  - Leaderboard = APPROVED submissions linked to community challenges in the current Lagos week, per user with a `display_name`
- Foreign keys: `ON DELETE RESTRICT` everywhere except `submission_photos` and `challenge_comments` (CASCADE)

---

## Seed Data

- Activity categories + guides
- 3 to 7 weekly templates, each with `target_count` 3
- Meetup spots (3 to 5)
- Demo rewards (airtime, data, voucher, gift card)
- Badges (list supplied by Kareen)
- Pilot sponsors
- `study_settings` row: phase ACTIVE
- Admin users via `ADMIN_EMAILS`