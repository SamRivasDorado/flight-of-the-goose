-- Language: each person chooses Spanish or English (picture menu or Your profile).
-- Kept with the profile so it follows them to any computer, and so Goose's emails
-- can later be written in it. Empty means "not chosen yet": the app then follows
-- the browser's language and saves that.

alter table profiles add column if not exists language text;
do $$ begin
  alter table profiles add constraint profiles_language_check check (language in ('en', 'es'));
exception when duplicate_object then null; end $$;

create or replace function set_my_language(p_lang text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_lang is null or p_lang not in ('en', 'es') then raise exception 'Unknown language.'; end if;
  update profiles set language = p_lang where id = auth.uid();
end $$;

revoke all on function set_my_language(text) from public;
grant execute on function set_my_language(text) to authenticated;
