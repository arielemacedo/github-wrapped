begin;

create table public.user_wrappeds (
  user_id uuid not null references auth.users(id) on delete cascade,
  wrapped_id uuid not null references public.wrapped(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, wrapped_id)
);

create index user_wrappeds_wrapped_idx on public.user_wrappeds(wrapped_id);
alter table public.user_wrappeds enable row level security;

create policy "ler proprias retrospectivas" on public.user_wrappeds
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "associar propria retrospectiva" on public.user_wrappeds
  for insert to authenticated with check ((select auth.uid()) = user_id);

revoke all on public.user_wrappeds from anon, authenticated;
grant select, insert on public.user_wrappeds to authenticated;
grant all on public.user_wrappeds to service_role;

commit;
