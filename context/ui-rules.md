# UI Rules

Concise rules for building EcoMate UI. Values live in `ui-tokens.md`. This file says where and how to use them. The landing page is already built: match its look, never redesign it. For every screen not covered here, derive the layout from the closest pattern below.

---

## Session Protocol

Every session, before writing UI:

1. Read `ui-registry.md`. It holds design decisions made in earlier sessions.
2. Check the registry for an existing component or pattern before creating one.
3. If the registry and this file disagree, this file wins. Record the conflict in the registry.

After building or changing UI, append to `ui-registry.md`:

- Every new shared component (name, path, props, when to use)
- Every new pattern or layout decision this file did not cover
- Every value you had to choose that is not in `ui-tokens.md`

Never leave a design decision unrecorded.

---

## Font

Load DM Sans, Lora and IBM Plex Mono once in the root layout with `next/font/google`.

```typescript
import { DM_Sans, Lora, IBM_Plex_Mono } from "next/font/google";
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ibm-plex-mono" });
```

Apply all three variable classes to `<html>`. If the landing page already loads them, reuse that.

- DM Sans for everything by default.
- Lora only for quotes. Never in nav, forms, buttons, tables.
- IBM Plex Mono only for numbers and codes (`font-mono tabular-nums`). Never in headings or paragraphs.

---

## Layout

- Container: `mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8`
- Narrow pages (forms, log, onboarding, guides, surveys): `max-w-[640px]`, left aligned inside the page, not floating in the middle of a wide screen on `lg`
- Page padding: `py-6 md:py-8`
- Gap between page sections: `gap-6` (24px)
- Page background `bg-background`. Content sits on it directly or in cards
- Mobile first. Design at 375px, then check 768px and 1440px. No horizontal page scroll
- Text content left aligned. Center only landing headings, empty states and auth

---

## App Shell

Same shell for every signed-in page. One `AppShell` component.

**Desktop (`lg`+): collapsible left sidebar**

- `fixed inset-y-0 left-0` is allowed for the sidebar only. Width 240px, collapsed 64px (icons only, tooltip labels). `bg-card border-r border-border`. Content area gets matching left padding
- Top: logo mark 32px (`rounded-lg bg-primary`) + wordmark `text-h3 font-semibold`, collapse button
- Items: `h-10 rounded-lg px-3 gap-3 text-body font-semibold`, 20px icon. Inactive `text-muted-foreground hover:bg-muted hover:text-foreground`. Active `bg-accent text-accent-foreground` pill
- Bottom: user block (avatar 32px, name, "Account and settings", Clerk menu)
- Top bar inside the content area: `h-14 border-b border-border bg-card`, page context on the left, EcoPoints chip (arms with `wallet` capability only), notifications bell on the right
- EcoPoints chip: `h-9 rounded-full bg-accent px-3`, mono number + "EcoPoints", links to Wallet

**Mobile (below `lg`)**

- Sticky header `h-14` with logo, EcoPoints chip, bell, avatar
- Fixed bottom bar: `fixed inset-x-0 bottom-0 z-20 h-16 border-t border-border bg-card pb-[env(safe-area-inset-bottom)]`. The only fixed UI besides the sidebar, dialogs and toasts
- Main content gets `pb-24`
- Item: icon 20px above `text-caption` label, equal width, min tap target 44px. Active: icon in a `bg-accent` pill. Inactive: `text-muted-foreground`

**Items come from capabilities, never from the arm.** Read `capabilities` from `GET /api/me`.

| Order | Item        | Needs capability | Icon       |
| ----- | ----------- | ---------------- | ---------- |
| 1     | Home        | always           | `House`    |
| 2     | Log         | `log`            | `Camera`   |
| 3     | Challenges  | `challenges`     | `Target`   |
| 4     | Auction     | `auction`        | `Gavel`    |
| 5     | Wallet      | `wallet`         | `Wallet`   |
| 6     | Rewards     | `rewards`        | `Gift`     |

- Sidebar shows all allowed items. Bottom nav shows the first 4, plus a "More" item (`Ellipsis`, opens a sheet) when more than 5 are allowed
- Guides and Submissions are not nav items. Reach Guides from Home (guides strip) and Log ("Read the guide" link). Reach Submissions from Home ("See all") and the result card on Log. Routes `/guides` and `/submissions` still exist
- Capability names come from `CAPABILITIES` in `server/config.ts` (guides, log, weekly, wallet, rewards, auction, challenges, personalisation). Never invent one

**Admin**

- Same sidebar pattern. Groups with a caption label: Moderation (Review queue, Appeals) and Operations (Challenges, Study and export). Count badges on Review queue and Appeals from `GET /api/admin/summary`
- Bottom of sidebar: study phase pill (ACTIVE or FOLLOW_UP) and Log out
- Top bar: page title, admin name pill, avatar
- Below `lg`: top header with a menu button that opens the sidebar in a sheet. No bottom bar

---

## Page Header

First element in every page. Left aligned.

```tsx
<div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
  <div className="flex flex-col gap-1">
    <h1 className="text-h2 font-semibold text-foreground">Log an activity</h1>
    <p className="text-body text-muted-foreground">One sentence on what this page is for.</p>
  </div>
  {/* optional primary action */}
</div>
```

One `h1` per page. Page title is `text-h2`. The landing page is the only place for `text-display` and `text-h1`.

---

## Cards

Cards hold individual pieces of content: a submission, a listing, a challenge, a balance. Do not wrap every section in a card.

```
bg-card border border-border rounded-xl p-4 md:p-6 shadow-xs
```

- Card title `text-h3 font-semibold`, body `text-body`, meta `text-caption text-muted-foreground`
- Max three text levels in a card: title, body, meta
- Related rows (ledger, submissions list) live in one card separated by `divide-y divide-border`, not one card per row. Exception: rows with images (listings, challenges) are one card each
- Never colour a card surface. Colour goes in badges, bars and text. One exception: a single featured card per page may use `bg-accent text-accent-foreground`
- Never nest a card inside a card. Use `bg-muted rounded-lg p-3` for inset blocks
- Clickable card: `transition-colors hover:bg-muted/50` and the whole card is one link with a focus ring
- Card grids: `grid grid-cols-1 gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-3`. Stat rows: `grid-cols-2 md:grid-cols-4 gap-4`

---

## Typography Hierarchy

Use the named tokens from `ui-tokens.md`. Never `text-sm`, `text-lg`, `text-2xl`.

- Page title `text-h2` 600. Card title `text-h3` 600. Body `text-body` 400. Labels and buttons `text-body` 600. Meta `text-caption` 500 muted
- Big numbers (balance, proof code) `text-stat font-mono font-semibold`
- Never more than one font weight inside a single element
- No all-caps. No tracked-out eyebrow labels above headings

---

## Badges

- Pill, icon 12px + label. Colours and labels from the Status Mapping in `ui-tokens.md`
- Always use `<StatusBadge kind="submission" value={status} />`. Never hand-built
- No badge for long text, sentences or plain categories. Categories are plain `text-caption text-muted-foreground` with an icon
- The "Demo reward: no real value" label is a warning badge. It appears on every reward card, the redeem dialog and every redemption row

---

## Buttons

- Sizes and variants from `ui-tokens.md`. One primary button per screen section
- Form submit and mobile primary actions use `lg` (44px). On mobile they are `w-full`. On `sm`+ they are `w-auto`
- Button label is a verb plus object: "Submit activity", "Place bid", "Redeem reward". Same action keeps the same wording in the button, the toast and the status
- Link styled as button for navigation. `<button>` for actions
- Destructive actions open a confirm dialog first
- Never full-width buttons on desktop, except inside dialogs and cards on narrow containers

---

## Forms

- One column. `gap-4` between fields. Label above the control, `gap-2`
- Every input has a visible label. Placeholder is an example, never the label
- Validation: React Hook Form + shared zod schema. Error text below the field in `text-danger text-caption` with an `CircleAlert` icon. Also set `aria-invalid`
- Submit button disabled while pending, shows spinner
- Multi-step flows (onboarding): step indicator at top ("Step 2 of 3" + progress bar), one step per screen, Back as ghost button, Next as primary `lg`
- Select, radio, checkbox: shadcn components. 44px tap area
- Server error code → human message from one map (`shared/errorMessages.ts`). Never show the raw code or server text

---

## Lists and Tables

**Mobile and user-facing lists**: card rows. Never a table on mobile for user data.

Row pattern (submissions, ledger, redemptions, notifications):

```
[icon or thumb 40px]  title (text-body font-semibold)           [badge / amount]
                      meta (text-caption muted)
```

**Admin tables** (review queue, appeals, study):

- Container `w-full overflow-x-auto rounded-xl border border-border bg-card`
- Header row: `text-caption font-semibold text-muted-foreground`, sentence case, `px-4 py-3`
- Body: `text-body`, `px-4 py-3`, min row height 48px, `border-t border-border`
- No zebra. Hover `bg-muted/50`. Numbers mono
- Rows that open a detail are fully clickable

Paginate with a "Load more" secondary button. No infinite scroll.

---

## States

Every data component handles all four. Never render a blank area.

**Loading**: skeletons that match the final layout (`bg-muted animate-pulse rounded-lg`). No full-page spinner. Buttons show their own spinner.

**Empty**: icon 24px muted, one sentence of what goes here and how to fill it, one primary button when there is a next action. Centered inside the card, `py-12`.

**Error**: card with `CircleAlert`, one sentence of what went wrong and how to fix it, a "Try again" secondary button. Never apologise, never show codes.

**Pending (polled work)**: Info or Warning badge with spinner icon and a sentence of what is happening and what to expect ("We're checking your photo. This usually takes under a minute."). Polling updates the screen in place. No page reload.

---

## Copy

- Sentence case. Plain verbs. User words, not system words ("Your listing is being checked", never "PENDING_AI")
- Errors say what happened and what to do. Empty states invite an action
- Numbers: EcoPoints integers with thousand separators. Dates and times in Lagos time, relative inside 24 hours ("in 2 hours"), otherwise "12 Dec, 3:40 pm"
- Never promise real value from a reward. Rewards are demo. Cash handover for auction is off the app: say so wherever price or handover shows

---

## Arm Neutrality

The study compares three versions of the same app. The look must not differ between them.

- Arms differ only by which capabilities exist. Same shell, same tokens, same components
- Arm A has no EcoPoints UI at all: no chip, no balance, no points text anywhere
- Never show a locked, greyed or "upgrade" version of a missing feature
- Never show the words "arm", "A", "B", "C", "baseline", "control" or "study group" to a user
- Never write `if (arm === ...)` in a component
- Home, Log and Submissions share one layout. Capability-gated blocks simply don't render

---

## Motion

- Hover and focus: `transition-colors duration-150 ease-out`
- Dialogs and popovers: shadcn defaults
- One celebratory moment: when EcoPoints are credited, the amount in the chip and the toast count up for 300ms, once. Skip it when `prefers-reduced-motion` is set
- No entrance animations on sections, cards or lists. No continuous animation

---

## Screen Patterns

Build every screen from these. Component order is top to bottom on mobile; columns apply from `lg`.

**Landing** (exists): do not change. Header height 56px, container 1120px.

**Onboarding** (`/onboarding`, narrow)
- Step bar → step card → Back / Next
- Steps: consent (scrollable text in `bg-muted` block + required checkbox "I agree"), baseline survey (one question group per step), reward preferences (arms with `rewards` only; chips as checkboxes)
- No app nav until finished (logo only header)

**Home** (`/home`)
- Page title: "Home"
- 1. Weekly challenge card (the one featured `bg-accent` card): title, description, progress bar with "2 of 3 logged", bonus in mono, "Log it" primary button. Always shown except in FOLLOW_UP. Never a second weekly card
- 2. Balance card (`wallet` capability): `text-stat` EcoPoints, held amount in caption, link to Wallet
- 3. Recent submissions (card with divided rows, last 3, "See all")
- 4. Guides strip: 3 guide cards in a row, "See all" to `/guides`
- `lg`: two columns. Left (2/3): challenge, submissions. Right (1/3): balance, guides

**Log activity** (`/log`, narrow)
- Card with: category select → proof code block (`bg-muted`, code in `text-stat font-mono`, copy button, "Expires in mm:ss" timer; request code first) → two photo slots side by side, `grid-cols-2 gap-4`, labels "Wide shot" and "Close-up", dashed `border-input` empty slot with `Camera` icon, tap opens camera/file picker → submit `lg`
- Upload progress inside the slot. Error under the slot
- After submit: replace form with a result card (pending or logged) and a "Log another" button

**My submissions** (`/submissions`)
- Divided-row list: thumb 40px, category, date, status badge, amount credited (capability gated)
- Rejected row shows the reason in `text-caption text-danger` under the title
- Filter: shadcn Tabs (All, Pending, Approved, Rejected). Tabs shown only if the role has statuses to filter

**Wallet** (`/wallet`, `wallet` capability)
- 1. Balance card: spendable `text-stat`, held beneath in caption
- 2. Daily earn meter: progress bar + "40 / 100 EcoPoints today"
- 3. Ledger list: divided rows, icon, title, time, signed amount (mono)

**Rewards** (`/rewards`)
- Card grid, 1:1 image, title, cost in mono, Demo reward badge, "Redeem" button
- Redeem opens a confirm dialog: summary, cost, Demo reward label, Cancel / Redeem

**Challenges** (`/challenges`, `challenges` capability)
- Search input at the top. "Leaderboard" secondary button in the page header
- List: card grid of challenge cards (16:9 thumb, title, sponsor, progress bar with number, join button)
- Detail: locked room until joined (discussion and meetup note hidden, Join button shown). After joining the room opens. Header card (title, description, progress, Join / Joined badge) → members count → comments thread (avatar 32px, name, time, text; composer at bottom, `lg` button)

**Leaderboard** (`/challenges/leaderboard`, `challenges` capability)
- Window label "This week" under the title
- Card with divided rows: rank (mono), avatar 32px, display name, count (mono). Top 10
- Your row pinned below the card when you are outside the top 10 ("You · 14th"), `bg-accent`
- No EcoPoints or balances anywhere. Empty state: "No one is ranked yet. Join a challenge to appear here."

**Display name dialog**
- Shown when an action returns `DISPLAY_NAME_REQUIRED` (join a challenge, first listing), then the action retries
- Two options: "Use my name" (first name + last initial) or "Choose a username" with a text input. Helper "You can only set this once"
- Inline error when the name is taken

**Auction browse** (`/auction`)
- Search input above the filters. Cards show the seller's display name
- Grid of listing cards: 4:3 image, title, current bid mono, time left (mono, warning colour + `Clock` icon under 1 hour), status badge only when not Live
- Primary action "List an item" in the page header

**Auction listing detail** (`/auction/[id]`)
- Mobile: image → title + status → bid panel → description → meetup spot
- `lg`: image and description left (2/3), sticky bid panel right (1/3, `lg:sticky lg:top-20`, not `fixed`)
- Bid panel card: current bid `text-stat`, time left, min next bid caption, amount input + "Place bid" `lg`. Seller view replaces it with listing status and actions
- State blocks replace the bid panel: checking photo, in review, rejected (+ Appeal button), ended, awaiting handover (meetup spot card + two-line confirm checklist "Buyer confirmed / Seller confirmed" + "Confirm handover"), completed, not completed
- Always state: "Payment is arranged between you and the other person outside the app."

**Create listing** (`/auction/new`, narrow)
- Single card form: photo slot, title, description, materials, starting price, meetup spot select, fee summary (`bg-muted` block, cost in mono), "Create listing" `lg`
- On submit: result state card with PENDING_AI badge and polling

**Admin review** (`/admin/review`)
- Desktop: two panes. Left (1/3): queue list rows (thumb, category, age, badge). Right (2/3): detail card with both photos (4:3), proof code check line, category, history, reason code select, Approve (primary) / Reject (destructive) `lg`
- Mobile: queue list, tap opens detail on a new screen
- Audit items use the same pane with an "Audit" tag in neutral badge

**Admin pages** (all): stat cards row from `GET /api/admin/summary` (4 across on `lg`, 2 across below), then the page content

**Admin study** (`/admin/study`)
- Stat cards (arm counts, participants), phase switch with confirm dialog, export button, survey open buttons. Charts use `chart-1` to `chart-5`

---

## Tailwind v4 Note

This project uses Tailwind v4. Tokens are in `app/globals.css` (`:root`, `@theme inline`, `@theme`). No `tailwind.config.ts`. Never define colors in a config file. Add new tokens to `ui-tokens.md` first, then `globals.css`.

---

## Do Nots

- Never use raw Tailwind color classes or hex values
- Never use `text-primary` for text, or white text on `bg-primary`
- Never use `text-sm`, `text-lg`, `text-2xl`. Use the named type tokens
- Never wrap every section in a card or nest cards
- Never add gradients or coloured card surfaces (one `bg-accent` featured card per page is the only exception)
- Never use `position: fixed` except the mobile bottom nav, dialogs and toasts
- Never use a fixed pixel height on images. Set an aspect ratio
- Never build a status pill by hand. Use `StatusBadge`
- Never show raw error codes or server messages
- Never use colour alone to show a status
- Never show EcoPoints, balances or reward UI to a user without the matching capability
- Never display fabricated stats, testimonials, partners or balances as real
- Never present a reward as having real value. The "Demo reward: no real value" label is mandatory
- Never add animation to sections or lists
- Never create a value, component or pattern without recording it in `ui-registry.md`