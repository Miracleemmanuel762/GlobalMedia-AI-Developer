-- Run this ONCE in Supabase SQL Editor to enable persistent pins and reactions.
create table if not exists public.chat_message_interactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  pinned boolean not null default false,
  reaction text null check (reaction is null or reaction in ('👍','❤️','😂','🎉','🤔')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, message_id)
);

alter table public.chat_message_interactions enable row level security;

drop policy if exists "Students read their own message interactions" on public.chat_message_interactions;
create policy "Students read their own message interactions"
on public.chat_message_interactions for select to authenticated
using (student_id = auth.uid());

drop policy if exists "Students create their own message interactions" on public.chat_message_interactions;
create policy "Students create their own message interactions"
on public.chat_message_interactions for insert to authenticated
with check (
  student_id = auth.uid()
  and exists (
    select 1 from public.chat_messages m
    join public.chat_sessions s on s.id = m.session_id
    where m.id = message_id and s.student_id = auth.uid()
  )
);

drop policy if exists "Students update their own message interactions" on public.chat_message_interactions;
create policy "Students update their own message interactions"
on public.chat_message_interactions for update to authenticated
using (student_id = auth.uid())
with check (
  student_id = auth.uid()
  and exists (
    select 1 from public.chat_messages m
    join public.chat_sessions s on s.id = m.session_id
    where m.id = message_id and s.student_id = auth.uid()
  )
);

drop policy if exists "Students delete their own message interactions" on public.chat_message_interactions;
create policy "Students delete their own message interactions"
on public.chat_message_interactions for delete to authenticated
using (student_id = auth.uid());

create index if not exists chat_message_interactions_student_pinned_idx
on public.chat_message_interactions(student_id, pinned) where pinned = true;
