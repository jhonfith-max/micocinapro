-- Columnas usadas por sub-recetas y recetas.
-- Ejecutar en el SQL Editor de Supabase.

alter table public.recipes add column if not exists es_preparacion boolean default false;
alter table public.recipes add column if not exists alergenos text;
alter table public.recipes add column if not exists pcc text;
alter table public.recipes add column if not exists peso_porcion numeric(12,3);
alter table public.recipes add column if not exists foto text;

notify pgrst, 'reload schema';
