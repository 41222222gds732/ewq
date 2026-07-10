create table if not exists public.products (
  id text primary key,
  name text not null,
  brand text not null,
  price numeric not null default 0,
  pack_price numeric,
  badge text default 'В наличии',
  category text not null default 'Pod-системы' check (category in ('Pod-системы', 'Расходники', 'Снюс', 'Одноразовые сигареты')),
  accent text default 'Новинка',
  note text default '',
  volume text,
  image text,
  created_at timestamptz default now()
);

alter table public.products enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'products'
      and policyname = 'Products are viewable by everyone'
  ) then
    create policy "Products are viewable by everyone"
      on public.products
      for select
      using (true);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'products'
      and policyname = 'Authenticated users can insert products'
  ) then
    create policy "Authenticated users can insert products"
      on public.products
      for insert
      with check (auth.role() = 'authenticated');
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'products'
      and policyname = 'Authenticated users can update products'
  ) then
    create policy "Authenticated users can update products"
      on public.products
      for update
      using (auth.role() = 'authenticated');
  end if;
end $$;
