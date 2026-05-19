create extension if not exists "uuid-ossp";

create type public.app_role as enum ('super_admin', 'sales_manager', 'sales_agent');
create type public.lead_status as enum ('open', 'won', 'lost', 'archived');
create type public.activity_type as enum ('call', 'meeting', 'email', 'whatsapp', 'note', 'document');
create type public.task_priority as enum ('low', 'medium', 'high', 'urgent');
create type public.task_status as enum ('open', 'completed', 'cancelled');
create type public.commission_status as enum ('pending', 'approved', 'paid', 'void');
create type public.notification_type as enum ('task_due', 'task_overdue', 'lead_assigned', 'target_alert', 'commission_update', 'system');
create type public.ai_insight_type as enum ('lead_score', 'follow_up', 'summary', 'sentiment', 'email_draft', 'sales_insight');
create type public.lead_priority as enum ('low', 'medium', 'high', 'urgent');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  logo_url text,
  brand_color text default '#111827',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_memberships (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null default 'sales_agent',
  is_active boolean not null default true,
  invited_by uuid references public.profiles(id),
  joined_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table public.teams (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  manager_user_id uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.team_members (
  id uuid primary key default uuid_generate_v4(),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (team_id, user_id)
);

create table public.pipeline_stages (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  position int not null,
  probability numeric(5,2) not null default 0,
  is_won boolean not null default false,
  is_lost boolean not null default false,
  created_at timestamptz not null default now(),
  unique (organization_id, position)
);

create table public.contacts (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  owner_user_id uuid references public.profiles(id),
  full_name text not null,
  email text,
  phone text,
  company text,
  tags text[] not null default '{}',
  relationship_score int not null default 50 check (relationship_score between 0 and 100),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  stage_id uuid not null references public.pipeline_stages(id),
  assigned_user_id uuid references public.profiles(id),
  full_name text not null,
  phone text,
  email text,
  company text,
  notes text,
  tags text[] not null default '{}',
  lead_source text,
  priority public.lead_priority not null default 'medium',
  lead_score int not null default 50 check (lead_score between 0 and 100),
  communication_channels text[] not null default '{}',
  last_contact_at timestamptz,
  next_follow_up_at timestamptz,
  estimated_value numeric(14,2) not null default 0,
  status public.lead_status not null default 'open',
  lost_reason text,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lead_stage_history (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  from_stage_id uuid references public.pipeline_stages(id),
  to_stage_id uuid not null references public.pipeline_stages(id),
  changed_by uuid references public.profiles(id),
  note text,
  created_at timestamptz not null default now()
);

create table public.activities (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  actor_user_id uuid references public.profiles(id),
  type public.activity_type not null,
  title text not null,
  body text,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  assigned_user_id uuid references public.profiles(id),
  created_by uuid references public.profiles(id),
  title text not null,
  description text,
  due_at timestamptz,
  recurrence_rule text,
  priority public.task_priority not null default 'medium',
  status public.task_status not null default 'open',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.targets (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  team_id uuid references public.teams(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  metric text not null,
  target_value numeric(14,2) not null,
  period_start date not null,
  period_end date not null,
  created_at timestamptz not null default now()
);

create table public.commissions (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  user_id uuid not null references public.profiles(id),
  deal_value numeric(14,2) not null,
  commission_rate numeric(6,4) not null,
  commission_amount numeric(14,2) generated always as (deal_value * commission_rate) stored,
  status public.commission_status not null default 'pending',
  approved_by uuid references public.profiles(id),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  body text,
  read_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.analytics_snapshots (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  scope text not null,
  scope_id uuid,
  period_start date not null,
  period_end date not null,
  metrics jsonb not null,
  created_at timestamptz not null default now()
);

create table public.ai_insights (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  type public.ai_insight_type not null,
  prompt_version text,
  content jsonb not null,
  confidence numeric(5,2),
  created_at timestamptz not null default now()
);

create index idx_memberships_org_user on public.organization_memberships(organization_id, user_id);
create index idx_teams_org on public.teams(organization_id);
create index idx_team_members_user on public.team_members(user_id);
create index idx_stages_org_position on public.pipeline_stages(organization_id, position);
create index idx_contacts_org_owner on public.contacts(organization_id, owner_user_id);
create index idx_leads_org_stage on public.leads(organization_id, stage_id);
create index idx_leads_org_assigned on public.leads(organization_id, assigned_user_id);
create index idx_leads_follow_up on public.leads(organization_id, next_follow_up_at) where status = 'open';
create index idx_lead_history_lead_created on public.lead_stage_history(lead_id, created_at desc);
create index idx_activities_org_time on public.activities(organization_id, occurred_at desc);
create index idx_activities_lead_time on public.activities(lead_id, occurred_at desc);
create index idx_tasks_org_due on public.tasks(organization_id, due_at) where status = 'open';
create index idx_tasks_assigned_status on public.tasks(assigned_user_id, status, due_at);
create index idx_targets_org_period on public.targets(organization_id, period_start, period_end);
create index idx_commissions_user_status on public.commissions(user_id, status);
create index idx_notifications_user_read on public.notifications(user_id, read_at, created_at desc);
create index idx_ai_insights_org_type on public.ai_insights(organization_id, type, created_at desc);

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.pipeline_stages enable row level security;
alter table public.contacts enable row level security;
alter table public.leads enable row level security;
alter table public.lead_stage_history enable row level security;
alter table public.activities enable row level security;
alter table public.tasks enable row level security;
alter table public.targets enable row level security;
alter table public.commissions enable row level security;
alter table public.notifications enable row level security;
alter table public.analytics_snapshots enable row level security;
alter table public.ai_insights enable row level security;

create or replace function public.is_org_member(org_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.organization_memberships
    where organization_id = org_id
      and user_id = auth.uid()
      and is_active = true
  );
$$;

create or replace function public.has_org_role(org_id uuid, allowed_roles public.app_role[])
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.organization_memberships
    where organization_id = org_id
      and user_id = auth.uid()
      and role = any(allowed_roles)
      and is_active = true
  );
$$;

create policy "profiles are visible to authenticated users"
on public.profiles for select
to authenticated
using (true);

create policy "users create own profile"
on public.profiles for insert
to authenticated
with check (id = auth.uid());

create policy "users update own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "authenticated users create organizations"
on public.organizations for insert
to authenticated
with check (created_by = auth.uid());

create policy "members view organizations"
on public.organizations for select
to authenticated
using (public.is_org_member(id));

create policy "super admins update organizations"
on public.organizations for update
to authenticated
using (public.has_org_role(id, array['super_admin']::public.app_role[]))
with check (public.has_org_role(id, array['super_admin']::public.app_role[]));

create policy "members view memberships"
on public.organization_memberships for select
to authenticated
using (public.is_org_member(organization_id));

create policy "super admins manage memberships"
on public.organization_memberships for all
to authenticated
using (public.has_org_role(organization_id, array['super_admin']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin']::public.app_role[]));

create policy "members read organization tables"
on public.teams for select
to authenticated
using (public.is_org_member(organization_id));

create policy "managers manage teams"
on public.teams for all
to authenticated
using (public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[]));

create policy "members read team members"
on public.team_members for select
to authenticated
using (exists (
  select 1 from public.teams t
  where t.id = team_id and public.is_org_member(t.organization_id)
));

create policy "members read stages"
on public.pipeline_stages for select
to authenticated
using (public.is_org_member(organization_id));

create policy "admins manage stages"
on public.pipeline_stages for all
to authenticated
using (public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[]));

create policy "members read contacts"
on public.contacts for select
to authenticated
using (public.is_org_member(organization_id));

create policy "agents manage owned contacts"
on public.contacts for all
to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or owner_user_id = auth.uid()
)
with check (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or owner_user_id = auth.uid()
);

create policy "members read leads"
on public.leads for select
to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or assigned_user_id = auth.uid()
);

create policy "members manage assigned leads"
on public.leads for all
to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or assigned_user_id = auth.uid()
)
with check (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or assigned_user_id = auth.uid()
);

create policy "members read lead history"
on public.lead_stage_history for select
to authenticated
using (public.is_org_member(organization_id));

create policy "members create lead history"
on public.lead_stage_history for insert
to authenticated
with check (public.is_org_member(organization_id));

create policy "members read activities"
on public.activities for select
to authenticated
using (public.is_org_member(organization_id));

create policy "members create activities"
on public.activities for insert
to authenticated
with check (public.is_org_member(organization_id));

create policy "members read tasks"
on public.tasks for select
to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or assigned_user_id = auth.uid()
  or created_by = auth.uid()
);

create policy "members manage own tasks"
on public.tasks for all
to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or assigned_user_id = auth.uid()
  or created_by = auth.uid()
)
with check (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or assigned_user_id = auth.uid()
  or created_by = auth.uid()
);

create policy "managers read targets"
on public.targets for select
to authenticated
using (public.is_org_member(organization_id));

create policy "managers manage targets"
on public.targets for all
to authenticated
using (public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[]));

create policy "users read commissions"
on public.commissions for select
to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[])
  or user_id = auth.uid()
);

create policy "admins manage commissions"
on public.commissions for all
to authenticated
using (public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','sales_manager']::public.app_role[]));

create policy "users read own notifications"
on public.notifications for select
to authenticated
using (user_id = auth.uid());

create policy "users update own notifications"
on public.notifications for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "members read analytics"
on public.analytics_snapshots for select
to authenticated
using (public.is_org_member(organization_id));

create policy "members read ai insights"
on public.ai_insights for select
to authenticated
using (public.is_org_member(organization_id));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  org_id uuid;
  org_name text;
  org_slug text;
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1), 'New user'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;

  org_name := coalesce(new.raw_user_meta_data->>'organization_name', 'My Organization');
  org_slug := lower(regexp_replace(org_name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substr(new.id::text, 1, 8);

  insert into public.organizations (name, slug, created_by)
  values (org_name, org_slug, new.id)
  returning id into org_id;

  insert into public.organization_memberships (organization_id, user_id, role)
  values (org_id, new.id, 'super_admin');

  insert into public.pipeline_stages (organization_id, name, position, probability, is_won, is_lost)
  values
    (org_id, 'New Lead', 1, 5, false, false),
    (org_id, 'Contacted', 2, 12, false, false),
    (org_id, 'Follow-Up', 3, 20, false, false),
    (org_id, 'Interested', 4, 35, false, false),
    (org_id, 'Meeting Scheduled', 5, 50, false, false),
    (org_id, 'Proposal Sent', 6, 65, false, false),
    (org_id, 'Negotiation', 7, 80, false, false),
    (org_id, 'Closed Won', 8, 100, true, false),
    (org_id, 'Closed Lost', 9, 0, false, true);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
