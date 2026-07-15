# Implementation plan — app-wide visual hierarchy (Phases 1–2)

Spec: [2026-06-10-app-visual-hierarchy-design.md](../specs/2026-06-10-app-visual-hierarchy-design.md)

## Step 1 — Token ladder (`src/styles.css`)

1. Light root: retune `--background` to `oklch(99.5% 0.002 80)`; add `--panel: oklch(96.5% 0.006 80)` and `--panel-border: oklch(91% 0.008 80)`; darken `--muted-foreground` to `oklch(46% 0.02 270)`; alias `--surface: var(--card)`.
2. Dark: retune `--background` 13%, `--card` 24%, `--border` 32%, `--popover` 26%, `--surface-elevated` 26%, `--sidebar` 17%; add `--panel: oklch(19% 0.02 275)`, `--panel-border: oklch(27% 0.022 275)`; alias `--surface: var(--card)`.
3. `@theme inline`: add `--color-panel` and `--color-panel-border` mappings.

Verify: dev server renders; all routes still load; dark cards visibly lighter than page.

## Step 2 — Primitives

1. `src/components/ui/panel.tsx`: `Panel` (title/count/icon/action/className/children) and `PanelCard` (interactive/padding sm|md), per spec recipes.
2. `src/components/ui/status-badge.tsx`: `StatusBadge` with tones critical/warning/positive/neutral/ai, concrete classes from spec.

Verify: lint passes; quick usage smoke in one view.

## Step 3 — Today dashboard migration

Files: `src/routes/today4.tsx`, `src/components/views/manager-view.tsx`, `src/components/views/owner-view.tsx`.

Apply the spec §3 mapping table: CustomerWaiting/PriorityQueue/Appointments become `Panel`s; cards become `PanelCard` + `StatusBadge`; remove `URGENCY_BG`/`STATUS_BG` tints; ImpactStrip, MetricCards, BottomHud unchanged except canvas-card rule (border + `shadow-card`). Manager/owner card boxes become `Panel`s.

## Step 4 — Conversation screen migration

Files: `src/routes/conversations2.tsx`, `src/components/conversations2/{lead-queue,conversation-thread,action-cockpit}.tsx`.

Apply spec §4: rails → `bg-panel` + `border-panel-border`; workspace → `bg-background`; queue items → card style + `StatusBadge`, no tinted fills; cockpit hairline stack → labeled sections with `PanelCard`s; composer → lifted card; active channel tab → `bg-primary`.

## Step 5 — Verification

1. `npm run lint`, `npm run build` — both pass.
2. Dual-theme visual pass (dev server :4321): Today (all three roles) and conversations2; confirm 3-level surfaces, badge legibility, no leftover tints; check `sm` breakpoint on conversation rails.
3. Code review pass over the full diff.

Each step commits separately.
