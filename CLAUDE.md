# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun dev          # Start dev server
bun build        # Production build
bun lint         # Run ESLint
bun format       # Format with Prettier (printWidth: 100, trailing commas)
```

No test suite is configured.

## Architecture

**Stack:** TanStack React Start + TanStack Router (file-based) + Supabase + Cloudflare Workers + Tailwind CSS v4 + shadcn/ui (new-york style, slate base).

**Routing:** Routes live in `src/routes/`. The route tree is auto-generated into `src/routeTree.gen.ts` — never edit that file directly. The root layout is `src/routes/__root.tsx`.

**Provider hierarchy** (in `__root.tsx`, order matters):

```
ThemeProvider → RoleProvider → TasksProvider → SidebarProvider → CommandPaletteProvider → Toaster
```

**Role-based rendering:** `src/components/role-context.tsx` exposes a `RoleContext` with roles `"bdc" | "manager" | "owner"`. The home route renders `BdcView`, `ManagerView`, or `OwnerView` based on the active role. Feature-level gating follows the same pattern.

**Component organization:** `src/components/` groups by feature domain (`leads/`, `tasks/`, `conversations2/`, `appointments/`, `desk/`, `insights/`, `workflows/`, `campaign/`, etc.). `src/components/ui/` contains shadcn/ui base components — prefer extending these over writing custom primitives.

**Data layer:** Most features use in-memory mock data in `src/lib/*-data.ts` files. These files double as the TypeScript type definitions for each domain. Supabase integration lives in `src/integrations/supabase/` with separate browser and server clients.

**Path alias:** `@/*` maps to `src/*`.

**Styling:** Tailwind CSS v4 with CSS variables in `src/styles.css`. Uses `oklch` color format. Custom tokens include `ai`, `bot`, `success`, `warning`, `surface`, and `surface-elevated` colors, plus custom shadow and radius scales. Use the `cn()` helper from `src/lib/utils.ts` for conditional class merging.

**Adding shadcn/ui components:** Use `bunx shadcn@latest add <component>` — the components.json is already configured for new-york style with lucide icons.
