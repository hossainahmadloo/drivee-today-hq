# App-wide visual hierarchy — design spec

**Date:** 2026-06-10
**Status:** Approved direction (zoned panels + badge-only urgency + primitives with phased rollout)

## Problem

Developer feedback on the current UI:

- Sections are not separated by importance — colors, position, and sizing don't establish hierarchy, producing clutter.
- In light mode everything is uniformly white; in dark mode uniformly black. Users can't distinguish sections.

Root causes found in the code:

- `--background` (98.5% L) and `--card` (100% L) are nearly identical whites in light mode; dark mode runs 15% vs 19% — nearly identical near-blacks ([src/styles.css](../../../src/styles.css)).
- Almost every container uses the same ad-hoc `rounded-xl border border-border/60 bg-card` treatment, so primary and secondary content look identical (e.g. `src/routes/today4.tsx`).
- On the conversation screen, all three panes (queue rail, workspace, cockpit rail) share `bg-muted/40`, separated only by 1px `border-border` lines; the cockpit stacks ~8 sections with hairlines only.
- Status urgency uses faint tints (`rose-50/30`, `amber-50/30`) that barely read in light mode.

## Decisions (made with user via visual mockups)

1. **Surface direction: zoned panels.** Each section lives in an explicit muted panel with a standardized header; cards nest inside as a third surface level. (Chosen over "tinted canvas" and "elevation on white".)
2. **Urgency treatment: badge only.** Rows/cards stay visually uniform; status is communicated exclusively through a standardized status badge. No tinted card surfaces, no accent bars for urgency.
3. **Implementation: token ladder + reusable primitives, phased rollout.** (Chosen over utility-classes-only and big-bang migration.)
4. No external design-handoff constraints apply.

## 1. Token ladder (`src/styles.css`)

Three-level elevation system, same mechanism in both modes:

| Level         | Token           | Light                         | Dark                   |
| ------------- | --------------- | ----------------------------- | ---------------------- |
| Canvas (page) | `--background`  | `oklch(99.5% 0.002 80)`       | `oklch(13% 0.015 275)` |
| Zone          | `--panel` (new) | `oklch(96.5% 0.006 80)`       | `oklch(19% 0.02 275)`  |
| Card          | `--card`        | `oklch(100% 0 0)` (unchanged) | `oklch(24% 0.022 275)` |

New and retuned tokens:

```css
/* light */
--background: oklch(99.5% 0.002 80); /* was 98.5% — canvas brightens, panels do the tinting */
--panel: oklch(96.5% 0.006 80); /* NEW: zone surface, warm muted */
--panel-border: oklch(91% 0.008 80); /* NEW: zone outline */
/* --card stays oklch(100% 0 0); card borders stay --border but border usage moves up
   one strength step: card-on-panel uses full-opacity border instead of /60 */

/* dark */
--background: oklch(13% 0.015 275); /* was 15% — deepest level */
--panel: oklch(19% 0.02 275); /* NEW: current card level becomes the zone */
--panel-border: oklch(27% 0.022 275); /* NEW */
--card: oklch(24% 0.022 275); /* was 19% — lifts cards off panels */
--border: oklch(32% 0.022 275); /* was 29% — must read against 24% cards */
--popover: oklch(26% 0.024 275); /* keep one step above card */
--surface-elevated: oklch(26% 0.024 275); /* retune to sit above new --card */
```

Mappings added to the `@theme inline` block: `--color-panel: var(--panel)` and `--color-panel-border: var(--panel-border)` so `bg-panel` / `border-panel-border` utilities exist.

Supporting adjustments:

- Divider opacity floors: replace `divide-border/40` and `border-border/40` with `/60` minimum app-wide.
- `--muted-foreground` (light) darkens slightly to `oklch(46% 0.02 270)` so uppercase panel labels pass contrast on `--panel`.
- `--sidebar` (dark) retunes to `oklch(17% 0.02 275)` to sit between canvas and panel.
- Existing `--surface` aliases to card level (`var(--card)`) to avoid a fourth ambiguous level.

Out-of-the-box consequence: every existing `bg-card` element in dark mode lifts from 19% to 24% and immediately separates from the 13% canvas — partial improvement lands app-wide before any component migrates.

## 2. Primitives (`src/components/ui/`)

Three components. Plain Tailwind + `cn()`, no variant framework.

### `Panel` — `src/components/ui/panel.tsx`

The zone container.

```tsx
<Panel title="Your priority queue" count={12} action={<FilterPills …/>}>…</Panel>
```

- Props: `title: string`, `count?: number`, `icon?: ReactNode`, `action?: ReactNode`, `className?`, `children`.
- Renders `<section class="rounded-xl border border-panel-border bg-panel p-3">`.
- Header row: uppercase `text-2xs font-semibold tracking-[0.08em] text-muted-foreground` label, optional count chip (`text-muted-foreground` pill), `action` slot right-aligned (holds filter pills, carousel nav, "view all" links).
- Content area below header; vertical rhythm `space-y-2`.

### `PanelCard` — same file

The inner surface.

```tsx
<PanelCard interactive onClick={…}>…</PanelCard>
```

- Props: `interactive?: boolean` (hover `shadow-sm` + cursor), `padding?: "sm" | "md"` (`p-2.5` | `p-4`, default `md`), `className?`, `children`, standard div props.
- Renders `rounded-lg border border-border bg-card`.
- Never carries status tinting (decision 2).

### `StatusBadge` — `src/components/ui/status-badge.tsx`

```tsx
<StatusBadge tone="critical">At risk</StatusBadge>
```

- Props: `tone: "critical" | "warning" | "positive" | "neutral" | "ai"`, `children`, `className?`.
- One chip recipe: `rounded-full px-2 py-0.5 text-2xs font-semibold uppercase tracking-wide`.
- Tone classes (concrete; dark-mode state tokens are already lightened in `styles.css`, so most tones need no dark override):
  - `critical`: `bg-destructive/10 text-destructive dark:bg-destructive/15`
  - `warning`: `bg-warning/15 text-amber-700 dark:bg-warning/15 dark:text-warning` (light `--warning` at 72% L is too faint as text; amber-700 matches existing codebase usage)
  - `positive`: `bg-success/12 text-success`
  - `neutral`: `bg-muted text-muted-foreground`
  - `ai`: `bg-ai-soft text-ai`
- Replaces ad-hoc chip styling in today4, lead-queue, and elsewhere during rollout.

### Deliberately loud elements (unchanged by design)

`SofiaHuddle` hero, `ImpactStrip` gradient, `MetricCard`, `ai-gradient` accent cards, and `BottomHud` keep their identities. The system quiets everything else so these stand out more.

## 3. Flagship surface A — Today dashboard

Files: `src/routes/today4.tsx` (`DriveeImpactSurface`, embedded by `BdcView`), `src/components/views/manager-view.tsx`, `src/components/views/owner-view.tsx`.

| Current                                                                                          | New                                                                                                                                         |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| ImpactStrip gradient hero                                                                        | Keep as top-level hero (not in a panel)                                                                                                     |
| CustomerWaiting carousel: `border-border/60 bg-card/40` wrapper, tinted `WaitingCard`s           | `Panel title="Customers waiting" count action={nav arrows}`; cards → `PanelCard padding="sm"` + `StatusBadge`; remove rose/amber card tints |
| PriorityQueue: bare section, tinted `QueueCardRow`s                                              | `Panel title="Your priority queue" action={filter pills}`; rows → `PanelCard` + `StatusBadge`; remove `URGENCY_BG` tints                    |
| AppointmentsStrip: `bg-card` box, `divide-border/40`                                             | `Panel title="Today's appointments" count`; rows in a single `PanelCard` with `divide-border/60`                                            |
| BottomHud                                                                                        | Unchanged                                                                                                                                   |
| Manager view: `bg-card shadow-soft` boxes (team board, coaching queue, appts at risk, team wins) | Each becomes a `Panel`; inner rows → `PanelCard`/list; KPI `MetricCard` row stays top-level on canvas                                       |

Canvas-level cards rule: anything sitting directly on `--background` (MetricCards, hero variants, BottomHud) must carry `border border-border` + `shadow-card`, since light-mode canvas (99.5%) and card (100%) are both near-white — the shadow does the separation there; in dark mode the 24% card lifts off the 13% canvas on its own.
| Owner view: same pattern (store health, source ROI, team performance, alerts) | Same mapping; `ai-gradient` executive-action card stays as-is |

## 4. Flagship surface B — Conversation screen

Files: `src/routes/conversations2.tsx`, `src/components/conversations2/lead-queue.tsx`, `conversation-thread.tsx`, `action-cockpit.tsx`, `unified-drawer.tsx`.

Pane surfaces (the structural fix):

| Pane               | Current                                       | New                                      |
| ------------------ | --------------------------------------------- | ---------------------------------------- |
| Queue rail         | `bg-muted/40` + `border-r`                    | `bg-panel border-r border-panel-border`  |
| Workspace + thread | `bg-muted/40` wrapper, `bg-background` thread | whole workspace `bg-background` (canvas) |
| Cockpit rail       | `bg-muted/40` + `border-l`                    | `bg-panel border-l border-panel-border`  |
| Drawer             | `bg-card shadow-elevated`                     | Unchanged (already elevated)             |

Within panes:

- **Queue items** → `PanelCard padding="sm"` style: `bg-card border-border` resting, selected = `border-ai/40 shadow-sm`, handoff-selected keeps `border-destructive/40` ring but **no tinted fill**; status moves to `StatusBadge` (`NEEDS HUMAN` critical, `AI HANDLING` ai, `APPT BOOKED` positive, etc.). Unread count pill (`bg-ai`) unchanged. Search input and filter controls become card surfaces on the panel.
- **Cockpit sections** → replace `border-t` hairline stack with stacked `Panel`-header pattern: uppercase label (+ count) per section, content in `PanelCard`s. Inside a panel-colored rail the section wrapper is invisible (no nested panel chrome) — only the standardized header + cards. "Next best action" keeps `ai-soft` tint as the rail's one loud element.
- **Thread**: bubbles unchanged in structure; customer bubble `bg-muted` on canvas, AI bubble keeps `ai-soft` + `border-l-2 border-ai`, human bubble `bg-primary`. Date separators and system events bump hairlines to `/60`.
- **Composer** → lifted card: `bg-card border border-border shadow-soft` (dark: sits at 24% above 13% canvas).
- **Channel tabs**: replace hardcoded `bg-purple-600` active state with `bg-primary text-primary-foreground` token usage.

## 5. Rollout phases

1. **Phase 1 — Foundation + Today dashboard:** tokens, `Panel`/`PanelCard`/`StatusBadge`, migrate BDC/Manager/Owner views.
2. **Phase 2 — Conversation screen:** pane surfaces, queue cards, cockpit zones, composer, tab token fix.

Phases 1 and 2 together form the first implementation plan (the foundation must land first, but the conversation screen is the user's stated priority and ships in the same plan). 3. **Phase 3 — Remaining routes:** leads, leads2, tasks, appointments, insights, desk.\*, workflows, campaign, review-max2, settings, support, teams, knowledge-base. Mechanical application of the same primitives; each route is a small standalone pass.

Explicitly out of scope: experimental/prototype routes (`today2`, `today3`, `today5`, `v2`, `v2-launch`, `briefing`, `review-max` v1) — they inherit token improvements for free but get no component migration. No information-architecture changes, no new features, no copy changes.

## 6. Error handling / edge cases

- **Empty panels:** `Panel` renders header even with empty content; callers pass an empty-state row (existing pattern preserved).
- **Panel-in-panel:** disallowed by convention — inside a `bg-panel` rail, use the header-only section pattern (cockpit case). Lint-by-review, not enforced in code.
- **Long action slots:** header truncates label with `truncate`; action slot wins space (filters must stay usable).
- **Reduced-transparency / contrast:** all surfaces are opaque tokens (no alpha stacking), so OS contrast settings degrade gracefully.

## 7. Verification

No test suite exists. Verification per phase:

1. `npm run lint` and `npm run build` pass.
2. Visual pass on dev server (port 4321) in **both themes** for each migrated view: confirm three distinct surface levels are visible, badges legible, no leftover tinted cards.
3. Spot-check at 1280px and 1728px widths plus the `sm` breakpoint for the conversation rails.
