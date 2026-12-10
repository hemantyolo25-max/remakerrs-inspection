-- Remakerrs Business Inspection: Supabase (Postgres) schema
-- Run in the Supabase SQL editor. Login: Supabase Auth (phone OTP or email).

create type user_role as enum ('admin','supervisor','manager');
create type staff_role as enum ('housekeeping','utility_cleaner','guard');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  phone text,
  role user_role not null default 'supervisor',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table outlets (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- which outlets a manager (or restricted supervisor) can see
create table user_outlets (
  user_id uuid references profiles on delete cascade,
  outlet_id uuid references outlets on delete cascade,
  primary key (user_id, outlet_id)
);

create table inventory_items (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort int not null default 0,
  active boolean not null default true
);

-- staff list per outlet (lets you track repeat issues per person)
create table staff (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references outlets,
  full_name text not null,
  role staff_role not null,
  active boolean not null default true
);

create table inspections (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references outlets,
  inspector_id uuid not null references profiles,
  inspected_on date not null default current_date,
  manager_feedback text,
  supervisor_observation text,
  improvement_notes text,
  score int,                                -- computed by the app, 0-100
  created_at timestamptz not null default now()
);

create table inspection_staff (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references inspections on delete cascade,
  staff_id uuid references staff,
  staff_name text not null,
  staff_role staff_role not null,
  photo_path text,
  uniform_ok boolean not null,
  hairnet_ok boolean not null,
  shoes_ok boolean not null,
  grooming_ok boolean not null,
  explanation text,                         -- required by the app if any check fails
  staff_feedback text
);

create table inspection_inventory (
  inspection_id uuid not null references inspections on delete cascade,
  item_id uuid not null references inventory_items,
  in_stock numeric,
  required numeric,
  primary key (inspection_id, item_id)
);

create table inspection_photos (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references inspections on delete cascade,
  area text not null,                       -- kitchen, washroom, ...
  photo_path text not null,
  note text
);

-- corrective actions raised from failed checks
create table actions (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references inspections on delete cascade,
  outlet_id uuid not null references outlets,
  title text not null,
  due_on date,
  status text not null default 'open' check (status in ('open','fixed','closed')),
  fix_photo_path text,
  updated_at timestamptz not null default now()
);

-- helpers
create function my_role() returns user_role language sql stable security definer set search_path = public
as $$ select role from profiles where id = auth.uid() and active $$;

create function can_see_outlet(o uuid) returns boolean language sql stable security definer set search_path = public
as $$ select my_role() in ('admin') or exists (select 1 from user_outlets where user_id = auth.uid() and outlet_id = o) $$;

-- row-level security: the database enforces who sees what
alter table profiles enable row level security;
alter table outlets enable row level security;
alter table user_outlets enable row level security;
alter table inventory_items enable row level security;
alter table staff enable row level security;
alter table inspections enable row level security;
alter table inspection_staff enable row level security;
alter table inspection_inventory enable row level security;
alter table inspection_photos enable row level security;
alter table actions enable row level security;

create policy "own profile or admin" on profiles for select using (id = auth.uid() or my_role() = 'admin');
create policy "admin manages profiles" on profiles for all using (my_role() = 'admin');

create policy "see assigned outlets" on outlets for select using (can_see_outlet(id));
create policy "admin manages outlets" on outlets for all using (my_role() = 'admin');

create policy "see own assignments" on user_outlets for select using (user_id = auth.uid() or my_role() = 'admin');
create policy "admin manages assignments" on user_outlets for all using (my_role() = 'admin');

create policy "all read items" on inventory_items for select using (my_role() is not null);
create policy "admin manages items" on inventory_items for all using (my_role() = 'admin');

create policy "see outlet staff" on staff for select using (can_see_outlet(outlet_id));
create policy "inspectors manage staff" on staff for all using (my_role() in ('admin','supervisor') and can_see_outlet(outlet_id));

-- inspections: supervisors insert, nobody edits or deletes after submission
create policy "see outlet inspections" on inspections for select using (can_see_outlet(outlet_id));
create policy "supervisors submit" on inspections for insert
  with check (my_role() in ('admin','supervisor') and inspector_id = auth.uid() and can_see_outlet(outlet_id));

create policy "read inspection staff" on inspection_staff for select
  using (exists (select 1 from inspections i where i.id = inspection_id and can_see_outlet(i.outlet_id)));
create policy "insert inspection staff" on inspection_staff for insert
  with check (exists (select 1 from inspections i where i.id = inspection_id and i.inspector_id = auth.uid()));

create policy "read inspection inventory" on inspection_inventory for select
  using (exists (select 1 from inspections i where i.id = inspection_id and can_see_outlet(i.outlet_id)));
create policy "insert inspection inventory" on inspection_inventory for insert
  with check (exists (select 1 from inspections i where i.id = inspection_id and i.inspector_id = auth.uid()));

create policy "read inspection photos" on inspection_photos for select
  using (exists (select 1 from inspections i where i.id = inspection_id and can_see_outlet(i.outlet_id)));
create policy "insert inspection photos" on inspection_photos for insert
  with check (exists (select 1 from inspections i where i.id = inspection_id and i.inspector_id = auth.uid()));

create policy "see outlet actions" on actions for select using (can_see_outlet(outlet_id));
create policy "create actions" on actions for insert with check (my_role() in ('admin','supervisor') and can_see_outlet(outlet_id));
create policy "managers update actions" on actions for update using (can_see_outlet(outlet_id));

-- Storage: create a private bucket "inspection-photos", path = <outlet_id>/<inspection_id>/<file>.
-- Add a storage policy so a user can read/write only paths whose first folder is an outlet they can see:
--   using (bucket_id = 'inspection-photos' and can_see_outlet(((storage.foldername(name))[1])::uuid))
