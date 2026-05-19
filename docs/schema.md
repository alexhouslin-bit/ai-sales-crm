# PostgreSQL Schema

The canonical executable schema lives in `supabase/migrations/0001_initial_schema.sql`. This document summarizes table ownership, intent, and security posture.

## Core Tables

- `profiles`: public user profile linked to `auth.users`.
- `organizations`: tenant boundary.
- `organization_memberships`: user role inside an organization.
- `teams`: manager-owned sales teams.
- `team_members`: users assigned to teams.
- `pipeline_stages`: configurable ordered sales stages.
- `leads`: active sales opportunities.
- `lead_stage_history`: immutable stage movement log.
- `contacts`: relationship records that can exist with or without active opportunities.
- `activities`: calls, meetings, emails, WhatsApp notes, notes, and document references.
- `tasks`: reminders, recurring follow-ups, and priority work.
- `targets`: individual or team goals.
- `commissions`: earned, pending, approved, and paid commission records.
- `notifications`: in-app notification records.
- `analytics_snapshots`: future aggregate cache for faster dashboards.
- `ai_insights`: prepared storage for future AI suggestions, summaries, scoring, and sentiment.

## RLS Strategy

- Super admins can access all rows for their organizations.
- Managers can access organization rows plus team-scoped records where appropriate.
- Agents can access assigned or owned leads, contacts, tasks, activities, commissions, and notifications.
- Mutations are separated from reads so agents cannot alter organization settings, role assignments, or commission approvals.

## Indexing Strategy

- Every `organization_id` is indexed.
- Every owner or assignee field is indexed.
- Dashboard filters such as status, due date, stage, source, and created date are indexed.
- Stage history and activities are indexed by lead/contact and timestamp.
