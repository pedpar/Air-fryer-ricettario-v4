-- Air Fry Gourmet v4: schema iniziale Supabase/Postgres
create extension if not exists pgcrypto;

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'La mia famiglia',
  created_at timestamptz not null default now()
);
create table if not exists public.family_members (
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','editor','member')),
  joined_at timestamptz not null default now(),
  primary key (family_id,user_id)
);
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  origin text,
  category text,
  servings integer not null default 3,
  prep_minutes integer,
  cook_minutes integer,
  temperature_c integer,
  ingredients jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  notes text,
  image_path text,
  source_type text check (source_type in ('manual','reel','seed')) default 'manual',
  source_url text,
  review_status text not null default 'approved' check (review_status in ('draft','needs_review','approved')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null default 'Spesa familiare',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.shopping_lists(id) on delete cascade,
  product_name text not null,
  normalized_name text,
  quantity numeric,
  unit text,
  pack_size text,
  pack_count numeric default 1,
  store text check (store in ('Coop','Interspar','Lidl') or store is null),
  brand text,
  estimated boolean not null default true,
  purchased boolean not null default false,
  source_recipe_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  default_servings integer not null default 3,
  created_at timestamptz not null default now()
);
create table if not exists public.recipe_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id,recipe_id)
);

create or replace function public.is_family_member(fid uuid)
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.family_members m where m.family_id=fid and m.user_id=auth.uid()) $$;

alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.recipes enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_items enable row level security;
alter table public.user_preferences enable row level security;
alter table public.recipe_favorites enable row level security;

create policy "family members read family" on public.families for select using (public.is_family_member(id));
create policy "members read membership" on public.family_members for select using (public.is_family_member(family_id));
create policy "family recipes visible" on public.recipes for select using (public.is_family_member(family_id) and review_status='approved');
create policy "family members create recipe drafts" on public.recipes for insert with check (public.is_family_member(family_id) and created_by=auth.uid());
create policy "family editors update recipes" on public.recipes for update using (public.is_family_member(family_id));
create policy "family lists visible" on public.shopping_lists for all using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));
create policy "family items visible" on public.shopping_items for all using (exists(select 1 from public.shopping_lists l where l.id=list_id and public.is_family_member(l.family_id))) with check (exists(select 1 from public.shopping_lists l where l.id=list_id and public.is_family_member(l.family_id)));
create policy "own preferences" on public.user_preferences for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own favorites" on public.recipe_favorites for all using (user_id=auth.uid()) with check (user_id=auth.uid());
