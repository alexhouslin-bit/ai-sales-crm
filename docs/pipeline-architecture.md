# Pipeline Architecture

The pipeline is designed as the CRM operating surface: fast enough for daily selling, structured enough for manager accountability, and ready for Supabase-backed persistence.

## Design Decisions

- **Client-first interaction:** drag/drop, filters, saved views, drawer state, and optimistic updates live in the client board so stage moves feel instant.
- **Server-owned persistence:** lead mutations go through route handlers instead of writing from UI components. This keeps validation, role checks, audit logging, and future rate limits in one place.
- **Supabase as source of truth:** route handlers update `leads`, resolve `pipeline_stages`, and insert `lead_stage_history` or `activities` rows when environment variables are configured.
- **Graceful local preview:** when Supabase is not configured, the API returns a successful preview response so the product experience remains testable in local design mode.
- **Modular components:** board, toolbar, analytics, columns, cards, detail drawer, and empty states are separate so Phase 2 can add live queries, imports, and realtime sync without rewriting the interface.
- **Dnd-kit interaction layer:** `@dnd-kit` provides pointer, touch, and keyboard-friendly drag/drop behavior instead of relying on native HTML drag events.

## Data Flow

1. Pipeline page receives initial leads and stages.
2. User filters or searches locally for immediate response.
3. User drags a lead into another column.
4. UI updates optimistically.
5. `pipelineService.updateLeadStage` sends the mutation to `/api/leads/:id/stage`.
6. Server resolves organization context and Supabase stage ID.
7. Server updates `leads`, inserts `lead_stage_history`, and returns success.
8. If persistence fails, the board rolls back and displays a visible error.

## Lead Detail Flow

1. User clicks a card.
2. Drawer opens with customer info, score, notes, activities, tasks, documents, and status history.
3. User can quick-add notes.
4. Notes update optimistically and post to `/api/leads/:id/notes`.
5. Server stores the note as an `activities` row.

## Future Live Sync

- Subscribe to `leads`, `activities`, `tasks`, and `notifications` by `organization_id`.
- Merge incoming changes only when the affected lead is not actively being dragged.
- Use server timestamps to avoid overwriting fresher local changes.
