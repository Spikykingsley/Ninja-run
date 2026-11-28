-- Referral acceptance is one-time and server-authoritative.
-- Referral qualification/rewards remain admin/server controlled; clients receive read-only stats.
create or replace function public.accept_referral_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_referrer uuid;
  v_existing uuid;
begin
  if v_user is null then raise exception 'Sign-in required'; end if;
  if coalesce(trim(p_code), '') = '' then raise exception 'Referral code required'; end if;

  -- Lock the new player's profile so concurrent requests cannot attach two referrers.
  select referred_by into v_existing
  from public.profiles
  where id = v_user
  for update;
  if not found then raise exception 'Player profile not found'; end if;
  if v_existing is not null or exists (
    select 1 from public.referrals where referred_user_id = v_user
  ) then
    raise exception 'Referral already set';
  end if;

  select id into v_referrer
  from public.profiles
  where referral_code = upper(trim(p_code))
    and id <> v_user;
  if v_referrer is null then raise exception 'Referral code not found'; end if;

  update public.profiles
  set referred_by = v_referrer, updated_at = now()
  where id = v_user and referred_by is null;
  if not found then raise exception 'Referral already set'; end if;

  insert into public.referrals(referrer_id, referred_user_id, reward, status)
  values(v_referrer, v_user, 0, 'pending');

  return jsonb_build_object('accepted', true);
end;
$$;
revoke all on function public.accept_referral_code(text) from public;
grant execute on function public.accept_referral_code(text) to authenticated;

-- Referral rows are readable by their participants, but never writable by clients.
alter table public.referrals enable row level security;
drop policy if exists "referrals participants admin read" on public.referrals;
create policy "referrals participants admin read" on public.referrals
for select to authenticated
using (referrer_id = auth.uid() or referred_user_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.referrals from anon, authenticated;
grant select on public.referrals to authenticated;
grant select on public.profiles to authenticated;
