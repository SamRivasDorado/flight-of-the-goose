-- =====================================================================
-- Holiday allowances (added 9 Dec 2026).
--
-- days_off.kind: 'holiday' uses up the person's allowance; 'away' (conference, work trip)
--   and 'other' (other leave) only mark them as away. Existing rows become 'holiday'.
-- member_calendars: the holiday calendars a person follows (where they are based, e.g.
--   Comunidad de Madrid + Madrid city). Their public holidays, like weekends, are not
--   counted when a holiday is taken. Everyone in the workspace sees who follows what;
--   admins and managers set it.
-- leave_allowances: a person's holiday days for a year, plus days carried over from the
--   year before. Admins and managers set them; only the person, managers and admins see them.
--   A year without its own row uses the days of the most recent earlier year (in the app).
-- =====================================================================

alter table days_off add column if not exists kind text not null default 'holiday';
do $$ begin
  alter table days_off add constraint days_off_kind_check check (kind in ('holiday', 'away', 'other'));
exception when duplicate_object then null; end $$;

create table if not exists member_calendars (
  member_id     uuid not null references workspace_members on delete cascade,
  calendar_id   uuid not null references holiday_calendars on delete cascade,
  workspace_id  uuid not null references workspaces on delete cascade,
  primary key (member_id, calendar_id)
);
create index if not exists member_calendars_ws_idx on member_calendars (workspace_id);

create table if not exists leave_allowances (
  member_id     uuid not null references workspace_members on delete cascade,
  workspace_id  uuid not null references workspaces on delete cascade,
  year          int  not null check (year between 2000 and 2100),
  days          numeric(5,1) not null check (days >= 0 and days <= 366),
  carried       numeric(5,1) not null default 0 check (carried >= 0 and carried <= 366),
  updated_at    timestamptz not null default now(),
  primary key (member_id, year)
);
create index if not exists leave_allowances_ws_idx on leave_allowances (workspace_id);

alter table member_calendars enable row level security;
alter table leave_allowances enable row level security;
grant select, insert, update, delete on member_calendars, leave_allowances to authenticated;

drop policy if exists mcal_read on member_calendars;
create policy mcal_read on member_calendars for select using (in_workspace(workspace_id));
drop policy if exists mcal_write on member_calendars;
create policy mcal_write on member_calendars for all
  using (sees_all(workspace_id))
  with check (sees_all(workspace_id)
    and exists (select 1 from workspace_members m where m.id = member_id and m.workspace_id = member_calendars.workspace_id)
    and exists (select 1 from holiday_calendars c where c.id = calendar_id and c.workspace_id = member_calendars.workspace_id));

drop policy if exists allow_read on leave_allowances;
create policy allow_read on leave_allowances for select
  using (member_id = my_member_id(workspace_id) or sees_all(workspace_id));
drop policy if exists allow_write on leave_allowances;
create policy allow_write on leave_allowances for all
  using (sees_all(workspace_id))
  with check (sees_all(workspace_id)
    and exists (select 1 from workspace_members m where m.id = member_id and m.workspace_id = leave_allowances.workspace_id));
