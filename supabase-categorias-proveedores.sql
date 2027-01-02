-- Categorías propias, proveedores, alérgenos e historial de precio.
-- Ejecutar en el SQL Editor de Supabase.

alter table public.ingredients add column if not exists categoria text;
alter table public.ingredients add column if not exists proveedor text;
alter table public.ingredients add column if not exists alergenos text;
alter table public.ingredients add column if not exists precio_anterior numeric(12,2);

create table if not exists public.categorias (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  nombre text not null,
  created_at timestamptz default now(),
  unique (user_id, nombre)
);

create table if not exists public.proveedores (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  nombre text not null,
  telefono text,
  correo text,
  notas text,
  created_at timestamptz default now(),
  unique (user_id, nombre)
);

-- Si ya existían las tablas anteriores, copiar los datos.
do $$
begin
  if to_regclass('public.ingredient_categories') is not null then
    insert into public.categorias (user_id, nombre, created_at)
    select user_id, nombre, created_at
    from public.ingredient_categories
    on conflict (user_id, nombre) do nothing;
  end if;

  if to_regclass('public.suppliers') is not null then
    insert into public.proveedores (user_id, nombre, telefono, correo, notas, created_at)
    select user_id, nombre, telefono, correo, notas, created_at
    from public.suppliers
    on conflict (user_id, nombre) do nothing;
  end if;
end $$;

create index if not exists idx_categorias_user on public.categorias(user_id);
create index if not exists idx_proveedores_user on public.proveedores(user_id);

alter table public.categorias enable row level security;
alter table public.proveedores enable row level security;

drop policy if exists "Users can manage own categorias" on public.categorias;
create policy "Users can manage own categorias"
  on public.categorias
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage own proveedores" on public.proveedores;
create policy "Users can manage own proveedores"
  on public.proveedores
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.categorias to authenticated;
grant select, insert, update, delete on table public.proveedores to authenticated;

notify pgrst, 'reload schema';
