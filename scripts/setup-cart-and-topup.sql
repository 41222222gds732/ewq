create table if not exists public.carts (
  user_id text primary key,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.topup_requests (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  user_email text,
  user_name text,
  amount numeric not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now()
);

alter table public.carts enable row level security;
alter table public.topup_requests enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'carts' and policyname = 'Users can manage own cart'
  ) then
    create policy "Users can manage own cart"
      on public.carts
      for all
      using (auth.uid()::text = user_id)
      with check (auth.uid()::text = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'topup_requests' and policyname = 'Users can view own topup requests'
  ) then
    create policy "Users can view own topup requests"
      on public.topup_requests
      for select
      using (auth.uid()::text = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'topup_requests' and policyname = 'Users can create own topup requests'
  ) then
    create policy "Users can create own topup requests"
      on public.topup_requests
      for insert
      with check (auth.uid()::text = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'topup_requests' and policyname = 'Admins can manage topup requests'
  ) then
    create policy "Admins can manage topup requests"
      on public.topup_requests
      for update
      using (
        exists (
          select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true
        )
      );
  end if;
end $$;
