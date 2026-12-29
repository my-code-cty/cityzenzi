-- ============================================================
-- CiTyZenZi – DIGITAL STORE V2.1
-- Rewards, Lucky Wheel 2027, Virtual Credit Wallet,
-- Owner Gift Center, Notifications & Contact Owner
-- Safe, non-destructive migration (preserves all V2.0 data)
-- ============================================================

-- 1. user_wallets
create table if not exists public.user_wallets (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  balance numeric(14, 2) not null default 0.00 check (balance >= 0),
  updated_at timestamptz not null default now()
);

-- 2. wallet_transactions
create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  tx_type text not null check (tx_type in ('lucky_wheel', 'owner_gift', 'store_spend', 'owner_adjust')),
  amount numeric(14, 2) not null,
  balance_after numeric(14, 2) not null,
  ref_type text,
  ref_id uuid,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists idx_wallet_tx_user on public.wallet_transactions(user_id, created_at desc);

-- 3. reward_events
create table if not exists public.reward_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_vi text not null,
  title_en text not null,
  is_active boolean not null default true,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  cooldown_hours int not null default 24 check (cooldown_hours >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. reward_prizes
create table if not exists public.reward_prizes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.reward_events(id) on delete cascade,
  name_vi text not null,
  name_en text not null,
  credit_value numeric(14, 2) not null default 0 check (credit_value >= 0),
  probability numeric(6, 2) not null check (probability >= 0 and probability <= 100),
  color text not null default '#7a1f2d',
  is_special boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_prizes_event on public.reward_prizes(event_id, sort_order);

-- 5. lucky_spin_history
create table if not exists public.lucky_spin_history (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.reward_events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  prize_id uuid references public.reward_prizes(id) on delete set null,
  prize_name_vi text not null,
  prize_name_en text not null,
  credit_awarded numeric(14, 2) not null default 0,
  spun_at timestamptz not null default now()
);
create index if not exists idx_spin_history_user on public.lucky_spin_history(user_id, spun_at desc);

-- 6. gift_campaigns & gift_recipients
create table if not exists public.gift_campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  target_mode text not null check (target_mode in ('all', 'random', 'selected')),
  gift_type text not null check (gift_type in ('credit', 'product')),
  credit_amount numeric(14, 2) not null default 0 check (credit_amount >= 0),
  product_ids uuid[] default '{}',
  message text,
  recipient_count int not null default 0,
  total_credit_budget numeric(14, 2) not null default 0,
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.gift_recipients (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.gift_campaigns(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(campaign_id, user_id)
);

-- 7. notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('credit', 'product', 'lucky_wheel', 'event', 'owner')),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications(user_id, is_read, created_at desc);

-- 8. owner_messages (Contact Owner)
create table if not exists public.owner_messages (
  id uuid primary key default gen_random_uuid(),
  sender_user_id uuid references public.profiles(id) on delete set null,
  sender_name text not null,
  sender_email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'resolved')),
  created_at timestamptz not null default now()
);

-- ============================================================
-- SEED DEFAULT EVENT: CiTyZenZi Lucky Wheel 2027 (SUM = 100%)
-- ============================================================
do $$
declare v_event_id uuid;
begin
  insert into public.reward_events (slug, title_vi, title_en, is_active, cooldown_hours)
  values ('lucky-wheel-2027', 'CiTyZenZi Lucky Wheel 2027', 'CiTyZenZi Lucky Wheel 2027', true, 24)
  on conflict (slug) do nothing;

  select id into v_event_id from public.reward_events where slug = 'lucky-wheel-2027';

  if v_event_id is not null and not exists (select 1 from public.reward_prizes where event_id = v_event_id) then
    insert into public.reward_prizes (event_id, name_vi, name_en, credit_value, probability, color, is_special, sort_order) values
      (v_event_id, 'Chúc may mắn lần sau', 'Better Luck Next Time', 0,      40.00, '#231f24', false, 1),
      (v_event_id, '5.000đ Credit',        '5,000đ Credit',          5000,   25.00, '#7a1f2d', false, 2),
      (v_event_id, '10.000đ Credit',       '10,000đ Credit',         10000,  15.00, '#4c1620', false, 3),
      (v_event_id, '20.000đ Credit',       '20,000đ Credit',         20000,   9.00, '#9a7b3f', false, 4),
      (v_event_id, '30.000đ Credit',       '30,000đ Credit',         30000,   5.00, '#5c1824', false, 5),
      (v_event_id, '50.000đ Credit',       '50,000đ Credit',         50000,   3.00, '#b5924d', false, 6),
      (v_event_id, '100.000đ Credit',      '100,000đ Credit',        100000,  1.00, '#d8b778', false, 7),
      (v_event_id, 'Quà đặc biệt',         'Special Gift',           0,       2.00, '#8e2436', true,  8);
  end if;
end $$;

-- ============================================================
-- BACKEND RPCs (SERVER-SIDE RNG, TRANSACTION LOCKING, OWNER CHECK)
-- ============================================================

-- A. Lucky Wheel Spin RPC (authenticated USER, 24h cooldown, atomic credit)
create or replace function public.spin_lucky_wheel(p_event_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_event record;
  v_last_spin timestamptz;
  v_next_spin timestamptz;
  v_total_prob numeric;
  v_rand numeric;
  v_cum numeric := 0;
  v_prize record;
  v_spin_id uuid;
  v_new_balance numeric := 0;
begin
  if v_user_id is null then raise exception 'AUTH_REQUIRED'; end if;

  -- Transaction lock chống bấm quay đồng thời nhiều tab
  perform pg_advisory_xact_lock(hashtextextended('spin:' || v_user_id::text, 0));

  select * into v_event from public.reward_events where id = p_event_id;
  if not found or v_event.is_active is not true then raise exception 'EVENT_INACTIVE'; end if;
  if v_event.starts_at > now() or (v_event.ends_at is not null and v_event.ends_at < now()) then
    raise exception 'EVENT_OUT_OF_WINDOW';
  end if;

  select max(spun_at) into v_last_spin
    from public.lucky_spin_history
   where user_id = v_user_id and event_id = p_event_id;

  if v_last_spin is not null then
    v_next_spin := v_last_spin + make_interval(hours => v_event.cooldown_hours);
    if now() < v_next_spin then
      raise exception 'COOLDOWN_ACTIVE:%', v_next_spin;
    end if;
  end if;

  select coalesce(sum(probability), 0) into v_total_prob
    from public.reward_prizes
   where event_id = p_event_id and is_active = true;

  if abs(v_total_prob - 100) > 0.01 then raise exception 'INVALID_PROBABILITY_SUM'; end if;

  -- CSPRNG từ pgcrypto
  v_rand := (abs(get_byte(gen_random_bytes(4), 0) * 16777216.0
               + get_byte(gen_random_bytes(4), 1) * 65536.0
               + get_byte(gen_random_bytes(4), 2) * 256.0
               + get_byte(gen_random_bytes(4), 3)) / 4294967295.0) * 100.0;

  for v_prize in
    select * from public.reward_prizes
     where event_id = p_event_id and is_active = true
     order by sort_order asc
  loop
    v_cum := v_cum + v_prize.probability;
    if v_rand <= v_cum then exit; end if;
  end loop;

  insert into public.lucky_spin_history (event_id, user_id, prize_id, prize_name_vi, prize_name_en, credit_awarded)
  values (p_event_id, v_user_id, v_prize.id, v_prize.name_vi, v_prize.name_en, v_prize.credit_value)
  returning id into v_spin_id;

  if coalesce(v_prize.credit_value, 0) > 0 then
    insert into public.user_wallets (user_id, balance) values (v_user_id, v_prize.credit_value)
    on conflict (user_id) do update
      set balance = public.user_wallets.balance + excluded.balance,
          updated_at = now()
    returning balance into v_new_balance;

    insert into public.wallet_transactions (user_id, tx_type, amount, balance_after, ref_type, ref_id, note)
    values (v_user_id, 'lucky_wheel', v_prize.credit_value, v_new_balance, 'lucky_spin', v_spin_id, v_prize.name_vi);
  else
    select coalesce(balance, 0) into v_new_balance from public.user_wallets where user_id = v_user_id;
  end if;

  insert into public.notifications (user_id, type, title, body)
  values (
    v_user_id, 'lucky_wheel',
    '🎡 Kết quả Lucky Wheel 2027',
    'Bạn đã quay trúng: ' || v_prize.name_vi
  );

  return jsonb_build_object(
    'spin_id', v_spin_id,
    'prize_id', v_prize.id,
    'name_vi', v_prize.name_vi,
    'name_en', v_prize.name_en,
    'credit_awarded', v_prize.credit_value,
    'balance', coalesce(v_new_balance, 0),
    'next_spin_at', now() + make_interval(hours => v_event.cooldown_hours)
  );
end;
$$;

-- B. Owner Gift Center RPC (OWNER only, idempotent, all/random/selected)
create or replace function public.send_owner_gift(
  p_target_mode text,
  p_gift_type text,
  p_credit_amount numeric default 0,
  p_product_ids uuid[] default '{}',
  p_selected_user_ids uuid[] default '{}',
  p_random_count int default 0,
  p_message text default '',
  p_idempotency_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_owner_id uuid := auth.uid();
  v_campaign_id uuid;
  v_targets uuid[];
  v_uid uuid;
  v_pid uuid;
  v_new_bal numeric;
  v_count int := 0;
begin
  if not public.is_owner() then raise exception 'OWNER_ONLY'; end if;

  if p_idempotency_key is not null and exists (
    select 1 from public.gift_campaigns where idempotency_key = p_idempotency_key
  ) then
    return jsonb_build_object('duplicate', true);
  end if;

  if p_target_mode = 'all' then
    select array_agg(id) into v_targets from public.profiles where role = 'USER';
  elsif p_target_mode = 'random' then
    select array_agg(id) into v_targets from (
      select id from public.profiles where role = 'USER' order by random() limit greatest(p_random_count, 0)
    ) t;
  elsif p_target_mode = 'selected' then
    select array_agg(id) into v_targets from public.profiles
     where role = 'USER' and id = any(coalesce(p_selected_user_ids, '{}'));
  else
    raise exception 'INVALID_TARGET_MODE';
  end if;

  v_count := coalesce(array_length(v_targets, 1), 0);
  if v_count = 0 then raise exception 'NO_ELIGIBLE_RECIPIENTS'; end if;

  insert into public.gift_campaigns (
    owner_id, target_mode, gift_type, credit_amount, product_ids, message,
    recipient_count, total_credit_budget, idempotency_key
  ) values (
    v_owner_id, p_target_mode, p_gift_type, coalesce(p_credit_amount, 0), coalesce(p_product_ids, '{}'), p_message,
    v_count, case when p_gift_type = 'credit' then coalesce(p_credit_amount, 0) * v_count else 0 end, p_idempotency_key
  ) returning id into v_campaign_id;

  foreach v_uid in array v_targets loop
    insert into public.gift_recipients (campaign_id, user_id) values (v_campaign_id, v_uid) on conflict do nothing;

    if p_gift_type = 'credit' and coalesce(p_credit_amount, 0) > 0 then
      insert into public.user_wallets (user_id, balance) values (v_uid, p_credit_amount)
      on conflict (user_id) do update
        set balance = public.user_wallets.balance + excluded.balance, updated_at = now()
      returning balance into v_new_bal;

      insert into public.wallet_transactions (user_id, tx_type, amount, balance_after, ref_type, ref_id, note)
      values (v_uid, 'owner_gift', p_credit_amount, v_new_bal, 'gift_campaign', v_campaign_id, p_message);

      insert into public.notifications (user_id, type, title, body)
      values (v_uid, 'credit', '🎁 Bạn vừa nhận được quà!',
              'Người gửi: CiTyZenZi OWNER · Phần thưởng: ' || p_credit_amount::text || 'đ Credit' ||
              case when coalesce(p_message, '') <> '' then ' · Lời nhắn: ' || p_message else '' end);
    elsif p_gift_type = 'product' and coalesce(array_length(p_product_ids, 1), 0) > 0 then
      foreach v_pid in array p_product_ids loop
        insert into public.user_product_entitlements (user_id, product_id)
        values (v_uid, v_pid) on conflict (user_id, product_id) do nothing;
      end loop;
      insert into public.notifications (user_id, type, title, body)
      values (v_uid, 'product', '🎁 Bạn vừa nhận được sản phẩm quà tặng!',
              'Người gửi: CiTyZenZi OWNER' ||
              case when coalesce(p_message, '') <> '' then ' · Lời nhắn: ' || p_message else '' end);
    end if;
  end loop;

  return jsonb_build_object('campaign_id', v_campaign_id, 'recipient_count', v_count);
end;
$$;

-- Grants
revoke all on function public.spin_lucky_wheel(uuid) from public, anon;
grant execute on function public.spin_lucky_wheel(uuid) to authenticated;

revoke all on function public.send_owner_gift(text, text, numeric, uuid[], uuid[], int, text, text) from public, anon;
grant execute on function public.send_owner_gift(text, text, numeric, uuid[], uuid[], int, text, text) to authenticated;

-- ============================================================
-- ROW LEVEL SECURITY (ALL 9 NEW TABLES)
-- ============================================================
alter table public.user_wallets enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.reward_events enable row level security;
alter table public.reward_prizes enable row level security;
alter table public.lucky_spin_history enable row level security;
alter table public.gift_campaigns enable row level security;
alter table public.gift_recipients enable row level security;
alter table public.notifications enable row level security;
alter table public.owner_messages enable row level security;

drop policy if exists "wallets_select_own_or_owner" on public.user_wallets;
create policy "wallets_select_own_or_owner" on public.user_wallets for select using (user_id = auth.uid() or public.is_owner());
drop policy if exists "wallets_manage_owner" on public.user_wallets;
create policy "wallets_manage_owner" on public.user_wallets for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "wallet_tx_select_own_or_owner" on public.wallet_transactions;
create policy "wallet_tx_select_own_or_owner" on public.wallet_transactions for select using (user_id = auth.uid() or public.is_owner());
drop policy if exists "wallet_tx_manage_owner" on public.wallet_transactions;
create policy "wallet_tx_manage_owner" on public.wallet_transactions for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "reward_events_select_public" on public.reward_events;
create policy "reward_events_select_public" on public.reward_events for select using (true);
drop policy if exists "reward_events_manage_owner" on public.reward_events;
create policy "reward_events_manage_owner" on public.reward_events for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "reward_prizes_select_public" on public.reward_prizes;
create policy "reward_prizes_select_public" on public.reward_prizes for select using (true);
drop policy if exists "reward_prizes_manage_owner" on public.reward_prizes;
create policy "reward_prizes_manage_owner" on public.reward_prizes for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "spin_history_select_own_or_owner" on public.lucky_spin_history;
create policy "spin_history_select_own_or_owner" on public.lucky_spin_history for select using (user_id = auth.uid() or public.is_owner());

drop policy if exists "gift_campaigns_owner_only" on public.gift_campaigns;
create policy "gift_campaigns_owner_only" on public.gift_campaigns for all using (public.is_owner()) with check (public.is_owner());

drop policy if exists "gift_recipients_select_own_or_owner" on public.gift_recipients;
create policy "gift_recipients_select_own_or_owner" on public.gift_recipients for select using (user_id = auth.uid() or public.is_owner());

drop policy if exists "notifications_select_own_or_owner" on public.notifications;
create policy "notifications_select_own_or_owner" on public.notifications for select using (user_id = auth.uid() or public.is_owner());
drop policy if exists "notifications_update_read_own" on public.notifications;
create policy "notifications_update_read_own" on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "owner_messages_insert_public" on public.owner_messages;
create policy "owner_messages_insert_public" on public.owner_messages for insert with check (true);
drop policy if exists "owner_messages_manage_owner" on public.owner_messages;
create policy "owner_messages_manage_owner" on public.owner_messages for all using (public.is_owner()) with check (public.is_owner());
