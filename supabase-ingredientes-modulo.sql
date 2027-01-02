-- Módulo de ingredientes: categorías propias, proveedores, alérgenos e historial de precio.
-- Ejecutar en el SQL Editor de Supabase.

alter table public.ingredients add column if not exists categoria text;
alter table public.ingredients add column if not exists proveedor text;
alter table public.ingredients add column if not exists alergenos text;
alter table public.ingredients add column if not exists precio_anterior numeric(12,2);

create table if not exists public.ingredient_categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  nombre text not null,
  created_at timestamptz default now(),
  unique (user_id, nombre)
);

create table if not exists public.suppliers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  nombre text not null,
  telefono text,
  correo text,
  notas text,
  created_at timestamptz default now(),
  unique (user_id, nombre)
);

create index if not exists idx_ingredient_categories_user on public.ingredient_categories(user_id);
create index if not exists idx_suppliers_user on public.suppliers(user_id);

alter table public.ingredient_categories enable row level security;
alter table public.suppliers enable row level security;

drop policy if exists "Users can manage own ingredient categories" on public.ingredient_categories;
create policy "Users can manage own ingredient categories"
  on public.ingredient_categories
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage own suppliers" on public.suppliers;
create policy "Users can manage own suppliers"
  on public.suppliers
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.ingredient_categories to authenticated;
grant select, insert, update, delete on table public.suppliers to authenticated;
