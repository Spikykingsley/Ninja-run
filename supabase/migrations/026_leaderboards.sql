-- Views expose ranked public player stats. Validate privacy requirements before applying.
create or replace view public.ppg_balance_leaderboard as
 select p.id as user_id, p.display_name, s.balance,
        dense_rank() over(order by s.balance desc, s.updated_at asc) as rank
 from public.ppg_profiles p join public.ppg_player_stats s on s.user_id=p.id;

create or replace view public.ppg_score_leaderboard as
 select p.id as user_id, p.display_name, s.total_score,
        dense_rank() over(order by s.total_score desc, s.updated_at asc) as rank
 from public.ppg_profiles p join public.ppg_player_stats s on s.user_id=p.id;

create or replace view public.ppg_referral_leaderboard as
 select p.id as user_id, p.display_name, count(r.id)::bigint as referrals,
        dense_rank() over(order by count(r.id) desc, p.created_at asc) as rank
 from public.ppg_profiles p left join public.ppg_referrals r
   on r.inviter_id=p.id and r.status in ('qualified','rewarded')
 group by p.id,p.display_name,p.created_at;
-- Configure view access/RLS carefully for public display names and ranking data.
