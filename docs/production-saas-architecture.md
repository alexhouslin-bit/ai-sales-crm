# Production SaaS Architecture

RevenueOS now uses a production-oriented Supabase architecture while keeping a local preview fallback for environments without Supabase credentials.

## Core Decisions

- **Supabase Auth owns identity:** login, signup, forgot password, email verification, and session refresh use Supabase Auth.
- **Organizations are the tenant boundary:** all CRM data is scoped through `organization_id`; route handlers resolve the active organization from an explicit header or the user's first active membership.
- **RLS is the final guardrail:** API code checks auth and organization context, while PostgreSQL RLS prevents cross-tenant reads and writes even if a route is misused.
- **API routes own mutations:** UI components call reusable services; services call Next.js route handlers; route handlers validate, authorize, and persist.
- **Optimistic UI with rollback:** the board moves instantly, then commits to Supabase. Failed writes restore the previous UI state and show an error.
- **Realtime is client-side and organization-scoped:** pipeline screens subscribe to lead, activity, task, and notification changes for the active organization.
- **Preview fallback is explicit:** if Supabase env vars are absent, local mock data is returned with `mode: "preview"` so design work remains possible without pretending persistence exists.

## Request Flow

1. Middleware refreshes Supabase sessions on protected routes.
2. Protected pages redirect unauthenticated users to `/login`.
3. Client services call `/api/*` with optional `x-organization-id`.
4. Route handlers resolve user and organization membership.
5. Supabase queries run under the authenticated user's RLS context.
6. Mutations write activity/history rows for accountability.

## Production Readiness Notes

- Add Supabase project URL and anon key in `.env.local`.
- Apply `supabase/migrations/0001_initial_schema.sql`.
- Enable email verification in Supabase Auth.
- Add invite flows before broad external alpha rollout.
- Add server-side rate limiting for auth-adjacent, import, and AI endpoints.
