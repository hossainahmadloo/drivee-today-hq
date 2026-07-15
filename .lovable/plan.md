## Goal

Tighten the `/tasks` filter UI, handle long lists, and introduce archiving (single + batch + dedicated section).

## Who / what

- **User:** BDC/manager working their personal task board.
- **Screen question:** "What do I still need to act on?" — archive is the escape hatch for stale items.

## 1. Filter redesign

Replace the current row of 4 dropdown "pills" (Kind / Status / Source / Type) with a cleaner two-tier control:

- **Top row — segmented status tabs (primary):** `Open` · `Handoffs` · `Completed` · `Archived`, each with a count badge. This collapses today's `kindFilter` + `statusFilter` into one clear switch and makes the active scope obvious.
- **Right side — search input + single `Filters` button** opening a popover with the remaining facets (Source, Type, Due bucket). Active facets render as removable chips under the tabs, with a `Clear all` link.
- Remove the leading "Filter" label/icon and the always-visible secondary pills to cut visual noise.

## 2. Long-list handling

- Add client-side **pagination** (25 / 50 / 100 per page selector, default 25) at the bottom of each section, with Prev/Next + "Showing X–Y of N".
- Keep the existing "Open" / "Completed" / "Handoffs" section grouping; pagination applies per active tab.
- Sticky section header so scope and counts stay visible while scrolling.

## 3. Archive

- New `archivedAt?: string` field on `Task` (in `src/lib/tasks-data.ts`) and `archiveTask` / `unarchiveTask` / `archiveMany` actions in `tasks-context.tsx`. Archive is non-destructive (different from `cancelled`).
- **Per-row action:** add an `Archive` item to the existing row overflow menu (and an inline icon on hover).
- **Batch archive:** add row checkboxes that appear on hover / when any row is selected. A selection bar slides in at the top of the list with `Archive selected (N)` and `Clear` — confirmation dialog before archiving >1 item.
- **Archived tab:** lists archived tasks, read-only styling (muted), with `Restore` per row and batch `Restore selected`.
- Archived tasks are excluded from all other tabs and from the recommended/highlight strip.
- Seed ~6 mock archived tasks across roles so the tab isn't empty.

## Files touched

- `src/lib/tasks-data.ts` — add `archivedAt`, seed archived mock tasks.
- `src/components/tasks/tasks-context.tsx` — archive/unarchive/batch actions.
- `src/routes/tasks.tsx` — new filter bar (tabs + search + Filters popover + chips), selection bar, pagination, Archived section rendering, row checkbox + archive action.
- Minor: reuse existing `AlertDialog`, `Popover`, `Checkbox`, `Input` primitives — no new deps.

## Out of scope

- Server persistence (still in-memory mock store).
- Changing the handoff sub-flow, detail panel, or Sync-with-Sofia behavior.
- Saved filter views (can be a follow-up if you want it).
