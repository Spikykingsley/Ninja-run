-- Secure, atomic withdrawal reservations and admin resolution.
-- Apply after 024_wallet_withdrawals.sql and 202611270006_unify_player_data.sql.
begin;

-- The original stage schema referenced the legacy ppg_profiles table, while the
-- active wallet/auth model keys players by auth.users. Normalize both FKs.
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid='public.ppg_withdrawal_requests'::regclass and contype='f'
      and confrelid='public.ppg_profiles'::regclass
  loop execute format('alter table public.ppg_withdrawal_requests drop constraint %I', c.conname); end loop;
  for c in
    select conname from pg_constraint
    where conrelid='public.ppg_wallet_transactions'::regclass and contype='f'
      and confrelid='public.ppg_profiles'::regclass
  loop execute format('alter table public.ppg_wallet_transactions drop constraint %I', c.conname); end loop;
end $$;

alter table public.ppg_withdrawal_requests
  add constraint ppg_withdrawal_requests_user_id_fkey foreign key(user_id) references auth.users(id) on delete cascade;
alter table public.ppg_wallet_transactions
  add constraint ppg_wallet_transactions_user_id_fkey foreign key(user_id) references auth.users(id) on delete cascade;

alter table public.ppg_withdrawal_requests enable row level security;
alter table public.ppg_wallet_transactions enable row level security;
drop policy if exists "withdrawals read self" on public.ppg_withdrawal_requests;
create policy "withdrawals read self" on public.ppg_withdrawal_requests
for select to authenticated using(user_id=auth.uid() or public.is_admin());
drop policy if exists "wallet tx read self" on public.ppg_wallet_transactions;
create policy "wallet tx read self" on public.ppg_wallet_transactions
for select to authenticated using(user_id=auth.uid() or public.is_admin());
grant select on public.ppg_withdrawal_requests, public.ppg_wallet_transactions to authenticated;
revoke insert, update, delete on public.ppg_withdrawal_requests, public.ppg_wallet_transactions from anon, authenticated;

create or replace function public.ppg_request_withdrawal(
  p_amount bigint,
  p_method text,
  p_details jsonb
) returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
  uid uuid:=auth.uid();
  v_balance numeric(18,2);
  v_id uuid;
  v_details text;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if p_amount is null or p_amount<1 or p_amount>100000000 then raise exception 'invalid_withdrawal_amount'; end if;
  if p_method not in ('ton','bank','other') then raise exception 'invalid_payout_method'; end if;
  if p_details is null or jsonb_typeof(p_details)<>'object' then raise exception 'payout_details_required'; end if;
  v_details:=coalesce(p_details->>'wallet',p_details->>'account_details',p_details->>'details','');
  if length(trim(v_details))<10 or length(v_details)>500 then raise exception 'invalid_payout_details'; end if;

  insert into public.ppg_wallets(player_id,coins) values(uid,0) on conflict(player_id) do nothing;
  select coins into v_balance from public.ppg_wallets where player_id=uid for update;
  if v_balance is null or v_balance<p_amount then raise exception 'insufficient_balance'; end if;

  update public.ppg_wallets set coins=coins-p_amount,updated_at=now()
  where player_id=uid and coins>=p_amount returning coins into v_balance;
  if not found then raise exception 'insufficient_balance'; end if;

  insert into public.ppg_withdrawal_requests(user_id,amount,currency,payout_method,payout_details,status)
  values(uid,p_amount,'coins',p_method,p_details,'pending') returning id into v_id;
  insert into public.ppg_ledger(player_id,amount,kind,reference,note)
  values(uid,-p_amount,'withdrawal_reserved',v_id::text,'Withdrawal request reserved');
  insert into public.ppg_wallet_transactions(user_id,delta,transaction_type,description,reference_id)
  values(uid,-p_amount,'withdrawal_reserved','Withdrawal funds reserved',v_id);
  return jsonb_build_object('request_id',v_id,'status','pending','reserved_balance',v_balance);
end;
$$;

create or replace function public.ppg_admin_resolve_withdrawal(
  p_request uuid,
  p_status text,
  p_note text,
  p_payment_reference text default null
) returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
  actor uuid:=auth.uid();
  w public.ppg_withdrawal_requests%rowtype;
  v_balance numeric(18,2);
begin
  if actor is null or not public.is_admin() then raise exception 'admin_required'; end if;
  if p_status not in ('approved','paid','rejected') then raise exception 'invalid_withdrawal_status'; end if;
  if p_status='rejected' and length(trim(coalesce(p_note,'')))<3 then raise exception 'rejection_reason_required'; end if;
  if p_status='paid' and length(trim(coalesce(p_payment_reference,'')))<5 then raise exception 'payment_reference_required'; end if;

  select * into w from public.ppg_withdrawal_requests where id=p_request for update;
  if not found then raise exception 'withdrawal_not_found'; end if;
  if w.status not in ('pending','approved') then raise exception 'withdrawal_already_resolved'; end if;

  if p_status='rejected' then
    update public.ppg_wallets set coins=coins+w.amount,updated_at=now()
    where player_id=w.user_id returning coins into v_balance;
    if not found then raise exception 'wallet_not_found'; end if;
    insert into public.ppg_ledger(player_id,amount,kind,reference,note)
    values(w.user_id,w.amount,'withdrawal_refund',w.id::text,trim(p_note));
    insert into public.ppg_wallet_transactions(user_id,delta,transaction_type,description,reference_id)
    values(w.user_id,w.amount,'withdrawal_refund','Rejected withdrawal refunded',w.id);
  end if;

  update public.ppg_withdrawal_requests
  set status=p_status,
      admin_note=case when p_status='paid' then concat_ws(' | ',nullif(trim(p_note),''),'Payment reference: '||trim(p_payment_reference)) else nullif(trim(p_note),'') end,
      updated_at=now(),resolved_at=case when p_status in ('paid','rejected') then now() else null end
  where id=p_request;

  insert into public.ppg_admin_audit(actor,action,target_player,details)
  values(actor,'withdrawal_'||p_status,w.user_id,jsonb_build_object('request_id',w.id,'amount',w.amount,'method',w.payout_method,'note',p_note,'payment_reference',p_payment_reference));
  return jsonb_build_object('request_id',w.id,'status',p_status,'refunded_balance',v_balance);
end;
$$;

revoke all on function public.ppg_request_withdrawal(bigint,text,jsonb) from public;
revoke all on function public.ppg_admin_resolve_withdrawal(uuid,text,text,text) from public;
grant execute on function public.ppg_request_withdrawal(bigint,text,jsonb) to authenticated;
grant execute on function public.ppg_admin_resolve_withdrawal(uuid,text,text,text) to authenticated;

commit;
