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

-- =====================================================================
-- Emails in each person's language (Spanish or English).
--  * Notifications and the test email: the recipient's profiles.language.
--  * Invitations: the language of the person who invites (the invited person
--    has no profile yet). The link opens the sign-up form in that language.
--  * Access approvals: the language of the website page the request came from
--    (access_requests.language, sent by the website through request_access).
-- The app's "See an example" (src/lib/emails.ts renderEmail) draws the same email: keep them in step.
-- =====================================================================

-- ---------- the notification email, now with a language ----------
drop function if exists email_render(jsonb, text);
create or replace function email_render(p_items jsonb, p_name text, p_lang text default 'en') returns jsonb
language plpgsql stable set search_path = public as $$
declare
  es boolean := p_lang = 'es';
  it jsonb;
  n int := jsonb_array_length(p_items);
  n_due int := (select count(*) from jsonb_array_elements(p_items) x where x->>'kind' = 'due');
  several_ws boolean := (select count(distinct x->>'workspace') > 1 from jsonb_array_elements(p_items) x);
  v_ws text := null;
  v_html text := '';
  v_text text := '';
  v_line text;
  v_verb text;
  v_subject text;
  v_someone text := case when es then 'Alguien' else 'Someone' end;
  v_untitled text := case when es then 'Tarea sin título' else 'Untitled task' end;
  v_due text := case when es then 'Vence mañana:' else 'Due tomorrow:' end;
  v_hello text;
  app constant text := 'https://flightofthegoose.com/app/';
begin
  for it in select x from jsonb_array_elements(p_items) x loop
    v_verb := case when es then case it->>'kind'
        when 'mention'  then case when it->>'where' = 'note' then 'te ha mencionado en el cuaderno:' else 'te ha mencionado en' end
        when 'comment'  then 'ha comentado en tu tarea'
        when 'reply'    then case when it->>'where' = 'note' then 'ha respondido en el cuaderno:' else 'ha respondido en' end
        when 'assigned' then 'te ha asignado la tarea'
        when 'help'     then 'se ofrece a ayudarte con'
        when 'answer'   then case when it->>'excerpt' = 'accepted' then 'ha aceptado tu ayuda con' else 'ha dicho «no, gracias» a tu ayuda con' end
        when 'due'      then v_due
        else 'ha actualizado' end
      else case it->>'kind'
        when 'mention'  then case when it->>'where' = 'note' then 'mentioned you in the notebook:' else 'mentioned you on' end
        when 'comment'  then 'commented on your task'
        when 'reply'    then case when it->>'where' = 'note' then 'replied in the notebook:' else 'replied on' end
        when 'assigned' then 'gave you the task'
        when 'help'     then 'offered to help with'
        when 'answer'   then case when it->>'excerpt' = 'accepted' then 'accepted your offer to help with' else 'said no thanks to your offer to help with' end
        when 'due'      then v_due
        else 'updated' end end;
    v_line := case when it->>'kind' = 'due' then v_verb else coalesce(nullif(it->>'actor', ''), v_someone) || ' ' || v_verb end
      || ' ' || coalesce(nullif(it->>'title', ''), v_untitled);
    if several_ws and it->>'workspace' is distinct from v_ws then
      v_ws := it->>'workspace';
      v_html := v_html || '<tr><td style="padding:18px 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b6d73">' || email_esc(v_ws) || '</td></tr>';
      v_text := v_text || E'\n' || upper(v_ws) || E'\n';
    end if;
    v_html := v_html || '<tr><td style="padding:12px 0;border-top:1px solid #ecebe6">'
      || '<div style="line-height:1.45">'
      || case when it->>'kind' = 'due' then '<span style="color:#b5561d;font-weight:bold">' || v_due || '</span>'
              else '<b>' || email_esc(coalesce(nullif(it->>'actor', ''), v_someone)) || '</b> ' || email_esc(v_verb) end
      || ' <a href="' || email_esc(coalesce(it->>'link', app)) || '" style="color:#1b1c1f;font-weight:bold">' || email_esc(coalesce(nullif(it->>'title', ''), v_untitled)) || '</a></div>'
      || case when coalesce(it->>'excerpt', '') <> '' and it->>'kind' not in ('answer', 'due', 'assigned')
              then '<div style="margin-top:6px;padding:8px 12px;background:#f6f5f0;border-left:3px solid #f28c28;border-radius:6px;color:#3a3b3f;font-size:14px;line-height:1.45">'
                   || email_esc(case when length(it->>'excerpt') > 280 then left(it->>'excerpt', 277) || '…' else it->>'excerpt' end) || '</div>'
              else '' end
      || case when coalesce(it->>'project', '') <> '' then '<div style="margin-top:4px;color:#8a8c91;font-size:12px">' || email_esc(it->>'project') || '</div>' else '' end
      || '</td></tr>';
    v_text := v_text || '- ' || v_line
      || case when coalesce(it->>'excerpt', '') <> '' and it->>'kind' not in ('answer', 'due', 'assigned') then E'\n  "' || left(it->>'excerpt', 280) || '"' else '' end
      || E'\n  ' || coalesce(it->>'link', app) || E'\n';
  end loop;

  v_subject := case
    when n = 1 then v_line
    when n_due = n then case when es then n || ' de tus tareas vencen mañana' else n || ' of your tasks are due tomorrow' end
    else case when es then n || ' novedades para ti en Goose' else n || ' updates for you in Goose' end end;
  v_hello := case when es then case when coalesce(p_name, '') = '' then 'Hola:' else 'Hola, ' || email_esc(p_name) || ':' end
                  else 'Hello ' || email_esc(coalesce(nullif(p_name, ''), 'there')) || ',' end;

  return jsonb_build_object(
    'subject', v_subject,
    'html', '<div style="background:#f6f5f0;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1b1c1f">'
      || '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden">'
      || '<div style="background:#1b1c1f;padding:14px 22px"><img src="' || app || 'goose-tile-96.png" width="32" height="32" alt="" style="vertical-align:middle;border-radius:8px">'
      || '<span style="color:#ffffff;font-weight:bold;font-size:17px;vertical-align:middle;margin-left:10px">Goose</span></div>'
      || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
      || '<td height="4" style="height:4px;font-size:0;line-height:0;background:#F4CB5D" bgcolor="#F4CB5D">&nbsp;</td>'
      || '<td height="4" style="height:4px;font-size:0;line-height:0;background:#6B9160" bgcolor="#6B9160">&nbsp;</td>'
      || '<td height="4" style="height:4px;font-size:0;line-height:0;background:#5D7A4B" bgcolor="#5D7A4B">&nbsp;</td>'
      || '<td height="4" style="height:4px;font-size:0;line-height:0;background:#E5A957" bgcolor="#E5A957">&nbsp;</td></tr></table>'
      || '<div style="padding:20px 22px 8px"><p style="margin:0 0 6px;font-size:16px">' || v_hello || '</p>'
      || '<p style="margin:0;color:#6b6d73;font-size:14px">' || case
           when es then case when n = 1 then 'Esto es lo que ha pasado en Goose.' else 'Esto es lo que ha pasado en Goose desde nuestro último correo.' end
           else case when n = 1 then 'Here is what happened in Goose.' else 'Here is what happened in Goose since we last wrote.' end end || '</p>'
      || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;font-size:15px">' || v_html || '</table></div>'
      || '<div style="padding:8px 22px 22px"><a href="' || app || '" style="display:inline-block;background:#f28c28;color:#1b1c1f;text-decoration:none;font-weight:bold;padding:11px 18px;border-radius:10px">'
      || case when es then 'Abrir Goose' else 'Open Goose' end || '</a></div>'
      || '<div style="padding:14px 22px;border-top:1px solid #ecebe6;color:#8a8c91;font-size:12px;line-height:1.5">'
      || case when es then 'Recibes estos correos porque usas Goose. Elige cuáles y cada cuánto en <a href="' || app || '#/emails" style="color:#6b6d73">tus ajustes de correo</a>.'
              else 'You get these emails because you use Goose. Choose which ones, and how often, in <a href="' || app || '#/emails" style="color:#6b6d73">your email settings</a>.' end
      || '</div></div></div>',
    'text', case when es then case when coalesce(p_name, '') = '' then 'Hola:' else 'Hola, ' || p_name || ':' end
                 else 'Hello ' || coalesce(nullif(p_name, ''), 'there') || ',' end || E'\n\n' || v_text
      || case when es then E'\nAbrir Goose: ' || app || E'\nElige qué correos recibes: ' || app || '#/emails' || E'\n'
              else E'\nOpen Goose: ' || app || E'\nChoose which emails you get: ' || app || '#/emails' || E'\n' end);
end $$;
revoke execute on function email_render(jsonb, text, text) from public, anon, authenticated;

-- ---------- sending: each person's email in their language ----------
create or replace function send_goose_emails(p_morning boolean default false) returns int
language plpgsql security definer set search_path = public as $$
declare
  v_key   text;
  v_batch jsonb := '[]';
  v_sent  int := 0;
  v_ids   uuid[] := '{}';
  u       record;
  v_mail  jsonb;
begin
  begin
    execute $q$select decrypted_secret from vault.decrypted_secrets where name = 'resend_api_key'$q$ into v_key;
  exception when others then v_key := null; end;
  if v_key is null then return 0; end if;
  if p_morning then
    perform queue_due_tomorrow();
    delete from email_outbox where created_at < now() - interval '30 days';
    delete from email_outbox where sent_at is null and created_at < now() - interval '7 days';
  end if;

  -- set aside what the person switched off or what no longer applies
  update email_outbox o set sent_at = now(), skipped = true
  from workspace_members m left join email_prefs p on p.user_id = m.user_id
  where o.sent_at is null and m.id = o.member_id and (
    m.status <> 'active' or m.user_id is null
    or not coalesce(p.enabled, false)
    or (o.kind = 'mention' and not coalesce(p.mentions, true))
    or (o.kind in ('comment', 'reply') and not coalesce(p.comments, true))
    or (o.kind = 'assigned' and not coalesce(p.assigned, true))
    or (o.kind in ('help', 'answer') and not coalesce(p.help, true))
    or (o.kind = 'due' and not coalesce(p.due, true))
    or (o.task_id is not null and not member_sees_task(o.member_id, o.task_id))
    or (o.note_id is not null and not member_sees_note(o.member_id, o.note_id))
    or (o.kind in ('assigned', 'due') and not exists (select 1 from tasks t where t.id = o.task_id and t.assignee_member_id = o.member_id and t.status <> 'done'))
    or (o.kind = 'due' and not exists (select 1 from tasks t where t.id = o.task_id and t.due_date = current_date + 1)));

  -- one email per person, in their language
  for u in
    select m.user_id, au.email::text as email,
           coalesce(nullif(pr.full_name, ''), min(m.display_name)) as name,
           coalesce(pr.language, 'en') as lang,
           array_agg(o.id order by o.created_at) as ids,
           jsonb_agg(jsonb_build_object(
             'kind', o.kind,
             'actor', a.display_name,
             'title', case when o.task_id is not null then coalesce(nullif(t.title, ''), case when pr.language = 'es' then 'Tarea sin título' else 'Untitled task' end)
                           else coalesce((select l from unnest(string_to_array(n.body, E'\n')) l where btrim(l) <> '' limit 1),
                                         case when pr.language = 'es' then 'Entrada del cuaderno' else 'Notebook entry' end) end,
             'where', case when o.note_id is not null then 'note' else 'task' end,
             'project', coalesce(tp.name, np.name, ''),
             'excerpt', o.excerpt,
             'workspace', w.name,
             'link', 'https://flightofthegoose.com/app/#/go/' || o.workspace_id
                     || case when o.task_id is not null then '/task/' || o.task_id else '/note/' || n.project_id || '/' || o.note_id end)
             order by w.name, (o.kind = 'due') desc, o.created_at) as items
    from email_outbox o
    join workspace_members m on m.id = o.member_id
    join auth.users au on au.id = m.user_id
    join workspaces w on w.id = o.workspace_id
    left join profiles pr on pr.id = m.user_id
    left join email_prefs p on p.user_id = m.user_id
    left join workspace_members a on a.id = o.actor_member_id
    left join tasks t on t.id = o.task_id
    left join projects tp on tp.id = t.project_id
    left join notes n on n.id = o.note_id
    left join projects np on np.id = n.project_id
    where o.sent_at is null
    group by m.user_id, au.email, pr.full_name, pr.language, p.timing
    having p_morning
        or (coalesce(p.timing, 'soon') = 'soon'
            and (max(o.created_at) < now() - interval '1 minute' or min(o.created_at) < now() - interval '10 minutes'))
  loop
    v_mail := email_render(u.items, u.name, u.lang);
    v_batch := v_batch || jsonb_build_array(jsonb_build_object(
      'from', 'Goose <noreply@flightofthegoose.com>', 'to', jsonb_build_array(u.email),
      'subject', v_mail->>'subject', 'html', v_mail->>'html', 'text', v_mail->>'text'));
    v_ids := v_ids || u.ids;
    v_sent := v_sent + 1;
    if jsonb_array_length(v_batch) = 100 then   -- Resend takes up to 100 emails per call
      perform net.http_post(url := 'https://api.resend.com/emails/batch',
        headers := jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'), body := v_batch);
      v_batch := '[]';
    end if;
  end loop;
  if jsonb_array_length(v_batch) > 0 then
    perform net.http_post(url := 'https://api.resend.com/emails/batch',
      headers := jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'), body := v_batch);
  end if;
  update email_outbox set sent_at = now() where id = any(v_ids);
  return v_sent;
end $$;
revoke execute on function send_goose_emails(boolean) from public, anon, authenticated;

-- ---------- "Send me a test email", in your language ----------
create or replace function send_test_email() returns text
language plpgsql security definer set search_path = public as $$
declare
  v_key   text;
  v_email text;
  v_name  text;
  v_lang  text;
  v_last  timestamptz;
  v_mail  jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select email::text into v_email from auth.users where id = auth.uid();
  select full_name, coalesce(language, 'en') into v_name, v_lang from profiles where id = auth.uid();
  select test_sent_at into v_last from email_prefs where user_id = auth.uid();
  if v_last > now() - interval '1 minute' then return 'wait'; end if;
  begin
    execute $q$select decrypted_secret from vault.decrypted_secrets where name = 'resend_api_key'$q$ into v_key;
  exception when others then v_key := null; end;
  if v_key is null then return 'not_ready'; end if;
  v_mail := email_render(jsonb_build_array(
    jsonb_build_object('kind', 'mention', 'actor', 'Goose',
      'title', case when v_lang = 'es' then 'Este es un correo de prueba' else 'This is a test email' end,
      'excerpt', case when v_lang = 'es'
        then 'Si puedes leer esto, Goose puede llegar hasta ti. Los correos reales muestran menciones, comentarios, tareas que te asignan, ofrecimientos de ayuda y tareas que vencen mañana.'
        else 'If you can read this, Goose can reach you. Real emails list mentions, comments, tasks given to you, offers of help and tasks due tomorrow.' end,
      'link', 'https://flightofthegoose.com/app/#/emails', 'workspace', '')), v_name, v_lang);
  perform net.http_post(url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'),
    body := jsonb_build_object('from', 'Goose <noreply@flightofthegoose.com>', 'to', jsonb_build_array(v_email),
      'subject', case when v_lang = 'es' then 'Correo de prueba de Goose' else 'Goose test email' end, 'html', v_mail->>'html', 'text', v_mail->>'text'));
  insert into email_prefs (user_id, test_sent_at) values (auth.uid(), now())
    on conflict (user_id) do update set test_sent_at = now();
  return 'sent';
end $$;
revoke execute on function send_test_email() from public, anon;
grant execute on function send_test_email() to authenticated;

-- ---------- access requests remember the language of the website page ----------
alter table access_requests add column if not exists language text;
drop function if exists request_access(text, text, text);
create or replace function request_access(p_email text, p_name text default '', p_note text default '', p_lang text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_email citext := lower(trim(coalesce(p_email, '')));
begin
  if v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' or length(v_email) > 200 then
    raise exception 'Enter a valid email address.';
  end if;
  insert into access_requests (email, name, note, language)
  values (v_email, left(trim(coalesce(p_name, '')), 120), left(trim(coalesce(p_note, '')), 1000), case when p_lang in ('en', 'es') then p_lang end)
  on conflict (email) do nothing;
end $$;
-- only the website's "request-access" function (which checks the CAPTCHA first) may call it
revoke all on function request_access(text, text, text, text) from public, anon, authenticated;
grant execute on function request_access(text, text, text, text) to service_role;

-- ---------- approval email in the request's language ----------
create or replace function send_approval_email()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  es     boolean := new.language = 'es';
  v_key  text;
  v_nm   text := replace(replace(replace(coalesce(nullif(trim(new.name), ''), ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
  v_mail text := replace(replace(new.email::text, '&', '&amp;'), '<', '&lt;');
  v_link text := join_link(new.email::text) || case when new.language = 'es' then '&lang=es' else '' end;
begin
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    new.decided_at := now();
    begin
      execute $q$select decrypted_secret from vault.decrypted_secrets where name = 'resend_api_key'$q$ into v_key;
      if v_key is not null then
        perform net.http_post(
          url := 'https://api.resend.com/emails',
          headers := jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'),
          body := jsonb_build_object(
            'from', 'Goose <noreply@flightofthegoose.com>',
            'to', jsonb_build_array(new.email::text),
            'subject', case when es then 'Tu plaza en Goose está lista' else 'Your place in Goose is ready' end,
            'html', '<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#1b1c1f">'
              || case when es then
                   '<h2 style="margin:0 0 12px">Te damos la bienvenida a Goose' || case when v_nm <> '' then ', ' || v_nm else '' end || '</h2>'
                   || '<p style="line-height:1.55">Tu solicitud ha sido aprobada. Ya puedes crear tu cuenta con esta dirección de correo (' || v_mail || ').</p>'
                   || '<p style="margin:24px 0"><a href="' || v_link || '" style="background:#f28c28;color:#1b1c1f;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;display:inline-block">Crea tu cuenta</a></p>'
                   || '<p style="color:#6b6d73;font-size:13px">Elige una contraseña y confirma el correo que te enviaremos. ¿Ya tienes una cuenta de Goose con esta dirección? Inicia sesión en https://flightofthegoose.com/app/</p></div>'
                 else
                   '<h2 style="margin:0 0 12px">Welcome to Goose, ' || coalesce(nullif(v_nm, ''), 'there') || '</h2>'
                   || '<p style="line-height:1.55">Your request was approved. You can now create your account with this email address (' || v_mail || ').</p>'
                   || '<p style="margin:24px 0"><a href="' || v_link || '" style="background:#f28c28;color:#1b1c1f;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;display:inline-block">Create your account</a></p>'
                   || '<p style="color:#6b6d73;font-size:13px">Pick a password and confirm the email we send you. Already have a Goose account with this address? Just sign in at https://flightofthegoose.com/app/</p></div>'
                 end,
            'text', case when es then 'Tu solicitud para entrar en Goose ha sido aprobada. Crea tu cuenta con ' || new.email::text || ' aquí: ' || v_link
                         else 'Your request to join Goose was approved. Create your account with ' || new.email::text || ' here: ' || v_link end
          )
        );
        new.emailed_at := now();
      end if;
    exception when others then
      raise warning 'approval email skipped: %', sqlerrm;
    end;
  end if;
  return new;
end $$;

-- ---------- invitation email in the inviter's language ----------
create or replace function send_invitation_mail(m workspace_members, p_inviter_member uuid default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_key   text;
  v_ws    text;
  v_who   text;
  v_level text;
  v_name  text;
  v_lang  text;
  es      boolean;
  v_link  text;
  v_html  text;
  v_mail  text := replace(replace(m.email::text, '&', '&amp;'), '<', '&lt;');
begin
  execute $q$select decrypted_secret from vault.decrypted_secrets where name = 'resend_api_key'$q$ into v_key;
  if v_key is null then return false; end if;
  select name into v_ws from workspaces where id = m.workspace_id;
  select wm.display_name, pr.language into v_who, v_lang from workspace_members wm left join profiles pr on pr.id = wm.user_id
   where wm.workspace_id = m.workspace_id and (wm.id = coalesce(p_inviter_member, m.invited_by) or wm.user_id = auth.uid())
   order by (wm.id = coalesce(p_inviter_member, m.invited_by)) desc limit 1;
  es := coalesce(v_lang, (select language from profiles where id = auth.uid())) = 'es';
  v_link := join_link(m.email::text) || case when es then '&lang=es' else '' end;
  v_level := case when es then case m.access::text when 'admin' then 'administrador' when 'manager' then 'gestor' when 'guest' then 'invitado (solo lectura)' else 'miembro' end
                  else case m.access::text when 'admin' then 'an admin' when 'manager' then 'a manager' when 'guest' then 'a guest (read-only)' else 'a member' end end;
  v_name  := replace(replace(replace(coalesce(nullif(trim(m.display_name), ''), ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
  v_who   := replace(replace(replace(coalesce(v_who, case when es then 'Alguien de tu equipo' else 'A colleague' end), '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
  v_ws    := coalesce(v_ws, case when es then 'un espacio de trabajo' else 'a workspace' end);
  v_html  := '<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#1b1c1f">'
    || case when es then
         '<h2 style="margin:0 0 12px">' || case when v_name <> '' then 'Hola, ' || v_name || ': te' else 'Te' end || ' invitan a Goose</h2>'
         || '<p style="line-height:1.55"><b>' || v_who || '</b> te ha invitado al espacio de trabajo <b>' || replace(replace(replace(v_ws, '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</b> como ' || v_level || '.</p>'
         || '<p style="line-height:1.55">Crea tu cuenta con esta dirección de correo (' || v_mail || ') y el espacio de trabajo te estará esperando.</p>'
         || '<p style="margin:24px 0"><a href="' || v_link || '" style="background:#f28c28;color:#1b1c1f;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;display:inline-block">Crea tu cuenta</a></p>'
         || '<p style="color:#6b6d73;font-size:13px">Elige una contraseña y confirma el correo que te enviaremos. ¿Ya tienes una cuenta de Goose con esta dirección? Inicia sesión en https://flightofthegoose.com/app/</p></div>'
       else
         '<h2 style="margin:0 0 12px">Hello ' || coalesce(nullif(v_name, ''), 'there') || ', you are invited to Goose</h2>'
         || '<p style="line-height:1.55"><b>' || v_who || '</b> invited you to the workspace <b>' || replace(replace(replace(v_ws, '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</b> as ' || v_level || '.</p>'
         || '<p style="line-height:1.55">Create your account with this email address (' || v_mail || ') and the workspace will be waiting for you.</p>'
         || '<p style="margin:24px 0"><a href="' || v_link || '" style="background:#f28c28;color:#1b1c1f;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;display:inline-block">Create your account</a></p>'
         || '<p style="color:#6b6d73;font-size:13px">Pick a password and confirm the email we send you. Already have a Goose account with this address? Just sign in at https://flightofthegoose.com/app/</p></div>'
       end;
  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', 'Goose <noreply@flightofthegoose.com>',
      'to', jsonb_build_array(m.email::text),
      'subject', case when es then 'Te invitan a unirte a ' || v_ws || ' en Goose' else 'You are invited to join ' || v_ws || ' on Goose' end,
      'html', v_html,
      'text', case when es then 'Te invitan a Goose. Crea tu cuenta con ' || m.email::text || ' aquí: ' || v_link
                   else 'You are invited to Goose. Create your account with ' || m.email::text || ' here: ' || v_link end));
  return true;
end $$;
revoke all on function send_invitation_mail(workspace_members, uuid) from public;
