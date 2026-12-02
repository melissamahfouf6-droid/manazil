-- Manazil listings and buyer inquiries.
--
-- Public visitors (anon) can read published listings and insert an inquiry
-- against a published listing. They cannot read drafts, inquiries, or profiles.
-- Agents can read and edit only their own listings, including drafts, and can
-- read and update the status of inquiries assigned to them.
-- Admins can moderate every listing and read every inquiry.
-- The assigned agent is copied from the listing. A caller cannot route an
-- inquiry to a different agent.

create extension if not exists pgcrypto;

create type public.user_role as enum ('agent', 'admin');
create type public.publication_status as enum ('draft', 'published');
create type public.listing_purpose as enum ('sale', 'rent');
create type public.property_type as enum ('apartment', 'villa', 'office', 'land');
create type public.lead_status as enum (
  'new',
  'contacted',
  'viewing_scheduled',
  'closed'
);
create type public.governorate as enum (
  'capital',
  'hawalli',
  'farwaniya',
  'ahmadi',
  'jahra',
  'mubarak'
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role public.user_role not null default 'agent'
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.profiles (id),
  publication public.publication_status not null default 'draft',
  purpose public.listing_purpose not null,
  property_type public.property_type not null,
  governorate public.governorate not null,
  city text not null,
  bedrooms integer not null check (bedrooms >= 0 and bedrooms <= 20),
  baths integer not null check (baths >= 0 and baths <= 30),
  area_sqm numeric(10, 1) not null check (area_sqm > 0),
  price_kwd numeric(14, 3) not null check (price_kwd >= 0),
  title_en text not null,
  title_ar text not null,
  description_en text not null,
  description_ar text not null,
  image_path text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  agent_id uuid not null references public.profiles (id),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  status public.lead_status not null default 'new',
  created_at timestamptz not null default now()
);

create index properties_published_filter_idx
  on public.properties (publication, governorate, purpose, property_type, bedrooms, price_kwd);

create index leads_agent_created_idx
  on public.leads (agent_id, created_at desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger properties_touch_updated_at
  before update on public.properties
  for each row execute function public.touch_updated_at();

create or replace function public.leads_must_follow_listing()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner uuid;
  visible public.publication_status;
begin
  select agent_id, publication
    into owner, visible
  from public.properties
  where id = new.property_id;

  if owner is null then
    raise exception 'property not found';
  end if;

  if tg_op = 'INSERT' and visible <> 'published' and not public.is_admin() then
    raise exception 'inquiries are accepted on published listings only';
  end if;

  if new.agent_id is distinct from owner then
    raise exception 'lead agent must match the listing agent';
  end if;

  return new;
end;
$$;

create trigger leads_follow_listing
  before insert or update on public.leads
  for each row execute function public.leads_must_follow_listing();

create or replace function public.agents_update_lead_status_only()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if new.property_id is distinct from old.property_id
     or new.agent_id is distinct from old.agent_id
     or new.name is distinct from old.name
     or new.email is distinct from old.email
     or new.phone is distinct from old.phone
     or new.message is distinct from old.message
     or new.created_at is distinct from old.created_at
  then
    raise exception 'agents may only change lead status';
  end if;

  return new;
end;
$$;

create trigger leads_status_only
  before update on public.leads
  for each row execute function public.agents_update_lead_status_only();

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.leads enable row level security;
alter table public.profiles force row level security;
alter table public.properties force row level security;
alter table public.leads force row level security;

create policy profiles_select_self_or_admin
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy properties_select_published_or_owner
  on public.properties
  for select
  to anon, authenticated
  using (
    publication = 'published'
    or agent_id = auth.uid()
    or public.is_admin()
  );

create policy properties_insert_own
  on public.properties
  for insert
  to authenticated
  with check (agent_id = auth.uid() or public.is_admin());

create policy properties_update_own
  on public.properties
  for update
  to authenticated
  using (agent_id = auth.uid() or public.is_admin())
  with check (agent_id = auth.uid() or public.is_admin());

create policy properties_delete_own
  on public.properties
  for delete
  to authenticated
  using (agent_id = auth.uid() or public.is_admin());

create policy leads_insert_on_published
  on public.leads
  for insert
  to anon, authenticated
  with check (
    exists (
      select 1
      from public.properties
      where properties.id = leads.property_id
        and properties.publication = 'published'
        and properties.agent_id = leads.agent_id
    )
  );

create policy leads_select_assigned
  on public.leads
  for select
  to authenticated
  using (agent_id = auth.uid() or public.is_admin());

create policy leads_update_assigned
  on public.leads
  for update
  to authenticated
  using (agent_id = auth.uid() or public.is_admin())
  with check (agent_id = auth.uid() or public.is_admin());

revoke all on public.profiles from public, anon, authenticated;
revoke all on public.properties from public, anon, authenticated;
revoke all on public.leads from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant select on public.properties to anon, authenticated;
grant insert, update, delete on public.properties to authenticated;
grant insert on public.leads to anon, authenticated;
grant select, update on public.leads to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
