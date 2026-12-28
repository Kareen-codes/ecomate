# UI Registry

Design decisions made during implementation. Read this at the start of every session. Append after every change. Newest entries at the bottom of each section. If this file conflicts with `ui-rules.md` or `ui-tokens.md`, those files win. Record the conflict under Open Conflicts.

---

## Components

Shared components. Check here before building one.

| Component | Path | Props | Use |
| --------- | ---- | ----- | --- |
| `BrandMark` | `components/landing/BrandMark.tsx` | None | Shared EcoMate wordmark for public landing header and footer |
| `SectionHeading` | `components/landing/SectionHeading.tsx` | `id`, `title`, optional `description`, optional `note` | Centered heading pattern for landing sections |
| `LandingHeader` | `components/landing/LandingHeader.tsx` | None | Public navigation and sign-in/sign-up links |
| `HeroSection` | `components/landing/HeroSection.tsx` | None | Landing hero, featured challenge sample, plant image, and illustrative metric |
| `IntroSection` | `components/landing/IntroSection.tsx` | None | Short centered EcoMate introduction |
| `ArtFeatureSection` | `components/landing/ArtFeatureSection.tsx` | None | Recycled-art feature with local sculpture image and illustrative listing copy |
| `BenefitsSection` | `components/landing/BenefitsSection.tsx` | None | Illustrative metrics and three platform benefit cards |
| `PartnersSection` | `components/landing/PartnersSection.tsx` | None | Illustrative partner-category examples |
| `TestimonialsSection` | `components/landing/TestimonialsSection.tsx` | None | Clearly labeled fictional testimonial examples |
| `FinalCtaSection` | `components/landing/FinalCtaSection.tsx` | None | Bottom sign-up call to action |
| `LandingFooter` | `components/landing/LandingFooter.tsx` | None | Public footer navigation and wordmark |
| `AuthPageShell` | `components/auth/AuthPageShell.tsx` | `children` | Shared local Clerk auth-page wrapper with a Clerk-card skeleton fallback |
| `ProtectedPageLoading` | `components/auth/ProtectedPageLoading.tsx` | `kind` (`user`, `admin-content`, or `onboarding`) | Shell-, admin-content-, or onboarding-shaped loading fallback |
| `AppShell` | `components/layout/AppShell.tsx` | `children` | USER workspace shell with capability-driven navigation, responsive sidebar/bottom nav, EcoPoints, and notifications |
| `AdminShell` | `components/admin/AdminShell.tsx` | `children` | ADMIN workspace shell with grouped navigation, review/appeal badges, study phase, and sign-out |
| `ShellLoading` | `components/layout/ShellLoading.tsx` | `kind` (`user` or `admin`), optional `children` | Responsive shell and page skeleton while profile or admin-summary data loads |
| `DelayedLoadingStatus` | `components/shared/DelayedLoadingStatus.tsx` | `label`, optional `longWaitMessage` | Centered 48px EcoMate-green spinner in the loading container; visible reassurance appears only after six seconds |
| `OnboardingFlow` | `components/onboarding/OnboardingFlow.tsx` | `initialCapabilities`, `initialHasConsent` | Logo-only standalone flow with dynamic dot progress, baseline survey, and capability-gated reward preferences |
| `SurveyFlow` | `components/surveys/SurveyFlow.tsx` | `phase` (`END` or `FOLLOW_UP`) | Two-stage due survey inside `AppShell`, using the shared question groups and onboarding-themed controls |
| `SurveyQuestionGroups` | `components/surveys/SurveyQuestions.tsx` | `answers`, `onAnswer` | Accessible attitude and knowledge radio groups derived from shared survey content |
| `RecoveryPage` | `components/shared/RecoveryPage.tsx` | `icon`, `label`, `title`, `description` | Shared plain-language error/recovery layout for not-found and rate-limit screens |
| `BackButton` | `components/shared/BackButton.tsx` | None | Returns to the previous browser page, with Home as the no-history fallback |
| `PageHeader` | `components/shared/PageHeader.tsx` | `title`, optional `description`, optional `action` | Responsive page title, supporting copy, and optional action |
| `EmptyState` | `components/shared/EmptyState.tsx` | `icon`, `title`, `description`, optional `action` | Centered empty content with optional next step |
| `ErrorState` | `components/shared/ErrorState.tsx` | `description`, `onRetry` | Recoverable error panel with retry action |
| `StatusBadge` | `components/shared/StatusBadge.tsx` | Discriminated `kind` and `value` | Semantic status mapping for submissions, listings, appeals, challenges, and study phase |
| `EcoPointsAmount` | `components/shared/EcoPointsAmount.tsx` | `amount`, optional `size`, optional `className` | Locale-formatted EcoPoints amount with tabular monospace figures |
| `DemoRewardBadge` | `components/shared/DemoRewardBadge.tsx` | None | Clearly labels simulated rewards as having no real value |
| `ListRow` | `components/shared/ListRow.tsx` | `icon`, `title`, optional `meta`, `trailing`, `href`, `className` | Reusable bordered list row with optional link behavior |
| `Button` | `components/ui/button.tsx` | `variant`, `size` | Shared action styles with pointer cursor, a scoped onboarding variant, and disabled treatment |
| `Input` | `components/ui/input.tsx` | Native input props | 44px themed text and file input |
| `Textarea` | `components/ui/textarea.tsx` | Native textarea props | Themed multiline input with 112px minimum height |
| `Select` family | `components/ui/select.tsx` | Base UI select props | Select root, trigger, popup, item, and related primitives |
| `Checkbox` | `components/ui/checkbox.tsx` | Base UI checkbox props | Themed checkbox with an accessible 44px hit area |
| `RadioGroup` family | `components/ui/radio-group.tsx` | Base UI radio props | Themed radio group and items with accessible hit areas |
| `Label` | `components/ui/label.tsx` | Native label props | Shared form label typography |
| `Dialog` family | `components/ui/dialog.tsx` | Base UI dialog props | Modal root, content, overlay, title, and description |
| `Sheet` family | `components/ui/sheet.tsx` | Base UI dialog props | Responsive side panel built on the dialog primitive |
| `DropdownMenu` family | `components/ui/dropdown-menu.tsx` | Base UI menu props | Themed menu, item, submenu, and selection primitives |
| `Popover` family | `components/ui/popover.tsx` | Base UI popover props | Anchored floating content and headings |
| `Tabs` family | `components/ui/tabs.tsx` | Base UI tabs props | Themed tab list, triggers, and panels |
| `Progress` family | `components/ui/progress.tsx` | `value` and Base UI props | Success-colored progress track, label, and value |
| `Skeleton` | `components/ui/skeleton.tsx` | Native div props | Muted loading placeholder |
| `Toaster` | `components/ui/sonner.tsx` | Sonner props | Global themed toast surface rendered by `Providers` |
| `Table` family | `components/ui/table.tsx` | Native table props | Responsive table and semantic header, row, cell, and caption parts |
| `Avatar` family | `components/ui/avatar.tsx` | Base UI avatar props | Avatar, fallback, badge, and group primitives |
| `GuideCategoryCard` | `components/guides/GuideCategoryCard.tsx` | `id`, `name`, `summary` | Full-card link with a presentation-only material icon and persisted summary |
| `GuideCategoryGrid` | `components/guides/GuideCategoryGrid.tsx` | `categories` | Responsive guide cards with a shared empty state |
| `GuideReader` | `components/guides/GuideReader.tsx` | `categoryId`, `category`, `guide` | Narrow guide content with semantic steps/lists and a Log action |
| `GuideViewedTracker` | `components/guides/GuideViewedTracker.tsx` | `categoryId` | Visually silent one-time guide-view event tracker |
| `HomeDashboard` | `components/home/HomeDashboard.tsx` | `balance`, `canViewChallenges`, `categories`, `displayName` | Home overview with the meditating mascot, truthful challenge state, EP balance, rotating tip, guides, and activity empty state |
| `RotatingHomeTip` | `components/home/RotatingHomeTip.tsx` | None | Accessible shared recycling tip that changes at each 30-minute window, with a manual Next tip control and visible rotation schedule |
| `LogActivityForm` | `components/log/LogActivityForm.tsx` | `categories`, `initialCategoryId`, `initialTemplateId`, `unavailableTemplateRequested`, `weekly` | Protected submission form with real categories, proof/photo controls, optional current-week link, and success/error states |
| `LogActivityResult` | `components/log/LogActivityResult.tsx` | `categoryName`, `onLogAnother`, `result` | Participant-safe saved result with status, any returned credit, and a reset action |
| `PhotoSlot` | `components/log/PhotoSlot.tsx` | `id`, `label`, `onFileIdChange`, optional `state` | Wide/close-up private upload with local preview and empty, uploading, and error presentation states |
| `ProofCodeBlock` | `components/log/ProofCodeBlock.tsx` | `code`, `error`, `isLoading`, `onRetry`, `secondsRemaining` | Muted server-issued one-time proof code panel with copy action and countdown |
| `CountdownTimer` | `components/log/CountdownTimer.tsx` | `initialSeconds` | Accessible mm:ss countdown that announces expiry without announcing each tick |
| `WalletDashboard` | `components/wallet/WalletDashboard.tsx` | None | Shared-cache wallet summary, daily cap meter, and protected ledger history |
| `WalletLedgerList` | `components/wallet/WalletLedgerList.tsx` | `entries`, `hasNextPage`, `isFetchingNextPage`, `isFetchNextPageError`, `onLoadMore` | Divided EcoPoints activity rows with signed amounts and cursor paging |
| `SubmissionsDashboard` | `components/submissions/SubmissionsDashboard.tsx` | None | Owner-scoped status tabs, counts, pending-aware polling, and Log action |
| `SubmissionList` | `components/submissions/SubmissionList.tsx` | `entries`, `isFiltered`, paging and retry state | Divided submission rows with empty and load-more states |
| `SubmissionRow` | `components/submissions/SubmissionRow.tsx` | `entry` | Signed WIDE thumbnail, category/date/context, safe reason, optional EcoPoints, and status badge |

Planned (build once, reuse everywhere): `StepBar`.

---

## Patterns

Layout or interaction decisions not covered in `ui-rules.md`.

| Date | Screen or area | Decision | Reason |
| ---- | -------------- | -------- | ------ |
| 2026-12-14 | `/` landing page | Match the screenshot’s section order and hierarchy responsively; use `max-w-[1120px]` containers and semantic theme utilities. | Preserve the selected visual reference while following `ui-rules.md` and mobile-first layout standards. |
| 2026-12-14 | `/` landing page | Label all sample metrics, challenge points, partner categories, listings, and testimonials as illustrative. | Avoid implying unverified activity, partnerships, or member feedback is real. |
| 2026-12-14 | `/` landing page | Use `/flower-pot.jpg` in the hero and `/handcrafted-sculpture.jpg` in the recycled-art feature. | Reuse the supplied local assets without introducing a third-party image service. |
| 2026-12-14 | `/` landing page | Describe challenge submissions as wide and close-up proof photos with a proof code, rather than video uploads. | Match the documented submission model in `context/detailed-architecture/data-model.md`. |
| 2026-12-14 | `/` landing page | Keep sign-in and sign-up actions as links to their EcoMate routes; implement authentication on the dedicated pages. | Keep the public landing page independent from the auth UI. |
| 2026-12-14 | Authentication routes | Use Clerk catch-all pages at `/sign-in/[[...sign-in]]` and `/sign-up/[[...sign-up]]` with `Suspense` boundaries. | Keep Clerk's prebuilt flow on EcoMate URLs and support nested auth steps with Cache Components. |
| 2026-12-14 | Protected routes | Guard `/onboarding` and `/home` in their page components with `auth.protect()` and an explicit `/sign-in` unauthenticated destination. | Route-level protection remains effective independently of Proxy matching. |
| 2026-12-14 | Authentication redirects | Send sign-ins and sign-ups to `/onboarding`; redirect completed members from there to `/home`, and redirect incomplete direct `/home` requests back to `/onboarding`. | The persisted `users.onboarded_at` state makes returning-member behavior survive sign-out and blocks URL bypasses. |
| 2026-12-14 | Onboarding flow | Persist consent and arm assignment first, then save baseline responses and `onboarded_at` atomically; show reward preferences only when returned capabilities include `personalisation`. | Keep completion state and capability decisions server-owned and resumable after consent. |
| 2026-12-17 | Shared UI primitives | Use Base UI-backed shadcn primitives in `components/ui/`, with project tokens for color, typography, focus, and control sizing. | Keep reusable form, menu, dialog, table, and feedback patterns consistent across future screens. |
| 2026-12-17 | USER app shell | At `lg` and above, use a collapsible 240px/64px sidebar; below `lg`, use a sticky header, capability-based bottom navigation, and a More sheet when navigation overflows. | Keep the responsive navigation tied to the real `/api/me` capability response. |
| 2026-12-17 | ADMIN app shell | Group routes under Moderation and Operations, use server summary counts for badges, show the study phase and sign-out, and open navigation in a mobile sheet. | Keep admin operations distinct and make pending work visible without trusting client role data. |
| 2026-12-17 | Shell states | Render a shared responsive skeleton while profile/summary data loads, and a retryable error state when a request fails. | Keep protected layouts understandable during `/api/me` and admin-summary loading or failure. |
| 2026-12-21 | Profile query cache | Keep `/api/me` fresh for 15 seconds and retain existing mutation invalidations; server page guards remain authoritative. | Reuse the cached member profile during quick route transitions without weakening access checks. |
| 2026-12-22 | Onboarding visual direction | Use the supplied mint canvas, white work area, dark ink, bright-green progress, and deeper-green actions through scoped tokens. | Keep onboarding and shared survey controls faithful to the reference without changing EcoMate's global theme; retain the logo-only header and omit the hamburger. |
| 2026-12-22 | Loading feedback | Shape skeletons like the USER/ADMIN shell, onboarding workspace, or Clerk auth card; center a 48px `Loader2` over the loading container, stop its spin for reduced-motion preferences, and show no visible copy until six seconds have elapsed. | Make page-load activity immediately visible while respecting motion preferences and avoiding unnecessary text during normal waits. |
| 2026-12-22 | Interactive controls | Use `cursor-pointer` on shared buttons and USER/ADMIN navigation links; keep disabled buttons non-interactive and selectable card labels pointer-enabled. | Make actionable controls and card-like choices visually identifiable on hover. |
| 2026-12-23 | Motion and action contrast | Use `motion-reduce:animate-none` on the loading spinner and `motion-reduce:transition-none` on shared buttons; use an opaque, darker semantic onboarding action hover token. | Respect reduced-motion settings and preserve white action-label contrast on hover. |
| 2026-12-23 | Guide category cards | Use one full-card `/guides/{categoryId}` link with a semantic icon, persisted title/summary, `hover:bg-muted/50`, and a visible focus ring; disable transitions under reduced motion and gate arrow movement with `motion-safe`. | Keep every category card clearly clickable and keyboard accessible without adding category presentation data to the database. |
| 2026-12-23 | Guide reader | Keep detail content in a narrow, left-aligned reading column; render steps and both explicit sorting lists with semantic headings, and style the activity CTA with shared button variants. | Support focused reading and preserve the category UUID in the later Log route. |
| 2026-12-23 | Home dashboard | Use a single accent challenge panel, show the balance only with wallet capability, and pair recent-activity empty state with a compact guide list. | Preserve the supplied dashboard hierarchy without presenting unavailable personal metrics as real. |
| 2026-12-23 | Home dashboard refinement | Use a white challenge feature card with the supplied meditating mascot, retain honest unavailable-challenge copy, and show only the real member balance as `EP` with a warning-token leaf. Add a recycling-tip panel that selects a shared tip per 30-minute window, preserves its counter and schedule, and offers a manual Next tip action. Home wallet/guide links disable transitions for reduced motion and gate arrow movement with `motion-safe`. | Better match the supplied dashboard while respecting the earlier decision not to invent challenge, activity, submission, or impact metrics. |
| 2026-12-23 | Collapsed USER sidebar header | Reduce the brand mark and toggle to 24px/28px and tighten header padding only while collapsed. | Keep both controls inside the fixed 64px rail so the expand arrow no longer overlaps the logo. |
| 2026-12-23 | USER sidebar footer | Keep navigation links fixed-size in an independently scrollable sidebar region; pin the profile and a visible Log out action below it. | Prevent short viewports from compressing navigation and keep account actions reachable at the shell bottom. |
| 2026-12-23 | Wallet and Challenges placeholders | Use the shared light AppShell, page header, and empty-state card behind the existing wallet/challenges capability guards. | Provide valid destinations for Home links without implementing the later feature workflows. |
| 2026-12-23 | `/log` activity flow | Use real activity categories and preserve the guide UUID in `/log?category={id}`; keep code, challenge, photos, and results as explicit previews. | The guide entry point remains useful while feature 10 avoids upload and save logic scheduled for later features. |
| 2026-12-23 | `/log` result state | Pass the mock result from server-owned capabilities; `challenges` maps to Pending review and other capability sets map to Logged. | Match the roadmap’s arm outcomes without arm checks in client components or exposing study-arm labels. |
| 2026-12-23 | `/log` photo and challenge previews | Select photos locally only, render the upload/error states from `PhotoSlot` presentation props, and label the weekly template as an example. | Prepare reusable UI for feature 11 without uploading files, recording challenge progress, or claiming the preview was saved. |
| 2026-12-24 | `/wallet` | Keep one spendable-balance focal panel, then the daily cap meter, then one divided transaction list; display held points as auction-bid reserves and show zero-credit rows without a positive sign. | Preserve the documented hierarchy and explain the ledger without implying that Feature 12 implements bidding or settlement workflows. |

---

## Theme Tokens

Tailwind theme tokens added or overridden in `app/globals.css`.

| Date | Token(s) | Value(s) | Generated Tailwind classes |
| ---- | ------- | -------- | --------------------------- |
| 2026-12-14 | `--font-family-sans`, `--font-family-serif`, `--font-family-mono` | `var(--font-dm-sans), "DM Sans", sans-serif`; `var(--font-lora), Lora, serif`; `var(--font-ibm-plex-mono), "IBM Plex Mono", monospace` | `font-sans`, `font-serif`, `font-mono` (existing aliases, newly mapped) |
| 2026-12-14 | `--primary-foreground`, `--destructive`, `--ring` | `oklch(0.22 0.04 150)`; `oklch(0.58 0.21 26)`; `oklch(0.596 0.1274 163.2255)` | Existing semantic utilities, including `text-primary-foreground`, `bg-destructive`, and `ring-ring`, use the overridden values |
| 2026-12-14 | `--success`, `--success-subtle`, `--warning`, `--warning-subtle`, `--info`, `--info-subtle`, `--danger`, `--danger-subtle` | `oklch(0.46 0.10 163)`; `oklch(0.9505 0.0507 163.05)`; `oklch(0.48 0.10 70)`; `oklch(0.96 0.06 90)`; `oklch(0.47 0.15 255)`; `oklch(0.95 0.03 245)`; `oklch(0.50 0.19 26)`; `oklch(0.96 0.03 25)` | `bg-*`, `text-*`, `border-*`, and `ring-*` utilities for each color token, including `bg-success-subtle` and `text-danger` |
| 2026-12-14 | `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-body-lg`, `--text-body`, `--text-caption`, `--text-stat` | `display: clamp(1.75rem, 1.25rem + 2vw, 2.25rem)/1.22; h1: clamp(1.5rem, 1.2rem + 1.2vw, 1.875rem)/1.2; h2: clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)/1.25; h3: clamp(1rem, 0.95rem + 0.25vw, 1.125rem)/1.3; body-lg: 1rem/1.5; body: 0.875rem/1.5; caption: 0.75rem/1.35; stat: clamp(1.75rem, 1.25rem + 2vw, 2.25rem)/1.2; display letter-spacing: -0.01em` | `text-display`, `text-h1`, `text-h2`, `text-h3`, `text-body-lg`, `text-body`, `text-caption`, `text-stat` |
| 2026-12-22 | Onboarding-scoped color tokens | `#EDF4F0` canvas; `#FFFFFF` surface; `#161F19` ink; `#505652` muted text; `#D1E1D7` panel/option borders; `#2A8627` action; `color-mix(in srgb, var(--onboarding-action) 90%, var(--onboarding-ink))` action hover; `#FFFFFF` action foreground; `#E8F0EB` disabled action; `#ADB7B0` disabled text; `#45C740` active progress; `#DADBDA` inactive progress | `bg-onboarding-canvas`, `bg-onboarding-surface`, `text-onboarding-ink`, `text-onboarding-muted`, `border-onboarding-panel-border`, `border-onboarding-option-border`, `bg-onboarding-action`, `hover:bg-onboarding-action-hover`, `text-onboarding-action-foreground`, `bg-onboarding-disabled`, `text-onboarding-disabled-foreground`, `bg-onboarding-progress`, `bg-onboarding-progress-track`; action also generates `border-*`, `text-*`, `ring-*`, and `accent-*` utilities |

---

## Added Values

Any value used that is not in `ui-tokens.md`. Also add it to `ui-tokens.md`.

| Date | Value | Where used | Why |
| ---- | ----- | ---------- | --- |
|      |       |            |     |

---

## Screens Built

| Route | Status (built / partial) | Notes |
| ----- | ------------------------ | ----- |
| `/` (landing) | built | Responsive screenshot-inspired public page; all sample metrics, partner categories, and testimonials are labeled illustrative. Auth links target EcoMate's sign-in and sign-up routes. |
| `/sign-in/[[...sign-in]]` | built | Clerk prebuilt sign-in stays on EcoMate's URL; authenticated USERs route by persisted onboarding state and ADMINs go to `/admin`. Requires Clerk keys and a migrated database. |
| `/sign-up/[[...sign-up]]` | built | New accounts and existing-account fallback enter the onboarding status resolver. Requires Clerk keys and a migrated database. |
| `/onboarding` | built | Protected USER flow; persists consent, survey answers, and optional capability-gated reward preferences. Uses the inspiration-matched mint canvas, near-full-width white workspace, logo-only header, dynamic dot progress, stage back arrow, and three-column answer tiles; copy remains placeholder pending approval. |
| `/survey/[phase]` | built | Protected USER route; renders only the matching due END/FOLLOW_UP survey in the shared onboarding frame and palette, then redirects closed or completed phases to `/home`. Database-backed phase gating and survey writes are verified on the test database. |
| Unmatched URLs | built | Root `app/not-found.tsx` shows a friendly not-found message and history-aware Back action. |
| `/rate-limited` | built | Frontend-only recovery screen; ready for a future rate-limit redirect, not yet connected to Arcjet. |
| `/home` | partial | Protected and only renders for onboarded USERs; wrapped in the responsive USER shell. Full home feature remains planned; authenticated viewport verification is pending. |
| `/guides` | built | Protected active-category grid with persisted summaries and presentation-only category icons. |
| `/guides/[category]` | built | Protected narrow guide reader with steps, inclusion/exclusion lists, common mistakes, category-specific Log link, and one view event. |
| `/log` | built | Protected feature-10 UI; category selector uses live records and guide deep links, while code, challenge, photo-upload, and result behavior remain clearly marked previews with no upload or persistence. |
| `/wallet` | partial | Protected wallet dashboard, shared balance chip, and cursor-paged ledger UI are implemented; Neon ledger invariants still need verification against a working test branch. |
| `/admin` | partial | The page performs its ADMIN check inside a route-level Suspense boundary and renders inside the responsive ADMIN shell; operations pages remain planned and authenticated viewport verification is pending. |

---

## Open Conflicts

Anything where code, `ui-rules.md` and `ui-tokens.md` disagree.

- _none_

---

## Imprinted Patterns

### Landing Page Components

Files: `components/landing/*.tsx`

Last updated: 2026-12-14

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-background`, `bg-card`; the art feature uses the single `bg-accent` featured surface |
| Border | `border border-border` for cards; `border-y` or `border-b border-border` for section divisions |
| Border radius | `rounded-lg` for controls and icon tiles; `rounded-xl` for content cards |
| Text — primary | `text-foreground` |
| Text — secondary | `text-muted-foreground` |
| Text sizes | `text-display`, `text-h2`/`text-h3`, `text-body`, `text-caption`, `text-stat` |
| Spacing | Content container `mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8`; sections use `py-10 sm:py-12` or larger for the hero |
| Hover state | `transition-colors duration-150 ease-out hover:text-foreground` or `hover:bg-muted`; keyboard focus uses `focus-visible:outline-ring` |
| Shadow | `shadow-sm` on cards |
| Accent usage | Semantic `bg-primary` for primary links; `bg-success-subtle`, `bg-warning-subtle`, and `bg-info-subtle` for illustrative icon/label surfaces |

**Pattern notes:** Use the same centered max-width container and semantic token classes across public sections. Keep content cards on `bg-card`/`bg-background`, reserve the single accent surface for the featured art section, and provide visible explanatory copy anywhere sample claims appear. The `DM Sans`, `Lora`, and `IBM Plex Mono` font variables are now loaded in `app/layout.tsx`.

### Authentication Page Components

Files: `components/auth/*.tsx`

Last updated: 2026-12-21

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-background` |
| Border | None on page shells; Clerk controls its form surfaces |
| Border radius | Managed by Clerk prebuilt components |
| Text — primary | `text-foreground` for protected-page headings |
| Text — secondary | `text-muted-foreground` for loading status |
| Text sizes | `text-h1` for protected page titles; `text-body` for status copy |
| Spacing | Auth shell `px-4 py-10 sm:py-12`; protected content `px-4 py-10` |
| Hover state | Clerk-managed controls |
| Shadow | Clerk-managed auth form surfaces |
| Accent usage | Theme tokens only; default Clerk appearance remains unchanged |

**Pattern notes:** Keep sign-in and sign-up UI inside EcoMate's catch-all App Router pages. Wrap prebuilt components in `Suspense`; authenticated sign-in requests resolve from the database-backed role and onboarding status, and protected page role mismatches route to the matching USER or ADMIN workspace rather than the public landing page. Each protected page calls `auth.protect()` and has a local `loading.tsx` boundary for Cache Components.

### Onboarding Flow

Files: `components/onboarding/OnboardingFlow.tsx`, `components/surveys/SurveyQuestions.tsx`, `components/ui/button.tsx`, `components/auth/ProtectedPageLoading.tsx`, `hooks/useOnboardingActions.ts`

Last updated: 2026-12-22

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-onboarding-canvas` page; `bg-onboarding-surface` workspace and choice tiles |
| Border | `border-onboarding-panel-border` workspace; `border-onboarding-option-border` choices |
| Border radius | `rounded-2xl` workspace; `rounded-lg` choice tiles |
| Text — primary | `text-onboarding-ink` |
| Text — secondary | `text-onboarding-muted`; errors use `text-danger` |
| Text sizes | `text-display` for the current stage title, `text-body` for instructions/questions, `text-caption` for progress and placeholder notes |
| Spacing | Full-width workspace; `max-w-[1230px]` wordmark; `max-w-[1060px]` back-arrow/content row; `max-w-[840px]` progress and form content; `max-w-[1120px]` footer action |
| Hover and focus | Primary action uses opaque `hover:bg-onboarding-action-hover` to retain white-label contrast; choices use `hover:bg-onboarding-canvas`, `has-[:checked]:border-onboarding-action`, and `has-[:focus-visible]:ring-2` |
| Shadow | `shadow-sm` on the workspace |
| Accent usage | `bg-onboarding-progress` for the active dot; `bg-onboarding-action` for the primary button; disabled actions use `bg-onboarding-disabled`; native controls use `accent-onboarding-action` |

**Pattern notes:** Keep EcoMate's logo and wordmark at the top-left with no hamburger on the standalone onboarding route. Its main panel spans the available viewport width; content aligns beside a back arrow, and the footer action sits at the right edge. The primary action uses the darker opaque hover token with white text, while disabled styling remains distinct. The dot count and `aria-valuenow`/`aria-valuemax` follow visible steps when consent or reward preferences are omitted. Use accessible native radio/checkbox controls and shared survey-content/Zod definitions; attitude scales use five columns on desktop, while knowledge and reward tiles use three. Client requests use TanStack mutations and invalidate `meQueryKey`. The reward step is driven by server-returned capabilities, never an arm value in the component. Consent and survey copy remains placeholder until approved.

### End and Follow-up Survey Flow

Files: `components/surveys/SurveyFlow.tsx`, `components/surveys/SurveyQuestions.tsx`, `hooks/useSurveyActions.ts`, `app/survey/[phase]/page.tsx`

Last updated: 2026-12-22

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `AppShell` page background; `bg-onboarding-surface` narrow survey panel and choice tiles |
| Border | `border-onboarding-panel-border` workspace; `border-onboarding-option-border` choices |
| Border radius | `rounded-2xl` workspace; `rounded-lg` response options |
| Text — primary | `text-onboarding-ink` |
| Text — secondary | `text-onboarding-muted`; errors use `text-danger` |
| Text sizes | `text-display` for the current stage title, `text-body` for questions, `text-caption` for progress and placeholder notes |
| Spacing | Narrow `max-w-[840px]` survey page inside `AppShell`; answer tiles use `max-w-[760px]` |
| Hover and focus | `hover:bg-onboarding-canvas`, `has-[:checked]:border-onboarding-action`, `has-[:focus-visible]:ring-2` |
| Shadow | `shadow-sm` on the workspace |
| Accent usage | `bg-onboarding-progress` for the active dot; `bg-onboarding-action` for the primary button; disabled actions use `bg-onboarding-disabled`; native controls use `accent-onboarding-action` |

**Pattern notes:** Reuse the onboarding dot progress, attitude/knowledge question groups, scoped palette, and action variant while keeping the route within `AppShell`. The server page admits only an onboarded USER with the exact due phase; successful submission invalidates `meQueryKey` and returns to `/home`. Questionnaire IDs and options always come from `shared/content/surveys.ts`.

### shadcn/ui Base UI Primitives

Files: `components/ui/*.tsx`

Last updated: 2026-12-17

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-card` for controls, `bg-popover` for floating surfaces, `bg-muted` for inset/loading surfaces |
| Border | `border-input` on controls; `border border-border` on popovers and dialogs |
| Border radius | `rounded-lg` for controls and menus; `rounded-xl` for dialogs; `rounded-full` for avatars and progress |
| Text — primary | `text-foreground`; actions use `text-primary-foreground` on `bg-primary` |
| Text — secondary | `text-muted-foreground` |
| Text sizes | `text-body`, `text-caption`, and `text-h3`; form labels and buttons use `font-semibold` |
| Spacing | Inputs/selects `h-11 px-3`; textareas `min-h-28`; buttons `h-8`, `h-10`, or `h-11`; shared interior gap `gap-2` |
| Hover and focus | `hover:bg-primary/90` for primary actions; `hover:bg-muted` for secondary/ghost; `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background` |
| Shadow | `shadow-xs` for popovers and dialogs |
| Accent usage | `bg-primary` for actions and checked controls; `bg-success` for progress fill |

**Pattern notes:** Keep generated primitive colors semantic and avoid palette utilities. Input and select controls are 44px tall; checkbox and radio hit areas are at least 44px. Keep query state in TanStack Query under `app/providers.tsx`, and render the global toast surface through the shared provider.

### Application Shells

Files: `components/layout/AppShell.tsx`, `components/admin/AdminShell.tsx`, `components/layout/ShellLoading.tsx`, `components/shared/*.tsx`, `hooks/useMe.ts`, `hooks/useSessionStart.ts`, `hooks/usePostHogIdentity.ts`, `instrumentation-client.ts`, `server/lib/posthog.ts`, `server/lib/requestContext.ts`, `app/api/events/route.ts`

Last updated: 2026-12-21

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-background` workspace with `bg-card` sidebar and header surfaces |
| Border | `border-border` separates sidebar, top bar, and list content |
| Desktop navigation | `lg` breakpoint; 240px expanded sidebar and 64px collapsed sidebar |
| Mobile navigation | Sticky header; USER bottom navigation and More sheet; ADMIN navigation sheet |
| Data and access | `useMe` reads real `/api/me`; USER links follow server-provided capabilities, and ADMIN pages use the server-side role guard |
| Session event | `useSessionStart` sends the allowlisted `session_started` event to `POST /api/events` once per browser tab session for an onboarded USER |
| PostHog identity | USER identity uses only the server-provided 12-hex HMAC pseudonym; ADMIN is never identified, and shell cleanup resets identity |
| Event mirroring | Validated events are transactionally stored and mirrored after successful handlers via Next.js `after()`; browser autocapture and pageviews are disabled |
| States | `ShellLoading` skeleton while data is pending; `ErrorState` with retry for request failures |
| Focus | Visible semantic `ring-ring` outline with background offset for interactive navigation |

**Pattern notes:** Do not source roles or capabilities from client-controlled state. Server-side page guards are authoritative; client shell loading, error, and role-mismatch states must keep the guarded `{children}` in the render tree for Next.js instant-navigation validation. `AppShell` requires a USER profile; `AdminShell` requires an ADMIN profile and admin-summary response. The PostHog client initializes with autocapture/pageviews disabled; server mirroring uses the HMAC pseudonym as `distinctId` and never includes raw Clerk IDs or personal information. SSR component tests cover both role branches, empty/loading/error states, capability navigation, summary badges, and responsive classes. Authenticated browser verification at 375px/1440px and live PostHog delivery remain pending a test database and signed-in sessions; see the Step 5 status in `progress-tracker.md`.

### Recovery Screens

Files: `components/shared/RecoveryPage.tsx`, `components/shared/BackButton.tsx`, `app/not-found.tsx`, `app/rate-limited/page.tsx`

Last updated: 2026-12-21

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-background`; status icon uses `bg-info-subtle` or `bg-warning-subtle` |
| Border | `border-border` on status icon and Home link |
| Border radius | `rounded-full` status icon; `rounded-lg` links and buttons |
| Text — primary | `text-foreground` |
| Text — secondary | `text-muted-foreground`; status label uses `text-info` or `text-warning` |
| Text sizes | `text-display` heading, `text-body-lg` explanation, `text-caption` label |
| Spacing | Shared `max-w-[1120px]` page container; centered `max-w-[560px]` recovery content |
| Hover and focus | `hover:bg-muted`; visible `focus-visible:outline-ring` |
| Shadow | None |
| Accent usage | Status icon and label use semantic `info` or `warning` tokens to match the recovery state |

**Pattern notes:** Keep recovery copy non-technical and give one clear explanation. The Back button uses browser history when available and replaces the route with `/` when there is no previous entry; the Home link remains available as a predictable alternative. `/rate-limited` is only a frontend destination until server-side rate limiting is implemented.

### Loading States

Files: `components/layout/ShellLoading.tsx`, `components/auth/ProtectedPageLoading.tsx`, `components/auth/AuthPageShell.tsx`, `components/shared/DelayedLoadingStatus.tsx`

Last updated: 2026-12-22

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-background` for shell/auth; onboarding uses `bg-onboarding-canvas` and `bg-onboarding-surface` |
| Border | `border-border` around card-shaped placeholders |
| Border radius | `rounded-2xl` for the onboarding workspace; `rounded-xl` for content cards; `rounded-full` for pill placeholders |
| Text — primary | Existing page headings remain visible where useful; placeholders use the shared `Skeleton` primitive |
| Text — secondary | `text-muted-foreground` for delayed loading reassurance |
| Text sizes | `text-body` for the status line |
| Spacing | Match the target USER/ADMIN shell, full-width onboarding workspace, or centered Clerk card; place the loader with `absolute inset-0` and `items-center justify-center` |
| Hover state | None |
| Shadow | `shadow-xs` on card-shaped placeholders |
| Accent usage | `Loader2` uses `text-primary`, `size-12`, and `animate-spin` with `motion-reduce:animate-none`; it appears immediately |

**Pattern notes:** Center a clearly visible 48px spinner over the active loading container from the first render and disable its animation for reduced-motion preferences; do not show visible status text until the six-second threshold, when reassuring copy appears beneath it. Keep the initial status label available to assistive technology. Skeletons are decorative (`aria-hidden`) while the loading region uses `aria-busy`. USER loading includes its mobile bottom-navigation silhouette. ADMIN page-content fallback must not add another shell inside `AdminShell`; the standalone onboarding fallback matches its mint canvas, full-width white workspace, logo-only header, and dot progress. Survey loading uses the USER shell because the survey page is nested in `AppShell`. `useMe` has a 15-second stale window; continue invalidating it after mutations and retain server-side guards as the authorization source of truth.

### Guide Category Browse

Files: `components/guides/GuideCategoryCard.tsx`, `components/guides/GuideCategoryGrid.tsx`, `app/guides/page.tsx`

Last updated: 2026-12-24

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-card`; icon tile uses `bg-accent text-accent-foreground` |
| Border | `border border-border` |
| Border radius | `rounded-xl` cards; `rounded-lg` icon tile |
| Text — primary | `text-foreground`, `text-primary` for the link cue |
| Text — secondary | `text-muted-foreground` |
| Text sizes | `text-h3`, `text-body` |
| Spacing | Card `gap-4 p-4 md:p-6`; icon tile `p-3`; responsive grid uses `gap-4 md:gap-6` |
| Hover and focus | `transition-colors motion-reduce:transition-none hover:bg-muted/50`; visible `focus-visible:ring-2 focus-visible:ring-ring` with background offset; arrow uses `motion-safe:group-hover:translate-x-0.5` |
| Shadow | `shadow-xs` |
| Accent usage | Material icon tile only; icons remain decorative and mapped in UI code |

**Pattern notes:** Keep the entire category card as one link to its UUID route. Use semantic tokens, a named icon mapping for seeded categories, and the shared `EmptyState` inside a bordered card when the active-category list is empty; do not expose category point values. Disable transitions for reduced-motion preferences and gate arrow translation with `motion-safe`.

### Guide Reader and View Tracking

Files: `components/guides/GuideReader.tsx`, `components/guides/GuideViewedTracker.tsx`, `hooks/useGuideViewed.ts`, `app/guides/[category]/page.tsx`

Last updated: 2026-12-24

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-card` reader surface; `bg-muted` inset for common mistakes |
| Border | `border border-border` around the reader; `border-t border-border` between guide sections |
| Border radius | `rounded-xl` reader; `rounded-lg` inset |
| Text — primary | `text-foreground` headings and lists; shared `bg-primary` action with `text-primary-foreground` |
| Text — secondary | `text-muted-foreground` for the category label and common-mistakes copy |
| Text sizes | `text-h3`, `text-body`, shared `PageHeader` title style |
| Spacing | Left-aligned `max-w-[640px]` reader; card `p-4 md:p-6`; sections use `mt-6 pt-6` |
| Hover and focus | Shared `buttonVariants` for the Log link; button focus uses the existing visible semantic ring |
| Shadow | `shadow-xs` |
| Accent usage | Shared semantic primary action only; the tracker has no visual output |

**Pattern notes:** Keep the reader narrow and scannable, preserve the existing steps/common-mistakes content alongside the two explicit lists, and link to `/log?category={categoryId}` so the active category UUID preselects directly. The tracker posts the allowlisted `guide_viewed` event through the existing API once for each category mounted in the tracker; it renders no UI.

### Log Activity Form

File: `components/log/LogActivityForm.tsx`

Last updated: 2026-12-24

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-card` form surface |
| Border | `border border-border` |
| Border radius | `rounded-xl` |
| Text — primary | `text-foreground` |
| Text — secondary | `text-muted-foreground`; errors use `text-danger` |
| Text sizes | `text-h3`, `text-body`, `text-caption` |
| Spacing | `p-4 md:p-6`; field rhythm `space-y-4`; weekly inset `p-3` |
| Hover and focus | Shared select/button/checkbox focus rings; guide link uses the shared `buttonVariants` link style |
| Shadow | `shadow-xs` |
| Accent usage | Shared `bg-primary` submit action; optional weekly inset uses `bg-muted` |

**Pattern notes:** Keep the form left aligned in a `max-w-[640px]` column and populate categories from active seeded records. Guide preselection uses the category UUID directly, and “Read the guide” links to `/guides/{categoryId}`. Keep the existing proof-code block and private two-slot upload flow; enable “Log activity” only when category, unexpired code, and both uploaded file IDs are ready. Offer the current weekly template only while it is active and below target, with an explicit optional checkbox. Keep failures actionable without clearing photo selections, and do not show arm or audit details.

### Proof Code Block

File: `components/log/ProofCodeBlock.tsx`

Last updated: 2026-12-24

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-muted` |
| Border | None |
| Border radius | `rounded-lg` |
| Text — primary | `text-foreground` for the code |
| Text — secondary | `text-secondary-foreground` |
| Text sizes | `text-stat font-mono` for the code; `text-body` and `text-caption` for instructions |
| Spacing | `p-4`; inner content uses `gap-3` |
| Hover and focus | Shared outline button focus ring |
| Shadow | None |
| Accent usage | None |

**Pattern notes:** The code is the sole focal element inside the form. It comes from the authenticated proof-code API, remains active until its server expiry, and is shared on refresh while still unused. Keep the paper-and-photo instruction next to it, provide clipboard success/error feedback, and offer “Get a new code” after expiry; show a retry action when code issuance fails.

### Countdown Timer

File: `components/log/CountdownTimer.tsx`

Last updated: 2026-12-23

| Property | Class or pattern |
| -------- | ---------------- |
| Background | Inherits the proof panel `bg-muted` |
| Border | None |
| Border radius | None |
| Text — primary | None |
| Text — secondary | `text-secondary-foreground`; expiry uses `text-muted-foreground` |
| Text sizes | `font-mono text-caption tabular-nums` |
| Spacing | Right-aligned with `gap-1` |
| Hover and focus | None |
| Shadow | None |
| Accent usage | None |

**Pattern notes:** Format the value as `mm:ss`; use `aria-live="off"` during ticks and a separate `role="status"` when the timer expires. At zero, show an explicit “Get a new code” action and disable it while the request is in flight.

### Photo Slot

File: `components/log/PhotoSlot.tsx`

Last updated: 2026-12-23

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-card`; progress track uses `bg-muted` |
| Border | Empty: `border-2 border-dashed border-input`; preview: `border border-border` |
| Border radius | `rounded-lg` |
| Text — primary | `text-foreground` for the field label |
| Text — secondary | `text-muted-foreground`; upload error uses `text-danger` |
| Text sizes | `text-body` label and `text-caption` status |
| Spacing | `aspect-4/3`; field `space-y-2` |
| Hover and focus | `hover:bg-muted`; `focus-within:ring-2 focus-within:ring-ring` with background offset |
| Shadow | None |
| Accent usage | Shared `bg-success` progress indicator |

**Pattern notes:** Keep Wide shot and Close-up in equal columns. Use the native camera/file picker (`accept="image/*"`, `capture="environment"`), show the local preview during upload and after completion, and revoke its object URL when replaced or unmounted. Use the server-returned folder and upload policy; show progress, allow retry for network/provider failures, and let users replace/remove a file. Each slot reports its ImageKit `fileId` to the form; submission waits until both private uploads, the category, and the proof code are ready.

### Log Activity Result

File: `components/log/LogActivityResult.tsx`

Last updated: 2026-12-24

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-card`; message inset uses `bg-muted` |
| Border | `border border-border` |
| Border radius | `rounded-xl`; message inset `rounded-lg` |
| Text — primary | `text-foreground` |
| Text — secondary | `text-muted-foreground` and `text-secondary-foreground` |
| Text sizes | `text-h3`, `text-body`, `text-caption` |
| Spacing | `p-4 md:p-6`; vertical rhythm `space-y-4` |
| Hover and focus | Shared primary button focus ring |
| Shadow | `shadow-xs` |
| Accent usage | Shared semantic submission `StatusBadge` |

**Pattern notes:** Render the real server result and participant-safe status: Arms A/B appear as “Logged,” while Arm C appears as pending review; never branch on or display an arm or audit-sampling state. Show EcoPoints only when the server includes an immediately available credit. “Log another” clears both upload slots, requests a fresh proof code, and refreshes weekly progress.

### My Submissions

Files: `app/submissions/page.tsx`, `components/submissions/SubmissionsDashboard.tsx`, `components/submissions/SubmissionList.tsx`, `components/submissions/SubmissionRow.tsx`

Last updated: 2026-12-24

| Property | Class or pattern |
| -------- | ---------------- |
| Background | `bg-background` page; `bg-card` list; `bg-muted` tabs and thumbnail fallback |
| Border | `border border-border`; rows use `divide-y divide-border` |
| Border radius | `rounded-xl` list; `rounded-lg` tabs and 40px thumbnails |
| Text — primary | `text-foreground` for page and category headings |
| Text — secondary | `text-muted-foreground`; rejection guidance uses `text-danger` |
| Text sizes | `text-h2` page title; `text-body` row/title/tabs; `text-caption` reason/date/context |
| Spacing | Row `px-4 py-4 md:px-6`; content uses `gap-3` |
| Hover and focus | Shared `buttonVariants`; tabs use the existing visible semantic focus ring |
| Shadow | `shadow-xs` on the divided list |
| Accent usage | `text-success` for wallet-visible credited points; shared `StatusBadge` for lifecycle status |

**Pattern notes:** Follow the supplied `my_submissions.png` composition with page action, C-only status tabs/counts, a divided list, 40px signed WIDE thumbnails, and right-aligned credit/status. The API scopes all rows to the session user; A/B always read “Logged” with no review details or counts. Arm C sees mapped rejection guidance instead of raw reason codes. Poll every configured interval only while a participant-visible row is pending; do not add a detail route or expose audit state.

### Wallet Dashboard

Files: `components/wallet/WalletDashboard.tsx`, `components/wallet/WalletLedgerList.tsx`

Last updated: 2026-12-24

| Property | Class or pattern |
| -------- | ---------------- |
| Background | One focal `bg-accent` balance panel; `bg-card` divided ledger; `bg-muted` row icon tiles |
| Border | `border border-border` panels; `divide-y divide-border` between ledger rows |
| Border radius | `rounded-xl` panels; `rounded-lg` icon tiles |
| Text — primary | `text-accent-foreground` in the focal panel; `text-foreground` on the ledger |
| Text — secondary | `text-muted-foreground`; positive credits use `text-success` |
| Text sizes | `text-stat`, `text-h3`, `text-body`, `text-caption`; amounts use `font-mono tabular-nums` |
| Spacing | Dashboard sections use `gap-6`; panel `p-5 md:p-6`; rows `px-4 py-3 md:px-6` |
| Hover state | Rows are informational, not clickable; load-more uses the shared button focus style |
| Shadow | `shadow-xs` on the balance and ledger panels |
| Accent usage | Keep spendable balance as the only `bg-accent` feature panel; render zero-credit rows neutrally |

**Pattern notes:** Keep the page in balance → daily cap meter → divided ledger order. Explain that held EcoPoints reserve active auction bids, use signed amounts for ledger deltas, show zero-credit EARN entries as `0 EcoPoints`, and preserve the existing empty-state copy. The AppShell chip and wallet page read through the same user-scoped `useWallet` query cache.