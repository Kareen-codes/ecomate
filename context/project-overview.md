# Project Overview

## About the Project

EcoMate is a gamified recycling and sustainability web app for campus students. Students learn what counts, log real eco-actions with photo proof, earn EcoPoints, join community challenges, and trade recycled art in an auction. Admins review proof and run challenges.

It is also a final-year research prototype. Students are split into three study arms. The arms test whether integrating education, verified logging, incentives, and community challenges changes real behaviour.

---

## The Problem It Solves

Awareness does not become habit. Rewards without verification invite false reports. Individual apps lack community. Short studies cannot show lasting change.

EcoMate combines all pieces in one system and measures verified behaviour, including after the intervention ends.

---

## Study Arms

Each user is assigned one arm at onboarding. Never changes.

| Component | A Baseline | B Incentives, unverified | C Integrated |
| --- | --- | --- | --- |
| Education guides | ✓ | ✓ | ✓ |
| Activity logging + proof photos | ✓ | ✓ | ✓ |
| Weekly personal challenge | ✓ | ✓ | ✓ |
| EcoPoints, demo rewards, auction | – | ✓ | ✓ |
| Points credited | never | on submission | only after admin approval |
| Community challenges | – | – | ✓ |
| Personalised incentives | – | – | ✓ |

- Rules, caps, fees identical wherever a component exists
- Phases: baseline survey → ACTIVE → end survey → FOLLOW_UP → follow-up survey
- FOLLOW_UP: logging open, no credits, no new challenges, no reminders

---

## Pages

```
/                      → Landing
/sign-in               → Clerk auth
/onboarding            → Consent, baseline survey, reward preferences
/home                  → Arm-based home
/guides/[category]     → Education guide
/log                   → Submit activity with proof
/submissions           → Submission history + status
/challenges            → Community challenges (C)
/challenges/[id]       → Detail, progress, comment thread (C)
/auction               → Listings, filters, sort (B, C)
/auction/[id]          → Listing, bids, meetup spot, handover (B, C)
/auction/new           → Create listing (B, C)
/rewards               → Demo reward catalogue (B, C)
/wallet                → EcoPoints balance + ledger (B, C)
/survey/[phase]        → Baseline, end, follow-up survey
/admin/review          → Proof review queue
/admin/appeals         → Listing appeals
/admin/challenges      → Sponsors + challenges
/admin/study           → Phase switch, arm counts, export
```

---

## Navigation

Mobile-first. Bottom nav on mobile, top nav on desktop. Items come from the arm capability map in config.ts.

```
A: Home    Log    Guides
B: Home    Log    Auction    Rewards    Wallet
C: Home    Log    Challenges    Auction    Rewards    Wallet
```

Admin pages: separate top nav, ADMIN only.

---

## Core User Flow

### Onboarding

- Sign up via Clerk
- Accept consent text. States rewards are demos with no real value
- Server assigns arm: balanced random
- Complete baseline survey (attitude + knowledge) before first activity
- Arm C only: pick preferred reward types
- Redirect to /home

### Education and Logging

- Open guide (≤150 words or ≤4 steps) before the form
- Submit: WIDE photo + CLOSE_UP photo + one-time proof code written on paper
- Proof code single use, expires after config TTL
- Status: Pending → Approved / Rejected
- Arm C rejection shows reason code + tip

### Review and Credit

- Arm C: all submissions queued. Admin approves or rejects. Credit only on Approved
- Arm B: credited on submission. Random sample queued for audit
- Arm A: no credit. Random sample queued for audit
- Audit result is research data only. Never reverses credit
- Admin reviews manually. No AI review of proof

### Weekly Personal Challenge

- One per week, picked in rotation from 3 to 7 seeded templates
- Same challenge for every user. Completed individually via proof flow
- Cadence is config (default 7 days). Bi-weekly or monthly = config change, no new feature
- Stops in FOLLOW_UP, so later logging shows voluntary habit

### Community Challenge (C)

- Admin creates for a Sponsor: title, type (Quantity / Action / Community), dates, target, reward
- User joins once. Shared progress bar
- One comment thread per challenge

### EcoPoints (B, C)

- Earned only from challenges. Capped per day
- Spent on demo rewards, auction listing fees, auction bids
- Ledger append-only. Balance never below 0
- Other users never see your balance

### Demo Rewards (B, C)

- Catalogue: airtime, data, vouchers, gift cards
- Every reward labelled "Demo reward: no real value"
- Redeem → EcoPoints debit + demo confirmation code. Nothing delivered

### Recycled-Art Auction (B, C)

- List: photo, details, price, currency, duration, meetup spot
- Cost: EcoPoints listing fee + daily listing slots
- Gemini vision confirms recycled art. Rejected listing: one appeal
- Seller picks meetup spot from admin-seeded campus list. Shown before bidding
- Bid = accept spot. EcoPoints bids held, released when outbid
- Auction closes via delayed background job
- Payment and handover happen in person. App never touches money
- Buyer and seller both confirm → Completed

### Follow-up

- Admin switches phase to FOLLOW_UP
- Users keep logging. Persistence measured
- End and follow-up surveys appear

### Admin

- Review queue, appeals, challenges, sponsors
- Phase switch, arm counts
- Pseudonymised CSV export of events + survey responses

---

## Data Architecture

### Ledger

- Append-only `ledger_entries`. `users.balance` is a cached sum
- Credit + status change + balance in one DB transaction, row lock, idempotency key
- Daily cap clamps credit. Zero credit still writes an entry

### Study Data

- `arm` on users. Set once
- `research_events`: append-only, server-written, carries userId, arm, phase, timestamp
- `survey_responses`: stored with phase
- Export replaces user ids with pseudonyms

### Capability Map

- config.ts maps arm → allowed features
- Enforced server-side on every route and action. UI hiding is cosmetic

---

## Tech Stack

- Next.js (App Router), TypeScript strict, Tailwind, shadcn/ui
- Neon Postgres + Drizzle (neon-serverless Pool driver)
- Clerk auth
- Trigger.dev: AI verification, auction close
- Gemini vision: recycled-art check
- ImageKit: images
- TanStack Query polling. No WebSockets
- react-hook-form + zod
- Arcjet on sensitive routes only
- PostHog: mirror of research events + product analytics
- Vitest + Neon test branch
- Serverless deploy. Free tiers only

---

## Features In Scope

- Landing, Clerk auth, onboarding with consent
- Three study arms with server-side capability map
- Baseline, end, follow-up surveys (attitude + knowledge)
- Education guides
- Activity logging with two photos + proof code
- Admin review queue, reason codes, append-only review log
- Sampled audit for arms A and B
- Weekly personal challenge
- Community challenges with shared progress and comment thread (C)
- EcoPoints ledger with daily earn cap (B, C)
- Badges for milestones (B, C). List supplied by Kareen
- Demo reward catalogue (B, C)
- Personalised incentives: reward preferences order catalogue and home (C)
- Recycled-art auction with AI check, appeal, listing slots, bid holds, filters, sort (B, C)
- Meetup spot + two-sided handover confirmation
- ADMIN phase switch and FOLLOW_UP behaviour
- 16 research events
- Pseudonymised CSV export
- In-app notifications

---

## Features Out of Scope

- Marketplace
- Chat or private messaging
- Email or push notifications
- Cash rewards
- Real reward fulfilment
- In-app payments or escrow
- Cashback
- Student-created teams, join codes, leaderboards
- Sponsor login. Admin acts on Sponsor's behalf
- AI review of challenge proof
- Face or biometric checks, video proof
- Real cryptocurrency
- Mobile app
- Scheduled agent runs

---

## Research Events

```typescript
consent_accepted; // { userId }
arm_assigned; // { userId, arm }
survey_submitted; // { userId, phase }
session_started; // { userId }
guide_viewed; // { userId, category }
submission_created; // { userId, submissionId, category }
submission_reviewed; // { userId, submissionId, decision, reasonCode }
submission_audited; // { userId, submissionId, decision }
ecopoints_credited; // { userId, amount, clamped }
challenge_joined; // { userId, challengeId }
challenge_completed; // { userId, challengeId, kind }
reward_redeemed; // { userId, rewardId, cost }
listing_created; // { userId, listingId }
listing_verified; // { userId, listingId, result }
bid_placed; // { userId, listingId, amount }
handover_confirmed; // { userId, listingId, role }
```

- Every event also stores arm, phase, timestamp
- Fixed list. No ad-hoc events

---

## Target User

Campus student who:

- Has a smartphone and uses it daily
- Can do small eco-actions on campus (sort a bottle, upcycle an item)
- May or may not care about the environment already
- Is comfortable with a modern web app

---

## Success Criteria

- Sign-up to first submission in under 5 minutes, unassisted
- Ledger balance always equals sum of entries. Never negative
- Duplicate approvals and concurrent retries never double-credit. Vitest proves it
- Arm is immutable. Capability map blocks every disallowed route server-side
- Every key action writes its research event with arm and phase
- Export contains no names, emails, or raw user ids
- Auction closes within 60 seconds of end time
- No request waits on AI or background work
- p95 page load under 3 s on mobile. p95 API under 1 s
- Rewards labelled demo on every screen that shows them
- Typecheck, lint, Vitest pass in CI
- Runs on free tiers for the whole pilot