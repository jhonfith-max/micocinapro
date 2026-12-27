-- Relación entre códigos de activación y perfiles.
-- Ejecutar en el SQL Editor de Supabase.

-- Si used_by apunta a un perfil que ya no existe, se limpia para poder crear la FK.
update public.activation_codes ac
set used_by = null
where used_by is not null
  and not exists (
    select 1 from public.profiles p where p.id = ac.used_by
  );

alter table public.activation_codes
  drop constraint if exists activation_codes_used_by_fkey;

alter table public.activation_codes
  add constraint activation_codes_used_by_fkey
  foreign key (used_by) references public.profiles(id) on delete set null;

-- El admin necesita ver todos los perfiles para mostrar quién usó cada código.
drop policy if exists "Admin can view all profiles" on public.profiles;
create policy "Admin can view all profiles"
  on public.profiles
  for select
  using (auth.jwt() ->> 'email' = 'jhonfith@gmail.com');

notify pgrst, 'reload schema';
