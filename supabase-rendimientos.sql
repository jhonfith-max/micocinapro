-- Pruebas de rendimiento: pesos intermedios y merma útil.
-- Ejecutar en el SQL Editor de Supabase.

alter table public.yield_tests add column if not exists peso_limpio numeric(12,3);
alter table public.yield_tests add column if not exists peso_cocido numeric(12,3);
alter table public.yield_tests add column if not exists peso_porcion numeric(12,3);
alter table public.yield_tests add column if not exists merma_aprovechable numeric(12,3);
alter table public.yield_tests add column if not exists uso_merma text;

create table if not exists public.merma_parts (
  id uuid default gen_random_uuid() primary key,
  yield_test_id uuid references public.yield_tests(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  nombre text not null,
  gramos numeric(12,3) not null,
  se_usa boolean default true,
  momento text default 'limpieza',
  created_at timestamptz default now()
);

create index if not exists idx_merma_parts_yield_test on public.merma_parts(yield_test_id);
create index if not exists idx_merma_parts_user on public.merma_parts(user_id);

alter table public.merma_parts enable row level security;

drop policy if exists "Users can manage own merma_parts" on public.merma_parts;
create policy "Users can manage own merma_parts"
  on public.merma_parts
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.merma_parts to authenticated;

notify pgrst, 'reload schema';
