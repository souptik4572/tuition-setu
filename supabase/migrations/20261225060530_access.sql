-- Who can see and change what in the hosted database (SPEC §19.5–19.6). The server runs every
-- request as the signed-in user, so these rules hold even if a query forgets its workspace.
create schema if not exists private;
--> statement-breakpoint
create function private.is_member(ws uuid, min_role text default 'assistant')
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.members m
    where m.workspace_id = ws
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and case min_role
            when 'owner'   then m.role = 'owner'
            when 'teacher' then m.role in ('owner', 'teacher')
            else true
          end
  );
$$;
--> statement-breakpoint
-- The only way to make a workspace: whoever calls it becomes the owner.
create function private.create_workspace(
  p_name text, p_timezone text, p_language text, p_tone text, p_report_day integer,
  p_display_name text, p_signature text, p_privacy_accepted_at timestamptz
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  ws uuid := gen_random_uuid();
  member uuid := gen_random_uuid();
begin
  if caller is null then
    raise exception 'Sign in to create a workspace' using errcode = '42501';
  end if;
  if p_privacy_accepted_at is null then
    raise exception 'The privacy notice has to be accepted first' using errcode = '23514';
  end if;
  -- Two requests at once would both count two workspaces and both make a third.
  perform pg_advisory_xact_lock(hashtextextended(caller::text, 0));
  if (select count(*) from public.members where user_id = caller and status = 'active') >= 3 then
    raise exception 'You can be in up to 3 workspaces' using errcode = '23514';
  end if;

  insert into public.workspaces (id, created_at, updated_at, name, subjects_json, default_language, tone, report_day, timezone, ai_config_json)
  values (ws, now(), now(), p_name, '[]', p_language, p_tone, p_report_day, p_timezone, '{}');
  insert into public.members (id, created_at, updated_at, workspace_id, user_id, display_name, signature, role)
  values (member, now(), now(), ws, caller, p_display_name, p_signature, 'owner');
  insert into public.audit_events (id, created_at, updated_at, workspace_id, actor_member_id, action, meta_json)
  values (gen_random_uuid(), now(), now(), ws, member, 'privacy_accepted', jsonb_build_object('acceptedAt', p_privacy_accepted_at));
  return ws;
end;
$$;
--> statement-breakpoint
create function private.guard_member_role()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (new.role, new.status) is distinct from (old.role, old.status) and not private.is_member(old.workspace_id, 'owner') then
    raise exception 'Only an owner can change roles' using errcode = '42501';
  end if;
  return new;
end;
$$;
--> statement-breakpoint
create trigger members_guard_role before update on public.members
  for each row execute function private.guard_member_role();
--> statement-breakpoint
create function private.keep_an_owner()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.role = 'owner' and old.status = 'active'
     and (tg_op = 'DELETE' or (new.role, new.status, new.workspace_id) is distinct from (old.role, old.status, old.workspace_id)) then
    -- The lock stops two owners removing each other at once. When the whole workspace is being
    -- deleted its row is already gone, and its last owner goes with it.
    perform 1 from public.workspaces where id = old.workspace_id for no key update;
    if found and not exists (
      select 1 from public.members
      where workspace_id = old.workspace_id and id <> old.id and role = 'owner' and status = 'active'
    ) then
      raise exception 'A workspace needs at least one owner' using errcode = '23514';
    end if;
  end if;
  return case tg_op when 'DELETE' then old else new end;
end;
$$;
--> statement-breakpoint
create trigger members_keep_an_owner before update or delete on public.members
  for each row execute function private.keep_an_owner();
--> statement-breakpoint
-- Supabase gives both roles every privilege on new tables, including truncate, which ignores row rules.
revoke all on all tables in schema public from anon, authenticated;
--> statement-breakpoint
alter default privileges in schema public revoke all on tables from anon, authenticated;
--> statement-breakpoint
grant select, insert, update, delete on all tables in schema public to authenticated;
--> statement-breakpoint
revoke execute on all functions in schema private from public;
--> statement-breakpoint
grant usage on schema private to authenticated;
--> statement-breakpoint
grant execute on function private.is_member, private.create_workspace to authenticated;
--> statement-breakpoint
alter table public.workspaces enable row level security;
--> statement-breakpoint
create policy workspaces_select on public.workspaces for select to authenticated using (private.is_member(id));
--> statement-breakpoint
create policy workspaces_update on public.workspaces for update to authenticated using (private.is_member(id, 'owner')) with check (private.is_member(id, 'owner'));
--> statement-breakpoint
create policy workspaces_delete on public.workspaces for delete to authenticated using (private.is_member(id, 'owner'));
--> statement-breakpoint
alter table public.members enable row level security;
--> statement-breakpoint
create policy members_select on public.members for select to authenticated using (private.is_member(workspace_id));
--> statement-breakpoint
create policy members_insert on public.members for insert to authenticated with check (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
-- Everyone edits their own name and signature; members_guard_role keeps the rest for owners.
create policy members_update on public.members for update to authenticated
  using (private.is_member(workspace_id, 'owner') or (user_id = (select auth.uid()) and private.is_member(workspace_id)))
  with check (private.is_member(workspace_id, 'owner') or (user_id = (select auth.uid()) and private.is_member(workspace_id)));
--> statement-breakpoint
create policy members_delete on public.members for delete to authenticated using (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
alter table public.students enable row level security;
--> statement-breakpoint
create policy students_select on public.students for select to authenticated using (private.is_member(workspace_id));
--> statement-breakpoint
create policy students_insert on public.students for insert to authenticated with check (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
create policy students_update on public.students for update to authenticated using (private.is_member(workspace_id, 'teacher')) with check (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
create policy students_delete on public.students for delete to authenticated using (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
alter table public.cycles enable row level security;
--> statement-breakpoint
create policy cycles_select on public.cycles for select to authenticated using (private.is_member(workspace_id));
--> statement-breakpoint
create policy cycles_insert on public.cycles for insert to authenticated with check (private.is_member(workspace_id));
--> statement-breakpoint
create policy cycles_update on public.cycles for update to authenticated using (private.is_member(workspace_id, 'teacher')) with check (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
create policy cycles_delete on public.cycles for delete to authenticated using (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
alter table public.note_inputs enable row level security;
--> statement-breakpoint
create policy note_inputs_select on public.note_inputs for select to authenticated using (private.is_member(workspace_id));
--> statement-breakpoint
create policy note_inputs_insert on public.note_inputs for insert to authenticated with check (private.is_member(workspace_id));
--> statement-breakpoint
create policy note_inputs_update on public.note_inputs for update to authenticated using (private.is_member(workspace_id)) with check (private.is_member(workspace_id));
--> statement-breakpoint
create policy note_inputs_delete on public.note_inputs for delete to authenticated using (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
alter table public.extracted_entries enable row level security;
--> statement-breakpoint
create policy extracted_entries_select on public.extracted_entries for select to authenticated using (private.is_member(workspace_id));
--> statement-breakpoint
create policy extracted_entries_insert on public.extracted_entries for insert to authenticated with check (private.is_member(workspace_id));
--> statement-breakpoint
create policy extracted_entries_update on public.extracted_entries for update to authenticated using (private.is_member(workspace_id)) with check (private.is_member(workspace_id));
--> statement-breakpoint
create policy extracted_entries_delete on public.extracted_entries for delete to authenticated using (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
alter table public.assessments enable row level security;
--> statement-breakpoint
create policy assessments_select on public.assessments for select to authenticated using (private.is_member(workspace_id));
--> statement-breakpoint
create policy assessments_insert on public.assessments for insert to authenticated with check (private.is_member(workspace_id));
--> statement-breakpoint
create policy assessments_update on public.assessments for update to authenticated using (private.is_member(workspace_id, 'teacher')) with check (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
create policy assessments_delete on public.assessments for delete to authenticated using (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
alter table public.drafts enable row level security;
--> statement-breakpoint
create policy drafts_select on public.drafts for select to authenticated using (private.is_member(workspace_id));
--> statement-breakpoint
create policy drafts_insert on public.drafts for insert to authenticated with check (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
create policy drafts_update on public.drafts for update to authenticated using (private.is_member(workspace_id, 'teacher')) with check (private.is_member(workspace_id, 'teacher'));
--> statement-breakpoint
create policy drafts_delete on public.drafts for delete to authenticated using (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
alter table public.ai_runs enable row level security;
--> statement-breakpoint
create policy ai_runs_select on public.ai_runs for select to authenticated using (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
create policy ai_runs_insert on public.ai_runs for insert to authenticated with check (private.is_member(workspace_id));
--> statement-breakpoint
alter table public.audit_events enable row level security;
--> statement-breakpoint
create policy audit_events_select on public.audit_events for select to authenticated using (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
create policy audit_events_insert on public.audit_events for insert to authenticated with check (private.is_member(workspace_id));
--> statement-breakpoint
alter table public.invitations enable row level security;
--> statement-breakpoint
create policy invitations_select on public.invitations for select to authenticated using (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
create policy invitations_insert on public.invitations for insert to authenticated with check (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
create policy invitations_update on public.invitations for update to authenticated using (private.is_member(workspace_id, 'owner')) with check (private.is_member(workspace_id, 'owner'));
--> statement-breakpoint
create policy invitations_delete on public.invitations for delete to authenticated using (private.is_member(workspace_id, 'owner'));
