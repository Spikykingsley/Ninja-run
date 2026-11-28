create table if not exists public.ppg_withdrawal_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.ppg_profiles(id) on delete cascade,
 amount bigint not null check(amount>0),
 currency text not null default 'coins',
 payout_method text not null check(payout_method in ('ton','bank','other')),
 payout_details jsonb not null default '{}'::jsonb,
 status text not null default 'pending' check(status in ('pending','approved','paid','rejected')),
 admin_note text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 resolved_at timestamptz
);
create table if not exists public.ppg_wallet_transactions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.ppg_profiles(id) on delete cascade,
 delta bigint not null,
 transaction_type text not null,
 description text not null,
 reference_id uuid,
 created_at timestamptz not null default now()
);
alter table public.ppg_withdrawal_requests enable row level security;
alter table public.ppg_wallet_transactions enable row level security;
drop policy if exists "withdrawals read self" on public.ppg_withdrawal_requests;
create policy "withdrawals read self" on public.ppg_withdrawal_requests for select to authenticated using(user_id=auth.uid());
drop policy if exists "wallet tx read self" on public.ppg_wallet_transactions;
create policy "wallet tx read self" on public.ppg_wallet_transactions for select to authenticated using(user_id=auth.uid());
grant select on public.ppg_withdrawal_requests,public.ppg_wallet_transactions to authenticated;
-- Client writes are intentionally disabled. Server endpoints must reserve funds atomically,
-- approve/reject requests, release reserves on rejection and mark payment only after verification.
