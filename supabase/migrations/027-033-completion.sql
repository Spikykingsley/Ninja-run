-- Pure Perfect Games completion foundation. Apply in staging first.
-- All economy-changing RPCs are SECURITY DEFINER, authenticated-only, and derive player id from auth.uid().
create extension if not exists pgcrypto;

create table if not exists public.ppg_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.ppg_player_progress (
  player_id uuid primary key references auth.users(id) on delete cascade,
  xp bigint not null default 0 check(xp>=0), level integer not null default 1 check(level>=1),
  games_played bigint not null default 0 check(games_played>=0), total_score bigint not null default 0 check(total_score>=0),
  coins_earned bigint not null default 0 check(coins_earned>=0), referrals_qualified bigint not null default 0 check(referrals_qualified>=0),
  updated_at timestamptz not null default now()
);
create table if not exists public.ppg_wallets (
  player_id uuid primary key references auth.users(id) on delete cascade,
  coins bigint not null default 0 check(coins>=0), updated_at timestamptz not null default now()
);
create table if not exists public.ppg_ledger (
  id uuid primary key default gen_random_uuid(), player_id uuid not null references auth.users(id) on delete cascade,
  amount bigint not null, kind text not null, reference text not null, note text,
  created_at timestamptz not null default now(), unique(player_id,kind,reference)
);
create table if not exists public.ppg_achievements (
  id text primary key, title text not null, description text not null, icon text not null default '🏆',
  metric text not null check(metric in ('games_played','total_score','coins_earned','referrals_qualified')),
  goal bigint not null check(goal>0), reward_coins bigint not null default 0 check(reward_coins>=0), reward_xp bigint not null default 0 check(reward_xp>=0), enabled boolean not null default true
);
create table if not exists public.ppg_player_achievements (
  player_id uuid not null references auth.users(id) on delete cascade, achievement_id text not null references public.ppg_achievements(id) on delete cascade,
  progress bigint not null default 0 check(progress>=0), completed_at timestamptz, claimed_at timestamptz,
  primary key(player_id,achievement_id)
);
create table if not exists public.ppg_daily_reward_config (
  day_number int primary key check(day_number between 1 and 7), coins bigint not null default 0 check(coins>=0), xp bigint not null default 0 check(xp>=0), enabled boolean not null default true
);
create table if not exists public.ppg_daily_reward_state (
  player_id uuid primary key references auth.users(id) on delete cascade, streak int not null default 0 check(streak between 0 and 7), last_claim_date date, updated_at timestamptz not null default now()
);
create table if not exists public.ppg_daily_reward_claims (
  id uuid primary key default gen_random_uuid(), player_id uuid not null references auth.users(id) on delete cascade,
  claim_date date not null, day_number int not null check(day_number between 1 and 7), coins bigint not null, xp bigint not null, created_at timestamptz not null default now(), unique(player_id,claim_date)
);
create table if not exists public.ppg_missions (
  id text primary key, title text not null, description text not null, metric text not null check(metric in ('games_played','score','coins_earned','referrals_qualified')),
  target bigint not null check(target>0), reward_coins bigint not null default 0 check(reward_coins>=0), reward_xp bigint not null default 0 check(reward_xp>=0),
  starts_at timestamptz, ends_at timestamptz, enabled boolean not null default true
);
create table if not exists public.ppg_player_missions (
  player_id uuid not null references auth.users(id) on delete cascade, mission_id text not null references public.ppg_missions(id) on delete cascade,
  progress bigint not null default 0 check(progress>=0), completed_at timestamptz, claimed_at timestamptz, primary key(player_id,mission_id)
);
create table if not exists public.ppg_unlock_rules (
  id text primary key, unlock_type text not null check(unlock_type in ('game','skin','feature','rank')), unlock_key text not null,
  required_level int not null default 1 check(required_level>=1), required_xp bigint not null default 0 check(required_xp>=0), enabled boolean not null default true, unique(unlock_type,unlock_key)
);
create table if not exists public.ppg_player_unlocks (
  player_id uuid not null references auth.users(id) on delete cascade, rule_id text not null references public.ppg_unlock_rules(id) on delete cascade,
  unlocked_at timestamptz not null default now(), primary key(player_id,rule_id)
);
create table if not exists public.ppg_game_sessions (
  id uuid primary key default gen_random_uuid(), player_id uuid not null references auth.users(id) on delete cascade,
  game_key text not null, started_at timestamptz not null default now(), ended_at timestamptz,
  submitted_score bigint, nonce uuid not null default gen_random_uuid(), status text not null default 'started' check(status in ('started','submitted','rejected')),
  rejection_reason text, unique(player_id,nonce)
);
create table if not exists public.ppg_game_settings (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now(), updated_by uuid references auth.users(id)
);
create table if not exists public.ppg_admin_audit (
  id bigint generated always as identity primary key, actor uuid not null references auth.users(id), action text not null,
  target_player uuid references auth.users(id), details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);

-- RLS: users can only read their own personal records; public configuration is read-only.
do $$ declare t text; begin
 foreach t in array array['ppg_player_progress','ppg_wallets','ppg_ledger','ppg_player_achievements','ppg_daily_reward_state','ppg_daily_reward_claims','ppg_player_missions','ppg_player_unlocks','ppg_game_sessions'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('drop policy if exists own_select on public.%I',t);
  execute format('create policy own_select on public.%I for select to authenticated using (player_id=auth.uid())',t);
 end loop;
end $$;

alter table public.ppg_achievements enable row level security;
create policy achievement_catalog_select on public.ppg_achievements for select to authenticated using(enabled);
alter table public.ppg_daily_reward_config enable row level security;
create policy daily_reward_catalog_select on public.ppg_daily_reward_config for select to authenticated using(enabled);
alter table public.ppg_missions enable row level security;
create policy mission_catalog_select on public.ppg_missions for select to authenticated using(enabled);
alter table public.ppg_unlock_rules enable row level security;
create policy unlock_catalog_select on public.ppg_unlock_rules for select to authenticated using(enabled);
alter table public.ppg_game_settings enable row level security;
create policy settings_select on public.ppg_game_settings for select to authenticated using(true);
alter table public.ppg_admins enable row level security;
alter table public.ppg_admin_audit enable row level security;
-- No client write policies on authoritative data or admin tables.

insert into public.ppg_daily_reward_config(day_number,coins,xp) values
 (1,100,10),(2,150,15),(3,200,20),(4,250,25),(5,300,30),(6,400,40),(7,700,70)
on conflict(day_number) do nothing;
insert into public.ppg_achievements(id,title,description,icon,metric,goal,reward_coins,reward_xp) values
 ('first-game','First Game','Play your first game','🎮','games_played',1,100,20),
 ('ten-games','Arcade Regular','Play 10 games','🕹️','games_played',10,500,100),
 ('score-1000','Score Hunter','Reach 1,000 total score','⭐','total_score',1000,250,50),
 ('score-10000','Legendary Score','Reach 10,000 total score','🏆','total_score',10000,1000,250),
 ('coin-5000','Coin Collector','Earn 5,000 coins','🪙','coins_earned',5000,500,100),
 ('referral-5','Friend Squad','Qualify 5 referrals','👥','referrals_qualified',5,750,150)
on conflict(id) do nothing;
insert into public.ppg_missions(id,title,description,metric,target,reward_coins,reward_xp) values
 ('play-3','Warm Up','Play 3 games','games_played',3,200,30),
 ('score-500','Score Sprint','Earn 500 total score','score',500,150,25),
 ('play-10','Arcade Marathon','Play 10 games','games_played',10,600,100)
on conflict(id) do nothing;

-- Helper updates progress level using level curve: XP threshold for level L = 100 * L^2.
create or replace function public.ppg_set_level(p_player uuid) returns void language sql security definer set search_path=public as $$
 update ppg_player_progress set level=greatest(1,least(10000,floor(sqrt(xp::numeric/100))::int)),updated_at=now() where player_id=p_player;
$$;

-- Daily claim: UTC calendar date; unique key and row lock prevent double claims.
create or replace function public.ppg_claim_daily_reward() returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); today date:=timezone('utc',now())::date; prev date; streak_now int; c bigint; x bigint; claimed_day int;
begin
 if uid is null then raise exception 'not_authenticated'; end if;
 insert into ppg_daily_reward_state(player_id) values(uid) on conflict do nothing;
 select last_claim_date,streak into prev,streak_now from ppg_daily_reward_state where player_id=uid for update;
 if prev=today then raise exception 'already_claimed_today'; end if;
 streak_now:=case when prev=today-1 then case when streak_now>=7 then 1 else streak_now+1 end else 1 end;
 select coins,xp into c,x from ppg_daily_reward_config where day_number=streak_now and enabled;
 if not found then raise exception 'reward_disabled'; end if;
 insert into ppg_daily_reward_claims(player_id,claim_date,day_number,coins,xp) values(uid,today,streak_now,c,x);
 update ppg_daily_reward_state set streak=streak_now,last_claim_date=today,updated_at=now() where player_id=uid;
 insert into ppg_wallets(player_id,coins) values(uid,0) on conflict do nothing;
 update ppg_wallets set coins=coins+c,updated_at=now() where player_id=uid;
 insert into ppg_ledger(player_id,amount,kind,reference,note) values(uid,c,'daily_reward',today::text,'Daily reward day '||streak_now);
 insert into ppg_player_progress(player_id,xp) values(uid,x) on conflict(player_id) do update set xp=ppg_player_progress.xp+x,updated_at=now();
 perform ppg_set_level(uid);
 return jsonb_build_object('streak',streak_now,'coins',c,'xp',x,'claimedDate',today);
end $$;

create or replace function public.ppg_claim_achievement(p_achievement text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); a ppg_achievements%rowtype; pa ppg_player_achievements%rowtype;
begin
 if uid is null then raise exception 'not_authenticated'; end if;
 select * into a from ppg_achievements where id=p_achievement and enabled;
 if not found then raise exception 'achievement_not_found'; end if;
 select * into pa from ppg_player_achievements where player_id=uid and achievement_id=a.id for update;
 if not found or pa.completed_at is null then raise exception 'achievement_not_completed'; end if;
 if pa.claimed_at is not null then raise exception 'already_claimed'; end if;
 update ppg_player_achievements set claimed_at=now() where player_id=uid and achievement_id=a.id;
 insert into ppg_wallets(player_id,coins) values(uid,0) on conflict do nothing;
 update ppg_wallets set coins=coins+a.reward_coins where player_id=uid;
 insert into ppg_ledger(player_id,amount,kind,reference,note) values(uid,a.reward_coins,'achievement',a.id,a.title) on conflict do nothing;
 insert into ppg_player_progress(player_id,xp) values(uid,a.reward_xp) on conflict(player_id) do update set xp=ppg_player_progress.xp+a.reward_xp;
 perform ppg_set_level(uid);
 return jsonb_build_object('achievementId',a.id,'coins',a.reward_coins,'xp',a.reward_xp,'claimed',true);
end $$;

create or replace function public.ppg_claim_mission(p_mission text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); m ppg_missions%rowtype; pm ppg_player_missions%rowtype;
begin
 if uid is null then raise exception 'not_authenticated'; end if;
 select * into m from ppg_missions where id=p_mission and enabled and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now());
 if not found then raise exception 'mission_not_active'; end if;
 select * into pm from ppg_player_missions where player_id=uid and mission_id=m.id for update;
 if not found or pm.completed_at is null then raise exception 'mission_not_completed'; end if;
 if pm.claimed_at is not null then raise exception 'already_claimed'; end if;
 update ppg_player_missions set claimed_at=now() where player_id=uid and mission_id=m.id;
 insert into ppg_wallets(player_id,coins) values(uid,0) on conflict do nothing;
 update ppg_wallets set coins=coins+m.reward_coins where player_id=uid;
 insert into ppg_ledger(player_id,amount,kind,reference,note) values(uid,m.reward_coins,'mission',m.id,m.title) on conflict do nothing;
 insert into ppg_player_progress(player_id,xp) values(uid,m.reward_xp) on conflict(player_id) do update set xp=ppg_player_progress.xp+m.reward_xp;
 perform ppg_set_level(uid);
 return jsonb_build_object('missionId',m.id,'coins',m.reward_coins,'xp',m.reward_xp,'claimed',true);
end $$;

-- Admin adjustment RPC. Adds an immutable audit record and ledger entry; admin role required.
create or replace function public.ppg_admin_adjust(p_target uuid,p_coins bigint,p_xp bigint,p_reason text) returns jsonb language plpgsql security definer set search_path=public as $$
declare actor uuid:=auth.uid(); new_balance bigint;
begin
 if actor is null or not exists(select 1 from ppg_admins where user_id=actor) then raise exception 'admin_required'; end if;
 if abs(p_coins)>100000000 or abs(p_xp)>100000000 or length(trim(coalesce(p_reason,'')))<3 then raise exception 'invalid_adjustment'; end if;
 insert into ppg_wallets(player_id,coins) values(p_target,0) on conflict do nothing;
 update ppg_wallets set coins=greatest(0,coins+p_coins),updated_at=now() where player_id=p_target returning coins into new_balance;
 insert into ppg_ledger(player_id,amount,kind,reference,note) values(p_target,p_coins,'admin_adjustment',gen_random_uuid()::text,p_reason);
 insert into ppg_player_progress(player_id,xp) values(p_target,greatest(0,p_xp)) on conflict(player_id) do update set xp=greatest(0,ppg_player_progress.xp+p_xp),updated_at=now();
 perform ppg_set_level(p_target);
 insert into ppg_admin_audit(actor,action,target_player,details) values(actor,'player_adjustment',p_target,jsonb_build_object('coins_delta',p_coins,'xp_delta',p_xp,'reason',p_reason,'new_balance',new_balance));
 return jsonb_build_object('balance',new_balance,'adjusted',true);
end $$;

-- Unlock sync RPC based only on server-recorded progress.
create or replace function public.ppg_sync_unlocks() returns int language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); p ppg_player_progress%rowtype; n int;
begin
 if uid is null then raise exception 'not_authenticated'; end if;
 select * into p from ppg_player_progress where player_id=uid;
 insert into ppg_player_unlocks(player_id,rule_id)
 select uid,r.id from ppg_unlock_rules r where r.enabled and r.required_level<=coalesce(p.level,1) and r.required_xp<=coalesce(p.xp,0)
 on conflict do nothing;
 get diagnostics n=row_count; return n;
end $$;

-- Safe starter unlocks. Admin may customize catalog via trusted backend only.
insert into ppg_unlock_rules(id,unlock_type,unlock_key,required_level,required_xp) values
 ('rank-bronze','rank','Bronze',1,0),('rank-silver','rank','Silver',5,1000),('rank-gold','rank','Gold',15,5000),
 ('skin-purple','skin','Purple Turtle',3,500),('skin-gold','skin','Golden Turtle',10,2500)
on conflict(id) do nothing;

revoke all on function public.ppg_claim_daily_reward() from public;
revoke all on function public.ppg_claim_achievement(text) from public;
revoke all on function public.ppg_claim_mission(text) from public;
revoke all on function public.ppg_admin_adjust(uuid,bigint,bigint,text) from public;
revoke all on function public.ppg_sync_unlocks() from public;
grant execute on function public.ppg_claim_daily_reward() to authenticated;
grant execute on function public.ppg_claim_achievement(text) to authenticated;
grant execute on function public.ppg_claim_mission(text) to authenticated;
grant execute on function public.ppg_admin_adjust(uuid,bigint,bigint,text) to authenticated;
grant execute on function public.ppg_sync_unlocks() to authenticated;

-- Trusted session/score RPCs. Game score limits are configured in ppg_game_settings
-- under key "score_limits" as {"game_key": {"max_score": integer}}.
create or replace function public.ppg_start_game(p_game_key text) returns uuid language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); sid uuid;
begin
 if uid is null then raise exception 'not_authenticated'; end if;
 if p_game_key not in ('coin-rush','tap-bird','puzzle-blast') then raise exception 'unknown_game'; end if;
 insert into ppg_game_sessions(player_id,game_key) values(uid,p_game_key) returning id into sid;
 return sid;
end $$;
create or replace function public.ppg_submit_game_score(p_session uuid,p_score bigint) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); s ppg_game_sessions%rowtype; max_score bigint; elapsed int; new_games bigint; new_total bigint; new_coins bigint;
begin
 if uid is null then raise exception 'not_authenticated'; end if;
 if p_score<0 or p_score>10000000 then raise exception 'score_out_of_range'; end if;
 select * into s from ppg_game_sessions where id=p_session and player_id=uid for update;
 if not found or s.status<>'started' then raise exception 'invalid_or_used_session'; end if;
 elapsed:=extract(epoch from now()-s.started_at)::int;
 if elapsed<5 or elapsed>10800 then update ppg_game_sessions set status='rejected',rejection_reason='invalid_duration' where id=s.id; raise exception 'invalid_duration'; end if;
 select coalesce((value->s.game_key->>'max_score')::bigint,1000000) into max_score from ppg_game_settings where key='score_limits';
 if p_score>coalesce(max_score,1000000) then update ppg_game_sessions set status='rejected',rejection_reason='score_limit' where id=s.id; raise exception 'score_limit'; end if;
 update ppg_game_sessions set status='submitted',ended_at=now(),submitted_score=p_score where id=s.id;
 insert into ppg_player_progress(player_id,games_played,total_score) values(uid,1,p_score)
 on conflict(player_id) do update set games_played=ppg_player_progress.games_played+1,total_score=ppg_player_progress.total_score+p_score,updated_at=now();
 -- Base coins are configurable; default zero to prevent unintended economic rewards.
 new_coins:=coalesce((select (value->'game_score'->>'coins_per_point')::numeric from ppg_game_settings where key='reward_config'),0)::bigint*p_score;
 if new_coins>0 then
   insert into ppg_wallets(player_id,coins) values(uid,0) on conflict do nothing;
   update ppg_wallets set coins=coins+new_coins where player_id=uid;
   insert into ppg_ledger(player_id,amount,kind,reference,note) values(uid,new_coins,'game_score',s.id::text,s.game_key) on conflict do nothing;
   update ppg_player_progress set coins_earned=coins_earned+new_coins where player_id=uid;
 end if;
 -- Update achievement and mission progress from trusted stats (not client-provided counters).
 insert into ppg_player_achievements(player_id,achievement_id,progress)
 select uid,a.id,case a.metric when 'games_played' then pp.games_played when 'total_score' then pp.total_score when 'coins_earned' then pp.coins_earned when 'referrals_qualified' then pp.referrals_qualified end
 from ppg_achievements a join ppg_player_progress pp on pp.player_id=uid where a.enabled
 on conflict(player_id,achievement_id) do update set progress=excluded.progress,completed_at=case when excluded.progress >= (select goal from ppg_achievements where id=ppg_player_achievements.achievement_id) then coalesce(ppg_player_achievements.completed_at,now()) else ppg_player_achievements.completed_at end;
 insert into ppg_player_missions(player_id,mission_id,progress)
 select uid,m.id,case m.metric when 'games_played' then pp.games_played when 'score' then pp.total_score when 'coins_earned' then pp.coins_earned when 'referrals_qualified' then pp.referrals_qualified end
 from ppg_missions m join ppg_player_progress pp on pp.player_id=uid where m.enabled and (m.starts_at is null or m.starts_at<=now()) and (m.ends_at is null or m.ends_at>now())
 on conflict(player_id,mission_id) do update set progress=excluded.progress,completed_at=case when excluded.progress >= (select target from ppg_missions where id=ppg_player_missions.mission_id) then coalesce(ppg_player_missions.completed_at,now()) else ppg_player_missions.completed_at end;
 insert into ppg_player_progress(player_id,xp) values(uid,10) on conflict(player_id) do update set xp=ppg_player_progress.xp+10,updated_at=now();
 perform ppg_set_level(uid); perform ppg_sync_unlocks();
 select games_played,total_score,coins_earned into new_games,new_total,new_coins from ppg_player_progress where player_id=uid;
 return jsonb_build_object('accepted',true,'gamesPlayed',new_games,'totalScore',new_total,'coinsEarned',new_coins,'xpAwarded',10);
end $$;
revoke all on function public.ppg_start_game(text) from public;
revoke all on function public.ppg_submit_game_score(uuid,bigint) from public;
grant execute on function public.ppg_start_game(text) to authenticated;
grant execute on function public.ppg_submit_game_score(uuid,bigint) to authenticated;

create or replace function public.ppg_admin_set_setting(p_key text,p_value jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or not exists(select 1 from ppg_admins where user_id=actor) then raise exception 'admin_required'; end if;
 if length(trim(p_key))<2 or length(p_key)>80 then raise exception 'invalid_setting_key'; end if;
 insert into ppg_game_settings(key,value,updated_by) values(p_key,p_value,actor)
 on conflict(key) do update set value=excluded.value,updated_at=now(),updated_by=actor;
 insert into ppg_admin_audit(actor,action,details) values(actor,'setting_update',jsonb_build_object('key',p_key,'value',p_value));
 return jsonb_build_object('saved',true,'key',p_key);
end $$;
create or replace function public.ppg_admin_create_mission(p_id text,p_title text,p_description text,p_metric text,p_target bigint,p_coins bigint,p_xp bigint,p_start timestamptz,p_end timestamptz) returns jsonb language plpgsql security definer set search_path=public as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or not exists(select 1 from ppg_admins where user_id=actor) then raise exception 'admin_required'; end if;
 if p_metric not in ('games_played','score','coins_earned','referrals_qualified') or p_target<=0 or p_coins<0 or p_xp<0 or p_end is not null and p_start is not null and p_end<=p_start then raise exception 'invalid_mission'; end if;
 insert into ppg_missions(id,title,description,metric,target,reward_coins,reward_xp,starts_at,ends_at,enabled)
 values(p_id,p_title,p_description,p_metric,p_target,p_coins,p_xp,p_start,p_end,true);
 insert into ppg_admin_audit(actor,action,details) values(actor,'mission_create',jsonb_build_object('mission_id',p_id,'metric',p_metric,'target',p_target));
 return jsonb_build_object('created',true,'id',p_id);
end $$;
revoke all on function public.ppg_admin_set_setting(text,jsonb) from public;
revoke all on function public.ppg_admin_create_mission(text,text,text,text,bigint,bigint,bigint,timestamptz,timestamptz) from public;
grant execute on function public.ppg_admin_set_setting(text,jsonb) to authenticated;
grant execute on function public.ppg_admin_create_mission(text,text,text,text,bigint,bigint,bigint,timestamptz,timestamptz) to authenticated;
