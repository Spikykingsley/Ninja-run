-- Unify the legacy profiles/admin_roles model with the PPG wallet/progression model.
-- Apply only after 202611270001_core.sql, 202611270005_security_hardening.sql,
-- and 027-033-completion.sql have been applied.
begin;

-- Keep fractional balances supported by the player-facing profiles table.
alter table public.ppg_wallets
  alter column coins type numeric(18,2) using coins::numeric(18,2);

-- A user is an administrator if they are present in either legacy or PPG admin registry.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from public.admin_roles where user_id = auth.uid())
      or exists(select 1 from public.ppg_admins where user_id = auth.uid());
$$;

-- Mirror role assignments both ways. The existence checks prevent trigger loops.
create or replace function public.ppg_sync_admin_role_from_legacy()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.ppg_admins(user_id) values(new.user_id) on conflict(user_id) do nothing;
  return new;
end $$;
create or replace function public.ppg_sync_admin_role_to_legacy()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.admin_roles(user_id,role) values(new.user_id,'admin') on conflict(user_id) do nothing;
  return new;
end $$;
drop trigger if exists sync_legacy_admin_to_ppg on public.admin_roles;
create trigger sync_legacy_admin_to_ppg after insert on public.admin_roles
for each row execute function public.ppg_sync_admin_role_from_legacy();
drop trigger if exists sync_ppg_admin_to_legacy on public.ppg_admins;
create trigger sync_ppg_admin_to_legacy after insert on public.ppg_admins
for each row execute function public.ppg_sync_admin_role_to_legacy();
insert into public.ppg_admins(user_id) select user_id from public.admin_roles on conflict do nothing;
insert into public.admin_roles(user_id,role) select user_id,'admin' from public.ppg_admins on conflict(user_id) do nothing;

-- Wallet is mirrored to profiles.balance so existing UI/admin code and PPG rewards
-- always display the same balance. Profiles remain the decimal display source.
create or replace function public.ppg_mirror_wallet_to_profile()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  update public.profiles set balance=new.coins, updated_at=now()
   where id=new.player_id and balance is distinct from new.coins;
  return new;
end $$;
create or replace function public.ppg_mirror_profile_balance_to_wallet()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.balance is distinct from old.balance then
    insert into public.ppg_wallets(player_id,coins) values(new.id,new.balance)
    on conflict(player_id) do update set coins=excluded.coins,updated_at=now()
    where public.ppg_wallets.coins is distinct from excluded.coins;
  end if;
  return new;
end $$;
drop trigger if exists ppg_wallet_to_profile on public.ppg_wallets;
create trigger ppg_wallet_to_profile after insert or update of coins on public.ppg_wallets
for each row execute function public.ppg_mirror_wallet_to_profile();
drop trigger if exists profile_balance_to_ppg_wallet on public.profiles;
create trigger profile_balance_to_ppg_wallet after update of balance on public.profiles
for each row execute function public.ppg_mirror_profile_balance_to_wallet();

-- Mirror XP, level and total score so PPG game progress is visible in the profile.
create or replace function public.ppg_mirror_progress_to_profile()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  update public.profiles set xp=new.xp, level=new.level, score=new.total_score, updated_at=now()
   where id=new.player_id
     and (xp is distinct from new.xp or level is distinct from new.level or score is distinct from new.total_score);
  return new;
end $$;
create or replace function public.ppg_mirror_profile_progress_to_ppg()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.xp is distinct from old.xp or new.level is distinct from old.level or new.score is distinct from old.score then
    insert into public.ppg_player_progress(player_id,xp,level,total_score)
    values(new.id,new.xp,new.level,new.score)
    on conflict(player_id) do update set
      xp=excluded.xp, level=excluded.level, total_score=excluded.total_score, updated_at=now()
    where public.ppg_player_progress.xp is distinct from excluded.xp
       or public.ppg_player_progress.level is distinct from excluded.level
       or public.ppg_player_progress.total_score is distinct from excluded.total_score;
  end if;
  return new;
end $$;
drop trigger if exists ppg_progress_to_profile on public.ppg_player_progress;
create trigger ppg_progress_to_profile after insert or update of xp,level,total_score on public.ppg_player_progress
for each row execute function public.ppg_mirror_progress_to_profile();
drop trigger if exists profile_progress_to_ppg on public.profiles;
create trigger profile_progress_to_ppg after update of xp,level,score on public.profiles
for each row execute function public.ppg_mirror_profile_progress_to_ppg();

-- Ensure every existing player has matching wallet and progress rows, then mirror values.
insert into public.ppg_wallets(player_id,coins)
select id,balance from public.profiles on conflict(player_id) do update set coins=excluded.coins;
insert into public.ppg_player_progress(player_id,xp,level,total_score)
select id,xp,level,score from public.profiles on conflict(player_id) do update set
 xp=excluded.xp, level=excluded.level, total_score=excluded.total_score;

-- New accounts receive both PPG records automatically after the profile trigger runs.
create or replace function public.ppg_create_player_records()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.ppg_wallets(player_id,coins) values(new.id,new.balance) on conflict do nothing;
  insert into public.ppg_player_progress(player_id,xp,level,total_score)
  values(new.id,new.xp,new.level,new.score) on conflict do nothing;
  return new;
end $$;
drop trigger if exists create_ppg_records_for_profile on public.profiles;
create trigger create_ppg_records_for_profile after insert on public.profiles
for each row execute function public.ppg_create_player_records();


-- Preserve decimal balances in the PPG-native admin adjustment RPC after widening the wallet.
create or replace function public.ppg_admin_adjust(p_target uuid,p_coins bigint,p_xp bigint,p_reason text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare actor uuid:=auth.uid(); new_balance numeric(18,2);
begin
 if actor is null or not public.is_admin() then raise exception 'admin_required'; end if;
 if abs(p_coins)>100000000 or abs(p_xp)>100000000 or length(trim(coalesce(p_reason,'')))<3 then raise exception 'invalid_adjustment'; end if;
 insert into public.ppg_wallets(player_id,coins) values(p_target,0) on conflict do nothing;
 update public.ppg_wallets set coins=greatest(0,coins+p_coins),updated_at=now() where player_id=p_target returning coins into new_balance;
 if new_balance is null then raise exception 'player_not_found'; end if;
 insert into public.ppg_ledger(player_id,amount,kind,reference,note) values(p_target,p_coins,'admin_adjustment',gen_random_uuid()::text,p_reason);
 insert into public.ppg_player_progress(player_id,xp) values(p_target,greatest(0,p_xp)) on conflict(player_id) do update set xp=greatest(0,ppg_player_progress.xp+p_xp),updated_at=now();
 perform public.ppg_set_level(p_target);
 insert into public.ppg_admin_audit(actor,action,target_player,details) values(actor,'player_adjustment',p_target,jsonb_build_object('coins_delta',p_coins,'xp_delta',p_xp,'reason',p_reason,'new_balance',new_balance));
 return jsonb_build_object('balance',new_balance,'adjusted',true);
end $$;
revoke all on function public.ppg_admin_adjust(uuid,bigint,bigint,text) from public;
grant execute on function public.ppg_admin_adjust(uuid,bigint,bigint,text) to authenticated;

commit;
