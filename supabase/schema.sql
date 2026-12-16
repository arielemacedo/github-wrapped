-- Estrutura inicial: executar uma vez em um projeto Supabase novo
begin;

create table public.wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year int not null,
  data jsonb not null,
  views int not null default 0 check (views >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table public.reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references public.wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

create index reactions_wrapped_kind_idx
  on public.reactions (wrapped_id, kind);

alter table public.wrapped enable row level security;
alter table public.reactions enable row level security;

create policy "leitura publica" on public.wrapped
  for select to anon, authenticated using (true);

create policy "leitura publica" on public.reactions
  for select to anon, authenticated using (true);

-- O navegador pode ler; as escritas passam pelo servidor
revoke all on table public.wrapped, public.reactions from anon, authenticated;
grant select on table public.wrapped, public.reactions to anon, authenticated;
grant select, insert, update, delete
  on table public.wrapped, public.reactions to service_role;
revoke all on sequence public.reactions_id_seq from anon, authenticated;
grant usage, select on sequence public.reactions_id_seq to service_role;

-- O banco soma diretamente para preservar incrementos simultaneos
create function public.increment_views(w uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.wrapped set views = views + 1 where id = w;
$$;

revoke execute on function public.increment_views(uuid)
  from public, anon, authenticated;
grant execute on function public.increment_views(uuid) to service_role;

-- Associação privada de contas autenticadas às retrospectivas públicas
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
