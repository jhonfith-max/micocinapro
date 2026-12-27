-- Activa premium cuando Mercado Pago confirma el pago.
-- Ejecutar en el SQL Editor de Supabase.

create or replace function public.activar_premium_pago(p_user_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_user_id is null then
    return json_build_object('ok', false, 'message', 'Falta el usuario.');
  end if;

  if not exists (select 1 from public.profiles where id = p_user_id) then
    return json_build_object('ok', false, 'message', 'No se encontró el perfil.');
  end if;

  perform set_config('app.allow_premium', 'on', true);

  update public.profiles
  set premium = true
  where id = p_user_id;

  return json_build_object('ok', true, 'message', 'Premium activado.');
end;
$$;

revoke all on function public.activar_premium_pago(uuid) from public;
revoke all on function public.activar_premium_pago(uuid) from anon;
revoke all on function public.activar_premium_pago(uuid) from authenticated;
grant execute on function public.activar_premium_pago(uuid) to service_role;
