# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **Next.js version warning**: This project uses Next.js 16.2.4 which has breaking changes from prior versions. Before writing any Next.js-specific code, check `node_modules/next/dist/docs/` for current conventions.

## Commands

```bash
npm run dev      # Start dev server (default port 3000)
npm run build    # TypeScript check + production build
npm run lint     # ESLint
npm start        # Run production build
```

If port 3000 is in use: `PORT=3001 npm run dev`

## Architecture

Personal job-tracking dashboard with **four interchangeable views** sharing a single data layer.

### Data Flow

```
Supabase (job_opportunities table)
  ↕ service_role_key (server-only)
API Routes: GET /api/jobs · PATCH /api/jobs/[id]
  ↕ fetch
TanStack Query cache (shared across all views)
  ↕ useJobs() / useUpdateJob()
Four client views: Swipe · Split · Tabla · Kanban
```

No authentication. `SUPABASE_SERVICE_ROLE_KEY` is used server-side only; `NEXT_PUBLIC_SUPABASE_URL` is public.

### Key Files

| File | Purpose |
|------|---------|
| `lib/types.ts` | `Job` interface, `Estado` union, `ESTADOS` array, `MOTIVOS_SUGERIDOS` |
| `lib/useJobs.ts` | `useJobs()` and `useUpdateJob()` with optimistic updates |
| `lib/supabase.ts` | `getSupabaseServer()` — server-side Supabase client |
| `app/api/jobs/route.ts` | GET all jobs (ordered by `inserted_at` desc) |
| `app/api/jobs/[id]/route.ts` | PATCH: validates with Zod, updates `estado` and/or `por_que_no`, sets `updated_at` |
| `app/providers.tsx` | TanStack Query provider |
| `app/NavHeader.tsx` | Top nav with links to the 4 views |

### Views

Each view lives in `app/<name>/`: a thin server `page.tsx` that renders a `*Client.tsx` component.

- **V1 Swipe** (`/swipe`): Card-stack triage. Keyboard: `j`/`k` navigate, `d` discard, `i` interesante, `a` aplicada, `/` focus input. Filters out `descartada` and `oferta` jobs.
- **V2 Split** (`/split`): Sidebar list + detail pane. Search, estado filter, "solo sin pqn" checkbox.
- **V3 Tabla** (`/tabla`): Sortable table. Click row opens modal; `j`/`k`/`Esc` navigate modal.
- **V4 Kanban** (`/kanban`): 6-column board (one per estado) with HTML5 drag-drop. Click card opens peek drawer.

### Shared Components (`components/shared/`)

- **`PorQueNoInput`**: Auto-saves with 500ms debounce, shows saving/saved/error state. Accepts `multiline` prop.
- **`MotivosButtons`**: Chip buttons for quick-select rejection reasons from `MOTIVOS_SUGERIDOS`.
- **`EstadoSelect`**: Dropdown that fires `useUpdateJob` immediately on change.

### Styling

CSS-only, no Tailwind. `app/globals.css` imports in order:

1. `sketchy.css` — design system with CSS variables (`--paper`, `--ink`, `--accent`, `--hand`, `--mono`, `--hand-title`, `--line`, etc.)
2. `v1-swipe.css` through `v4-kanban.css` — view-specific styles

Classes use view prefixes: `v1-*`, `v2-*`, `v3-*`, `v4-*`. Shared utility classes come from `sketchy.css`: `sk-box`, `sk-btn`, `sk-chip`, `sk-input`, `sk-title`, `mono`, `muted`, `paper-bg`, etc.

### Estado Lifecycle

```
pendiente → interesante → aplicada → entrevista → oferta
                                               ↘ descartada (any time)
```

Swipe view only shows non-terminal states (excludes `descartada` and `oferta`).

### Mutations

`useUpdateJob()` uses optimistic updates: cache updates immediately, rolls back on error. Only `estado` and `por_que_no` are patchable (enforced by Zod on the API route).
