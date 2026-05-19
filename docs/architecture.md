# RevenueOS CRM Architecture

RevenueOS is a mobile-first, relationship-driven sales CRM for teams that sell through trust, timing, and consistent follow-up. The product prioritizes speed of daily execution for agents and accountability for managers without overwhelming either group with enterprise CRM complexity.

## Product Principles

- **One-hand mobile workflows:** lead updates, calls, notes, stage moves, and follow-ups must be easy from a phone.
- **Accountability by default:** every lead has an owner, next action, last touch, stage history, and measurable conversion path.
- **Manager clarity:** managers see risk, stalled pipeline, targets, activity, and leaderboard movement without digging.
- **Relationship memory:** contacts accumulate calls, meetings, WhatsApp notes, documents, tags, sentiment, and relationship scores.
- **AI-ready, not AI-dependent:** data contracts support summaries, scoring, suggestions, and drafting without blocking the core CRM.

## System Architecture

### Frontend

- Next.js App Router with TypeScript.
- Server components for authenticated shells and data-heavy views.
- Client components for drag-and-drop pipeline, theme controls, interactive charts, and animated counters.
- Tailwind CSS for responsive design tokens and dark/light themes.
- Framer Motion for subtle page, card, counter, and pipeline interactions.
- Recharts for dashboard and analytics visualization.
- Zustand for lightweight UI state such as sidebar, selected organization, filters, and pipeline view preferences.

### Backend

- Supabase Auth for user identity, email verification, password reset, and JWT session handling.
- Supabase PostgreSQL as system of record.
- Row Level Security on all organization-owned tables.
- Next.js route handlers for server-side orchestration, validation, webhooks, rate-limited AI calls, and future billing integrations.
- Supabase Realtime channels for notifications, assignment alerts, and task changes.

### Data Model Boundaries

- `auth.users` owns identity.
- `profiles` maps identity to display information.
- `organization_memberships` grants organization-specific role and access.
- Every customer-facing business table includes `organization_id`.
- Agent-scoped records include `assigned_user_id` or `owner_user_id`.
- Mutable stage movement is logged in `lead_stage_history`.
- Activity, tasks, notifications, targets, commissions, and AI insights are independent modules linked by lead/contact/user where needed.

## Authentication Flow

1. User signs up through Supabase Auth.
2. Email verification is required before full access.
3. A profile row is created by trigger or server action.
4. User joins or creates an organization.
5. Middleware protects app routes and redirects unauthenticated users to `/login`.
6. Server-side helpers read the Supabase session and organization membership.
7. Role checks are performed in:
   - PostgreSQL RLS policies.
   - Server route handlers.
   - UI navigation visibility.

## Roles

### Super Admin

- Full organization access.
- Manage users, teams, settings, pipeline stages, targets, commissions, billing-ready settings, and analytics.

### Sales Manager

- Manage assigned teams.
- Assign leads, view team performance, configure team targets, inspect pipeline health, and monitor overdue work.

### Sales Agent

- Manage owned leads and contacts.
- Log activities, move pipeline stages, complete tasks, and track earned commissions.

## Dashboard Structure

### Executive Summary

- Total sales.
- Revenue.
- Target progress.
- Leads in pipeline.
- Conversion rate.
- Meetings booked.
- Calls made.
- Commissions earned.

### Operational Panels

- Pipeline health by stage.
- Team leaderboard.
- Revenue trend.
- Lead source performance.
- Recent activity timeline.
- Overdue follow-ups.
- At-risk opportunities.

## API Architecture

### Route Handler Pattern

- `src/app/api/<resource>/route.ts`
- Parse and validate input.
- Read authenticated user and active organization.
- Enforce role permissions.
- Execute Supabase query or RPC.
- Return typed JSON response.

### Recommended Resources

- `/api/leads`
- `/api/leads/[id]/stage`
- `/api/contacts`
- `/api/tasks`
- `/api/activities`
- `/api/analytics/summary`
- `/api/commissions`
- `/api/notifications`
- `/api/ai/suggestions`

## CRM Workflow

1. Lead is created manually, imported, or captured from a form.
2. Lead enters `New Lead` with owner, source, estimated value, and next action.
3. Agent logs touchpoints and moves the lead through pipeline stages.
4. Each stage change writes immutable history.
5. Tasks and follow-ups ensure the next action is never ambiguous.
6. Managers review overdue follow-ups, conversion friction, and stage aging.
7. Closed-won deals generate commission records.
8. Analytics aggregates activity, conversion, target progress, and revenue.
9. AI services can later score leads, summarize activity, and suggest next actions.

## Scalability Considerations

- Index every foreign key and common dashboard filter.
- Partition or archive high-volume activity and notification tables later if needed.
- Use materialized views or scheduled aggregate tables for analytics once event volume grows.
- Keep organization boundaries explicit to support multi-tenant RLS and future enterprise plans.
- Prefer RPCs for complex dashboard aggregations to reduce client round trips.

## Security Plan

- Enforce RLS on all tenant data.
- Store Supabase keys in environment variables.
- Never expose service-role keys to the browser.
- Validate all mutation inputs on the server.
- Rate-limit login-sensitive, invite, import, and AI endpoints.
- Audit high-risk actions such as role changes, commission changes, exports, and deleted records.
