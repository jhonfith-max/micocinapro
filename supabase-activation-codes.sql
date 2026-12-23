-- Códigos de activación premium para MiCocinaPro.
-- Ejecutar en el SQL Editor de Supabase.

alter table public.profiles
  add column if not exists premium boolean default false;

create table if not exists public.activation_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  used boolean not null default false,
  used_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.activation_codes enable row level security;

drop policy if exists "Admin can view activation codes" on public.activation_codes;
create policy "Admin can view activation codes"
  on public.activation_codes
  for select
  using (auth.jwt() ->> 'email' = 'jhonfith@gmail.com');

drop policy if exists "Admin can create activation codes" on public.activation_codes;
create policy "Admin can create activation codes"
  on public.activation_codes
  for insert
  with check (auth.jwt() ->> 'email' = 'jhonfith@gmail.com');

create or replace function public.protect_premium()
returns trigger
language plpgsql
as $$
begin
  if new.premium is distinct from old.premium
     and coalesce(current_setting('app.allow_premium', true), '') <> 'on'
     and coalesce(auth.jwt() ->> 'email', '') <> 'jhonfith@gmail.com' then
    raise exception 'No puedes cambiar premium directamente';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_premium_update on public.profiles;
create trigger protect_premium_update
  before update on public.profiles
  for each row
  execute procedure public.protect_premium();

create or replace function public.redeem_activation_code(p_code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_code public.activation_codes%rowtype;
  v_premium boolean;
begin
  if v_user is null then
    return json_build_object('ok', false, 'message', 'Inicia sesión para activar tu cuenta.');
  end if;

  if p_code is null or length(trim(p_code)) = 0 then
    return json_build_object('ok', false, 'message', 'Escribe un código de activación.');
  end if;

  select premium into v_premium from public.profiles where id = v_user;
  if coalesce(v_premium, false) then
    return json_build_object('ok', false, 'message', 'Tu cuenta ya es premium.');
  end if;

  select * into v_code
  from public.activation_codes
  where upper(code) = upper(trim(p_code))
  for update;

  if not found then
    return json_build_object('ok', false, 'message', 'El código no existe.');
  end if;

  if v_code.used then
    return json_build_object('ok', false, 'message', 'Este código ya fue usado.');
  end if;

  update public.activation_codes
  set used = true, used_by = v_user
  where id = v_code.id;

  perform set_config('app.allow_premium', 'on', true);

  update public.profiles
  set premium = true
  where id = v_user;

  return json_build_object('ok', true, 'message', 'Tu cuenta quedó activada como premium.');
end;
$$;

revoke all on function public.redeem_activation_code(text) from public;
grant execute on function public.redeem_activation_code(text) to authenticated;
