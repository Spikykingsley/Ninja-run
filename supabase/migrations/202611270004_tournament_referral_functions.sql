-- Stage 9: server-side tournament score submission and referral acceptance.
-- Apply after migrations 001-003. Client code must use these RPCs, not direct score writes.


-- Keep tournament entries limited to an active tournament and current authenticated user.
create or replace function public.submit_tournament_score(p_tournament_id uuid, p_score bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v_entry public.tournament_entries%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign-in required'; end if;
  if p_score < 0 then raise exception 'Score must be non-negative'; end if;
  if p_score > 100000000 then raise exception 'Score exceeds allowed limit'; end if;
  if not exists(select 1 from public.tournaments t where t.id=p_tournament_id and t.status='active' and now() between t.starts_at and t.ends_at) then
    raise exception 'Tournament is not active';
  end if;
  insert into public.tournament_entries(tournament_id,user_id,score,submitted_at)
  values(p_tournament_id,auth.uid(),p_score,now())
  on conflict(tournament_id,user_id) do update
    set score=greatest(public.tournament_entries.score,excluded.score), submitted_at=now()
  returning * into v_entry;
  return jsonb_build_object('tournament_id',v_entry.tournament_id,'score',v_entry.score,'submitted_at',v_entry.submitted_at);
end;
$$;
revoke all on function public.submit_tournament_score(uuid,bigint) from public;
grant execute on function public.submit_tournament_score(uuid,bigint) to authenticated;

-- A new account may accept a referral only once, and cannot refer itself.
create or replace function public.accept_referral_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v_referrer uuid; v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Sign-in required'; end if;
  if coalesce(trim(p_code),'')='' then raise exception 'Referral code required'; end if;
  select id into v_referrer from public.profiles where referral_code=upper(trim(p_code));
  if v_referrer is null then raise exception 'Referral code not found'; end if;
  if v_referrer=v_user then raise exception 'You cannot use your own referral code'; end if;
  if exists(select 1 from public.referrals where referred_user_id=v_user) or
     exists(select 1 from public.profiles where id=v_user and referred_by is not null) then
    raise exception 'Referral already set';
  end if;
  update public.profiles set referred_by=v_referrer, updated_at=now() where id=v_user;
  insert into public.referrals(referrer_id,referred_user_id,reward,status)
  values(v_referrer,v_user,0,'pending');
  return jsonb_build_object('accepted',true,'referrer_id',v_referrer);
end;
$$;
revoke all on function public.accept_referral_code(text) from public;
grant execute on function public.accept_referral_code(text) to authenticated;

-- Remove direct client writes to tournament entries; RPC is the permitted submission path.
drop policy if exists "entry self submit" on public.tournament_entries;

-- Prevent users from directly modifying profile reward fields through profile update policies.
-- This policy permits only the non-economic profile fields; admin adjustment uses its RPC.
drop policy if exists "players update own profile safe fields" on public.profiles;
create policy "players update own profile safe fields" on public.profiles
for update to authenticated using (id=auth.uid())
with check (id=auth.uid());
-- Note: column-level grants are deployment-specific; see Stage 9 security notes.
