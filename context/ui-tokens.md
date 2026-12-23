# UI Tokens

Design tokens for EcoMate. The colour theme comes from Tweakcn and already lives in `app/globals.css`. This file lists what to use, and the few additions and overrides on top of it. Use these exact values throughout the codebase. Never hardcode colors or use raw Tailwind color classes in components.

---

## How to Use

This project uses **Tailwind CSS v4**. Tokens are CSS variables in `:root`, exposed to Tailwind through `@theme inline` in `app/globals.css`. No `tailwind.config.ts`.

```tsx
// Correct — semantic utilities
className="bg-card text-foreground border-border"

// Never — hardcoded values
className="bg-[#F6F7FB] text-[#101828]"

// Never — raw Tailwind colors
className="bg-green-500 text-gray-600"
```

- Do not regenerate or rename the Tweakcn variables. Add and override only what is listed in the next section.
- Reuse the existing `shadcn/ui` components. Restyle them once in `components/ui/`, never at the call site.
- Light mode only for the MVP. Leave the `.dark` block as is, do not build dark styles, and do not add a theme toggle.

---

## globals.css — Additions and Overrides

Merge these into the existing file. Everything not listed stays as Tweakcn generated it.

```css
:root {
  /* Fonts: map next/font variables (set in root layout) */
  --font-family-sans: var(--font-dm-sans), "DM Sans", sans-serif;
  --font-family-serif: var(--font-lora), Lora, serif;
  --font-family-mono: var(--font-ibm-plex-mono), "IBM Plex Mono", monospace;

  /* Accessibility overrides (contrast fixes, see Invariants) */
  --primary-foreground: oklch(0.22 0.04 150);
  --destructive: oklch(0.58 0.21 26);
  --ring: oklch(0.596 0.1274 163.2255);

  /* Status colours. Text token + subtle surface token */
  --success: oklch(0.46 0.10 163);
  --success-subtle: oklch(0.9505 0.0507 163.05);
  --warning: oklch(0.48 0.10 70);
  --warning-subtle: oklch(0.96 0.06 90);
  --info: oklch(0.47 0.15 255);
  --info-subtle: oklch(0.95 0.03 245);
  --danger: oklch(0.50 0.19 26);
  --danger-subtle: oklch(0.96 0.03 25);
}

@theme inline {
  --color-success: var(--success);
  --color-success-subtle: var(--success-subtle);
  --color-warning: var(--warning);
  --color-warning-subtle: var(--warning-subtle);
  --color-info: var(--info);
  --color-info-subtle: var(--info-subtle);
  --color-danger: var(--danger);
  --color-danger-subtle: var(--danger-subtle);
}

@theme {
  /* Type scale. Fluid sizes, so no separate mobile tokens */
  --text-display: clamp(1.75rem, 1.25rem + 2vw, 2.25rem);
  --text-display--line-height: 1.22;
  --text-display--letter-spacing: -0.01em;
  --text-h1: clamp(1.5rem, 1.2rem + 1.2vw, 1.875rem);
  --text-h1--line-height: 1.2;
  --text-h2: clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem);
  --text-h2--line-height: 1.25;
  --text-h3: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --text-h3--line-height: 1.3;
  --text-body-lg: 1rem;
  --text-body-lg--line-height: 1.5;
  --text-body: 0.875rem;
  --text-body--line-height: 1.5;
  --text-caption: 0.75rem;
  --text-caption--line-height: 1.35;
  --text-stat: clamp(1.75rem, 1.25rem + 2vw, 2.25rem);
  --text-stat--line-height: 1.2;
}
```

- Font weights are set with utilities (`font-semibold`), never inside the size tokens.
- Delete the three `--font-sans`, `--font-serif`, `--font-mono` lines inside `.dark`. They bypass the mapping above.
- Radius and shadow tokens are unchanged. `--radius: 0.5rem` gives `rounded-lg` 8px and `rounded-xl` 12px.
- Durations and easing use Tailwind defaults. Tailwind v4 has no theme namespace for them.
- Check generated utility names against the installed Tailwind version before assuming a token exists.

---

### Onboarding reference palette

These scoped tokens reproduce the supplied onboarding inspiration screens without changing the app-wide Tweakcn theme.

| CSS variable | Value | Generated Tailwind utility |
| ------------ | ----- | -------------------------- |
| `--onboarding-canvas` | `#EDF4F0` | `bg-onboarding-canvas` |
| `--onboarding-surface` | `#FFFFFF` | `bg-onboarding-surface` |
| `--onboarding-ink` | `#161F19` | `text-onboarding-ink` |
| `--onboarding-muted` | `#505652` | `text-onboarding-muted` |
| `--onboarding-panel-border` | `#D1E1D7` | `border-onboarding-panel-border` |
| `--onboarding-option-border` | `#D1E1D7` | `border-onboarding-option-border` |
| `--onboarding-action` | `#2A8627` | `bg-onboarding-action`, `border-onboarding-action`, `text-onboarding-action`, `ring-onboarding-action`, `accent-onboarding-action` |
| `--onboarding-action-hover` | `color-mix(in srgb, var(--onboarding-action) 90%, var(--onboarding-ink))` | `hover:bg-onboarding-action-hover` |
| `--onboarding-action-foreground` | `#FFFFFF` | `text-onboarding-action-foreground` |
| `--onboarding-disabled` | `#E8F0EB` | `bg-onboarding-disabled` |
| `--onboarding-disabled-foreground` | `#ADB7B0` | `text-onboarding-disabled-foreground` |
| `--onboarding-progress` | `#45C740` | `bg-onboarding-progress` |
| `--onboarding-progress-track` | `#DADBDA` | `bg-onboarding-progress-track` |

Use these only on onboarding and shared questionnaire surfaces. Match the near-full-width white work area, green selection outline, and disabled action treatment; keep the logo-only header and do not add a menu button.

---

## Color Usage Guide

### Page Layout

| Element             | Token                              |
| ------------------- | ---------------------------------- |
| Page background     | `bg-background`                    |
| Card / surface      | `bg-card`                          |
| Inset surface       | `bg-muted` (inside cards only)     |
| Featured surface    | `bg-accent` (one per page, max)    |
| Default border      | `border-border`                    |
| Form control border | `border-input`                     |
| Popover, dialog     | `bg-popover`                       |

### Text

| Element                   | Token                          |
| ------------------------- | ------------------------------ |
| Headings, primary text    | `text-foreground`              |
| Secondary, labels, meta   | `text-muted-foreground`        |
| Link, green emphasis text | `text-success`                 |
| Text on primary           | `text-primary-foreground`      |
| Text on featured surface  | `text-accent-foreground`       |

- `text-muted-foreground` only on `bg-background` or `bg-card`. On `bg-muted` or `bg-secondary` use `text-secondary-foreground`.
- Never use `text-primary` for text. Primary green fails contrast on white. Use `text-success`.

### Primary (green)

| Element             | Token                                 |
| ------------------- | ------------------------------------- |
| Button fill         | `bg-primary text-primary-foreground`  |
| Button hover        | `hover:bg-primary/90`                 |
| Focus ring          | `ring-ring`                           |
| Active nav item     | `bg-accent text-accent-foreground`    |
| Logo mark, brand    | `bg-primary`                          |
| Progress, meter fill| `bg-success` (never `bg-primary`)     |

### Status

Every status is a pill with an icon and a text label. Colour is never the only signal.

| Meaning              | Background        | Text            | Used for                                  |
| -------------------- | ----------------- | --------------- | ----------------------------------------- |
| Success              | `bg-success-subtle` | `text-success` | Approved, Live, Completed, credited       |
| Warning              | `bg-warning-subtle` | `text-warning` | Pending, In review, Demo reward label     |
| Info                 | `bg-info-subtle`    | `text-info`    | Checking photo, Awaiting handover, In progress |
| Danger               | `bg-danger-subtle`  | `text-danger`  | Rejected, Not completed                   |
| Neutral              | `bg-muted`          | `text-secondary-foreground` | Logged, Ended, Open               |

### Status Mapping (enum → badge)

| Enum value                  | Label              | Colour  | Icon (lucide)   |
| --------------------------- | ------------------ | ------- | --------------- |
| submission PENDING          | Pending review     | Warning | `Clock`         |
| submission APPROVED         | Approved           | Success | `CircleCheck`   |
| submission REJECTED         | Rejected           | Danger  | `CircleX`       |
| submission UNREVIEWED       | Logged             | Neutral | `Check`         |
| listing PENDING_AI          | Checking photo     | Info    | `Loader`        |
| listing IN_REVIEW           | In review          | Warning | `Clock`         |
| listing ACTIVE              | Live               | Success | `Radio`         |
| listing REJECTED            | Rejected           | Danger  | `CircleX`       |
| listing EXPIRED             | Ended              | Neutral | `CircleSlash`   |
| listing AWAITING_HANDOVER   | Awaiting handover  | Info    | `Handshake`     |
| listing COMPLETED           | Completed          | Success | `CircleCheck`   |
| listing FAILED              | Not completed      | Danger  | `CircleX`       |
| appeal OPEN                 | Appeal open        | Warning | `Clock`         |
| appeal UPHELD               | Appeal upheld      | Success | `CircleCheck`   |
| appeal DENIED               | Appeal denied      | Danger  | `CircleX`       |
| challenge joined            | In progress        | Info    | `Target`        |
| challenge completed         | Completed          | Success | `CircleCheck`   |
| study phase ACTIVE          | Active             | Info    | `FlaskConical`  |
| study phase FOLLOW_UP       | Follow-up          | Info    | `FlaskConical`  |

One `StatusBadge` component owns this table. No screen builds its own status pill.

### Charts

`--chart-1` to `--chart-5` only (greens). Admin study console only.

---

## Typography

Font: **DM Sans** for all interface text. **Lora** for editorial quotes only. **IBM Plex Mono** for numbers and codes.

| Element                    | Token          | Weight | Font   | Color token             |
| -------------------------- | -------------- | ------ | ------ | ----------------------- |
| Landing hero heading       | `text-display` | 700    | sans   | `text-foreground`       |
| Landing section heading    | `text-h1`      | 700    | sans   | `text-foreground`       |
| App page title             | `text-h2`      | 600    | sans   | `text-foreground`       |
| Card title                 | `text-h3`      | 600    | sans   | `text-foreground`       |
| Lead / guide body          | `text-body-lg` | 400    | sans   | `text-foreground`       |
| Default UI text            | `text-body`    | 400    | sans   | `text-foreground`       |
| Label, nav, button text    | `text-body`    | 600    | sans   | `text-foreground`       |
| Meta, helper, timestamp    | `text-caption` | 500    | sans   | `text-muted-foreground` |
| Balance, big number        | `text-stat`    | 600    | mono   | `text-foreground`       |
| EcoPoints, bids, counts    | `text-body-lg` | 500    | mono   | `text-foreground`       |
| Proof code                 | `text-stat`    | 600    | mono   | `text-foreground`       |

- Numbers (EcoPoints, bids, counts, prices, timers) use `font-mono tabular-nums`.
- Body text never goes below 14px. Only `text-caption` is smaller.
- Sentence case everywhere. No all-caps labels, no table headers in uppercase.
- Line length max 70 characters for paragraphs (`max-w-prose`).
- Use `text-balance` on headings and `text-pretty` on paragraphs.

---

## Spacing

Tailwind 4px scale. Use only these values.

| Token       | Value | Usage                                     |
| ----------- | ----- | ----------------------------------------- |
| `gap-1`     | 4px   | Icon to text in badges, label to value    |
| `gap-2`     | 8px   | Label to input, icon to button text       |
| `gap-3`     | 12px  | Items inside a list row, button groups    |
| `gap-4`     | 16px  | Form fields, grid gap on mobile           |
| `gap-6`     | 24px  | Between page sections, grid gap on `md`+  |
| `gap-8`     | 32px  | Major column gap                          |
| `p-4`       | 16px  | Card padding on mobile                    |
| `p-6`       | 24px  | Card padding on `md`+                     |
| `py-6`      | 24px  | Page top and bottom padding on mobile     |
| `py-8`      | 32px  | Page top and bottom padding on `md`+      |
| `py-12`     | 48px  | Landing section padding only              |

No other spacing values (no 18px, 20px, 28px, 40px, 56px).

---

## Layout Tokens

| Token                   | Value                       | Use                                   |
| ----------------------- | --------------------------- | ------------------------------------- |
| App container           | `max-w-[1120px]`            | Inside the content area, all pages    |
| Narrow container        | `max-w-[640px]`             | Forms, log, onboarding, guides, surveys |
| Page gutter             | `px-4 sm:px-6 lg:px-8`      | Every container                       |
| Header height           | `h-14` (56px)               | Mobile header and desktop top bar     |
| Sidebar width           | 240px, collapsed 64px       | `lg`+ app and admin shell             |
| Bottom nav height       | `h-16` (64px) + safe area   | Below `lg`, user app only             |
| Breakpoints             | Tailwind defaults           | Never add custom ones                 |

---

## Component Tokens

### Cards

```
background: bg-card
border: 1px solid border-border
border-radius: 12px (rounded-xl)
padding: 16px mobile (p-4), 24px md+ (md:p-6)
shadow: shadow-xs
```

Featured card (max one per page): same, with `bg-accent text-accent-foreground`.

### Buttons

| Size | Height      | Padding | Use                                 |
| ---- | ----------- | ------- | ----------------------------------- |
| `sm` | 32px (`h-8`)  | `px-3`  | Table rows, compact card actions    |
| `md` | 40px (`h-10`) | `px-4`  | Default                             |
| `lg` | 44px (`h-11`) | `px-6`  | Form submit, hero CTA, mobile primary |

All: `rounded-lg`, `text-body font-semibold`, `gap-2`, 16px icons, `transition-colors duration-150 ease-out`.

**Primary:** `bg-primary text-primary-foreground hover:bg-primary/90`

**Secondary:** `bg-card border border-border text-foreground hover:bg-muted`

**Ghost:** `bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground`

**Destructive:** `bg-destructive text-destructive-foreground hover:bg-destructive/90`

Disabled: `disabled:opacity-50 disabled:pointer-events-none`. Loading: spinner replaces icon, label stays, button disabled.

### Input Fields

```
height: 44px (h-11)
background: bg-card
border: 1px solid border-input
border-radius: rounded-lg
padding: px-3
text: text-body text-foreground
placeholder: text-muted-foreground
focus: ring-2 ring-ring ring-offset-2 ring-offset-background
error: border-destructive + message below in text-danger text-caption
```

Label: `text-body font-semibold`, 8px above the control. Helper and error text: `text-caption`, 6px (`mt-1.5`) below. Textarea: min height 112px.

### Badges

```
display: inline-flex items-center gap-1
border-radius: rounded-full
padding: px-2 py-1
text: text-caption font-medium
icon: 12px
```

Colour pairs from the Status table only.

### Progress Bar

```
track: bg-muted, h-2, rounded-full
fill: bg-success, rounded-full
```

Always shown with a number next to it (`3 / 5`, `60%`).

### EcoPoints Amount

```
font: font-mono tabular-nums
format: Intl.NumberFormat("en-NG"), integers only
unit: "EcoPoints" in text-caption text-muted-foreground, after the number
credit row: "+" prefix, text-success, ArrowUp icon
spend row: "−" prefix, text-foreground, ArrowDown icon (not red, spending is normal)
```

### Demo Reward Label

```
text: "Demo reward: no real value"
style: warning badge (bg-warning-subtle text-warning), Info icon
shown: on every reward card, redeem dialog, and redemption row
```

### Avatars

32px in lists, 40px in header, 64px on profile. `rounded-full`.

### Icons

`lucide-react` only. 16px in buttons and inputs, 20px in cards, 24px in empty states. Icon-only buttons need `aria-label`.

### Images

| Role                 | Ratio   | Classes                                   |
| -------------------- | ------- | ----------------------------------------- |
| Proof photo slot     | 4:3     | `aspect-4/3 w-full rounded-lg object-cover` |
| Listing image        | 4:3     | `aspect-4/3 w-full rounded-lg object-cover` |
| Challenge thumbnail  | 16:9    | `aspect-video w-full rounded-lg object-cover` |
| Reward image         | 1:1     | `aspect-square w-full rounded-lg object-cover` |
| Landing hero image   | 4:3     | `aspect-4/3 w-full rounded-2xl object-cover` |

Always set the ratio on the container. Never a fixed pixel height. Informative images need alt text.

### Motion

| Use                         | Classes                                  |
| --------------------------- | ---------------------------------------- |
| Hover, focus, colour change | `transition-colors duration-150 ease-out` |
| Dialog, popover enter       | `duration-200`                           |
| EcoPoints credited moment   | `duration-300`, once per credit          |

Add `motion-reduce:transition-none motion-reduce:animate-none` wherever motion is used. No entrance animation on sections or cards.

### Z-index

Header `z-20`, bottom nav `z-20`, dropdown `z-30`, overlay `z-40`, dialog `z-50`, toast `z-60`. No other values.

---

## Invariants

- Never use hex or `oklch()` values directly in components. Use the tokens above.
- Never use raw Tailwind color classes (`bg-green-500`, `text-gray-600`).
- Never use `text-primary` for text. It is 2.3:1 on white.
- Never put white text on `bg-primary`. Use `text-primary-foreground`.
- `--primary-foreground`, `--destructive` and `--ring` are overridden for contrast: dark text on primary is 7.5:1, white on destructive is 4.8:1, the ring is 3.8:1 on white. Do not revert them.
- `text-muted-foreground` is 4.5:1 only on `bg-background` and `bg-card`. Never on `bg-muted` or `bg-secondary`.
- `bg-accent` and `bg-secondary` are surfaces, never text colours.
- Status uses icon + label + colour. Never colour alone.
- Fonts load once through `next/font/google`. Never a Google Fonts `<link>`.
- No new colour, font size, radius, or spacing value without adding it here first.