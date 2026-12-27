export const SUPABASE_SCHEMA_SQL = `-- JOG – John O' Groats | Supabase Reference Alignment Schema (RLS Enabled)
-- Matches the documented JOGFASHION admin resources.
-- Run ONLY missing statements after inspecting your existing Supabase schema.
-- Do NOT drop or duplicate existing tables.

-- 1. Admin Role Lookup Table (fail-closed authorization alongside app_metadata.role = 'admin')
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz default now() not null
);

alter table public.admin_users enable row level security;

create or replace function public.is_jog_admin()
returns boolean
language sql
security definer
stable
as $$
  select (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin', 'super_admin')
    or exists (select 1 from public.admin_users where user_id = auth.uid())
  );
$$;

-- 2. Collections & Products
create table if not exists public.collections (
  id text primary key,
  slug text unique not null,
  name text not null,
  headline text,
  short_description text default '' not null,
  editorial_story text default '' not null,
  cover_image text,
  visibility_status text default 'active' check (visibility_status in ('active', 'hidden')) not null,
  display_order integer default 0 not null,
  created_at timestamptz default now() not null
);

create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name text not null,
  description text default '' not null,
  collection_id text references public.collections(id) on delete set null,
  visibility_status text default 'active' check (visibility_status in ('active', 'hidden')) not null,
  display_order integer default 0 not null,
  created_at timestamptz default now() not null
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  image_url text not null,
  display_order integer default 0 not null,
  created_at timestamptz default now() not null
);

-- 3. Customer Enquiries, Items & Internal Notes
create table if not exists public.customer_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  mobile text not null,
  email text,
  name text,
  city text,
  enquiry_type text default 'General Enquiry' not null,
  subject text default 'Customer Enquiry' not null,
  message text not null,
  product_ref text,
  status text default 'New' check (status in ('New', 'Contacted', 'Completed')) not null,
  created_at timestamptz default now() not null
);

create table if not exists public.enquiry_items (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.customer_enquiries(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  sku text
);

create table if not exists public.enquiry_internal_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.customer_enquiries(id) on delete cascade,
  note text not null,
  author_email text,
  created_at timestamptz default now() not null
);

-- 4. Row Level Security Policies
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.customer_enquiries enable row level security;
alter table public.enquiry_items enable row level security;
alter table public.enquiry_internal_notes enable row level security;

-- Public read only for active collections & products
create policy "Public read active collections" on public.collections
  for select using (visibility_status = 'active');

create policy "Public read active products" on public.products
  for select using (visibility_status = 'active');

create policy "Public read product images" on public.product_images
  for select using (true);

-- Strict Admin full access
create policy "Admin manage collections" on public.collections
  for all using (public.is_jog_admin()) with check (public.is_jog_admin());

create policy "Admin manage products" on public.products
  for all using (public.is_jog_admin()) with check (public.is_jog_admin());

create policy "Admin manage product images" on public.product_images
  for all using (public.is_jog_admin()) with check (public.is_jog_admin());

create policy "Admin manage enquiries" on public.customer_enquiries
  for all using (public.is_jog_admin()) with check (public.is_jog_admin());

create policy "Admin manage enquiry items" on public.enquiry_items
  for all using (public.is_jog_admin()) with check (public.is_jog_admin());

create policy "Admin manage enquiry notes" on public.enquiry_internal_notes
  for all using (public.is_jog_admin()) with check (public.is_jog_admin());

create policy "Admin read self" on public.admin_users
  for select using (user_id = auth.uid());

-- Required schema/table/function GRANTs (RLS enforces row-level access)
grant usage on schema public to anon, authenticated;
grant select on public.collections, public.products, public.product_images to anon, authenticated;
grant insert, update, delete on public.collections, public.products, public.product_images to authenticated;
grant select, insert, update, delete on public.customer_enquiries, public.enquiry_items, public.enquiry_internal_notes to authenticated;
grant select on public.admin_users to authenticated;
grant execute on function public.is_jog_admin() to anon, authenticated;

-- 5. Safe Public Enquiry Submission RPC (alternative alongside Edge Function submit-enquiry)
create or replace function public.submit_enquiry(
  p_mobile text,
  p_email text default null,
  p_message text default '',
  p_name text default null,
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_ref text;
begin
  if coalesce(trim(p_mobile), '') = '' or coalesce(trim(p_message), '') = '' then
    raise exception 'Mobile number and message are required.';
  end if;

  v_ref := 'JOG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.customer_enquiries (reference, mobile, email, name, message, status)
  values (v_ref, trim(p_mobile), nullif(trim(p_email), ''), nullif(trim(p_name), ''), trim(p_message), 'New')
  returning id into v_id;

  if jsonb_typeof(p_items) = 'array' then
    insert into public.enquiry_items (enquiry_id, product_id, product_name, sku)
    select
      v_id,
      nullif(item ->> 'productId', ''),
      coalesce(nullif(item ->> 'productName', ''), 'Product'),
      nullif(item ->> 'sku', '')
    from jsonb_array_elements(p_items) as item;
  end if;

  return jsonb_build_object('id', v_id, 'reference', v_ref);
end;
$$;

-- 6. Safe Admin Customer Listing RPC (NEVER exposes passwords, hashes, or tokens)
create or replace function public.admin_list_customers(
  p_page integer default 1,
  p_page_size integer default 20,
  p_search text default null
)
returns jsonb
language plpgsql
security definer
set search_path = auth, public
as $$
declare
  v_offset integer := greatest((p_page - 1), 0) * greatest(p_page_size, 1);
  v_items jsonb;
  v_total integer;
  v_active integer;
  v_pending integer;
  v_suspended integer;
begin
  if not public.is_jog_admin() then
    raise exception 'Admin permission required.' using errcode = '42501';
  end if;

  select
    count(*),
    count(*) filter (where email_confirmed_at is not null and (banned_until is null or banned_until < now())),
    count(*) filter (where email_confirmed_at is null and (banned_until is null or banned_until < now())),
    count(*) filter (where banned_until is not null and banned_until >= now())
  into v_total, v_active, v_pending, v_suspended
  from auth.users
  where (p_search is null or lower(email) like '%' || lower(p_search) || '%');

  select coalesce(jsonb_agg(row_data), '[]'::jsonb)
  into v_items
  from (
    select jsonb_build_object(
      'id', id,
      'email', email,
      'full_name', coalesce(raw_user_meta_data ->> 'full_name', ''),
      'status', case
        when banned_until is not null and banned_until >= now() then 'Suspended'
        when email_confirmed_at is null then 'Pending Confirmation'
        else 'Active'
      end,
      'created_at', created_at,
      'last_sign_in_at', last_sign_in_at
    ) as row_data
    from auth.users
    where (p_search is null or lower(email) like '%' || lower(p_search) || '%')
    order by created_at desc
    limit greatest(p_page_size, 1) offset v_offset
  ) q;

  return jsonb_build_object(
    'items', v_items,
    'total', v_total,
    'active_count', v_active,
    'pending_count', v_pending,
    'suspended_count', v_suspended
  );
end;
$$;

-- 7. RPC Execute Grants (RLS + is_jog_admin() guard sensitive actions)
grant execute on function public.submit_enquiry(text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.admin_list_customers(integer, integer, text) to authenticated;

-- 8. Supabase Storage Bucket: catalog (Public read, Admin write)
-- Create bucket 'catalog' in Supabase Dashboard -> Storage (Public: ON), then apply:
-- create policy "Public read catalog images" on storage.objects for select using (bucket_id = 'catalog');
-- create policy "Admin write catalog images" on storage.objects for all using (bucket_id = 'catalog' and public.is_jog_admin()) with check (bucket_id = 'catalog' and public.is_jog_admin());
`;
