create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  account_role text not null check (account_role in ('admin', 'customer')),
  created_at timestamptz not null default now()
);

create unique index if not exists profiles_username_ci_idx
  on public.profiles (lower(username));

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon, authenticated;
grant usage on schema public to authenticated;
grant select on table public.profiles to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as profile
    where profile.user_id = (select auth.uid())
      and profile.account_role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles
  for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create or replace function public.create_profile_for_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_username text;
begin
  new_username := lower(coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    'customer-' || left(new.id::text, 8)
  ));

  insert into public.profiles (user_id, username, account_role)
  values (new.id, new_username, 'customer');

  return new;
end;
$$;

drop trigger if exists create_profile_after_auth_signup on auth.users;
create trigger create_profile_after_auth_signup
  after insert on auth.users
  for each row execute function public.create_profile_for_new_auth_user();

insert into public.profiles (user_id, username, account_role)
select
  existing_user.id,
  coalesce(
    nullif(lower(trim(existing_user.raw_user_meta_data ->> 'username')), ''),
    case
      when existing_user.email like '%@akun.jahitku.invalid'
        then split_part(lower(existing_user.email), '@', 1)
      else 'admin-' || left(existing_user.id::text, 8)
    end
  ),
  'admin'
from auth.users as existing_user
on conflict (user_id) do nothing;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  customer_user_id uuid references auth.users (id) on delete set null,
  customer_name text not null check (char_length(trim(customer_name)) > 0),
  sewing_type text not null check (char_length(trim(sewing_type)) > 0),
  order_date date not null,
  status text not null check (status in ('Menunggu', 'Dalam Proses', 'Selesai')),
  price numeric(12, 2) not null check (price >= 0),
  created_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists customer_user_id uuid references auth.users (id) on delete set null;

create index if not exists orders_user_date_idx
  on public.orders (user_id, order_date desc, created_at desc);

create index if not exists orders_customer_user_date_idx
  on public.orders (customer_user_id, order_date desc, created_at desc)
  where customer_user_id is not null;

alter table public.orders enable row level security;

revoke all on table public.orders from anon, authenticated;
grant select, insert, delete on table public.orders to authenticated;
grant update (status, customer_user_id) on table public.orders to authenticated;

do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'orders'
  loop
    execute format('drop policy %I on public.orders', existing_policy.policyname);
  end loop;
end;
$$;

create policy orders_select_own
  on public.orders
  for select
  to authenticated
  using (
    (public.is_admin() and (select auth.uid()) = user_id)
    or customer_user_id = (select auth.uid())
  );

create policy orders_insert_own
  on public.orders
  for insert
  to authenticated
  with check (
    public.is_admin()
    and (select auth.uid()) = user_id
    and (
      customer_user_id is null
      or exists (
        select 1
        from public.profiles as customer_profile
        where customer_profile.user_id = customer_user_id
          and customer_profile.account_role = 'customer'
      )
    )
  );

create policy orders_update_own
  on public.orders
  for update
  to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id)
  with check (
    public.is_admin()
    and (select auth.uid()) = user_id
    and (
      customer_user_id is null
      or exists (
        select 1
        from public.profiles as customer_profile
        where customer_profile.user_id = customer_user_id
          and customer_profile.account_role = 'customer'
      )
    )
  );

create policy orders_delete_own
  on public.orders
  for delete
  to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id);

drop function if exists public.delete_customer_orders(text);

create or replace function public.delete_customer_orders(
  customer_user_id_to_delete uuid,
  customer_name_to_delete text
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  deleted_count integer;
begin
  if auth.uid() is null or not public.is_admin()
    or (customer_user_id_to_delete is null and nullif(trim(customer_name_to_delete), '') is null) then
    raise exception 'An admin user and a customer account or name are required.'
      using errcode = '22023';
  end if;

  if customer_user_id_to_delete is not null then
    delete from public.orders as target_order
    where target_order.user_id = (select auth.uid())
      and target_order.customer_user_id = customer_user_id_to_delete;
  else
    delete from public.orders as target_order
    where target_order.user_id = (select auth.uid())
      and target_order.customer_user_id is null
      and lower(trim(target_order.customer_name)) = lower(trim(customer_name_to_delete));
  end if;

  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.delete_customer_orders(uuid, text) from public, anon;
grant execute on function public.delete_customer_orders(uuid, text) to authenticated;

create table if not exists public.sewing_types (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  category text not null check (category in ('Atasan', 'Bawahan', 'Busana', 'Perbaikan', 'Lainnya')),
  description text check (description is null or char_length(description) <= 240),
  created_at timestamptz not null default now()
);

create unique index if not exists sewing_types_user_name_idx
  on public.sewing_types (user_id, lower(trim(name)));

alter table public.sewing_types enable row level security;

revoke all on table public.sewing_types from anon, authenticated;
grant select, insert, delete on table public.sewing_types to authenticated;

drop policy if exists sewing_types_select_own on public.sewing_types;
create policy sewing_types_select_own
  on public.sewing_types
  for select
  to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id);

drop policy if exists sewing_types_insert_own on public.sewing_types;
create policy sewing_types_insert_own
  on public.sewing_types
  for insert
  to authenticated
  with check (public.is_admin() and (select auth.uid()) = user_id);

drop policy if exists sewing_types_delete_own on public.sewing_types;
create policy sewing_types_delete_own
  on public.sewing_types
  for delete
  to authenticated
  using (public.is_admin() and (select auth.uid()) = user_id);
