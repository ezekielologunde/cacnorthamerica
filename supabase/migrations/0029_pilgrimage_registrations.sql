-- 0029: cacna.pilgrimage_registrations -- one row per Holy Land Pilgrimage
-- 2027 registration from /events/pilgrimage-2026/register.
--
-- !!! Apply ONLY with the site owner's say-so. Until it is applied the route
-- !!! still sends the team notice (to cacnapilgrimage@gmail.com) and logs the
-- !!! Google Sheet row, but saves no row and sends no confirmation email to
-- !!! the registrant (the one-a-day check reads this table and fails closed).
-- !!! The registrant still sees their reference code on screen.
--
-- Writer (server-side only, service_role, which bypasses RLS):
--   app/api/pilgrimage/register/route.ts. It also reads this table to cap the
--   registrant's confirmation email at one per address per day. Public forms
--   never get anon INSERT (see 0011_revoke_public_form_inserts.sql). An admin
--   may read. 0010's default privileges would grant select to anon and
--   authenticated on every new cacna table, hence the explicit revoke.
--
-- Payment is by Zelle only, outside the site. reference (e.g. 'PIL-7K3Q9M',
-- lib/pilgrimageRegistration.ts) is shown to the registrant for the Zelle
-- memo; the team matches each Zelle to its row by it.
--
-- No passport numbers, dates of birth or other ID numbers are stored here:
-- the team collects passport details privately, off the site.

create table cacna.pilgrimage_registrations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^PIL-[0-9A-HJKMNP-TV-Z]{6}$'),
  full_name text not null,
  email text not null,
  phone text not null,
  city_state text not null,
  travelers integer not null check (travelers between 1 and 6),
  -- [{name, relationship}] for travelers 2..n, in form order.
  companions jsonb not null default '[]'::jsonb check (jsonb_typeof(companions) = 'array'),
  room_preference text not null check (room_preference in ('single', 'share', 'double', 'none')),
  share_with text,
  passport_status text not null check (passport_status in ('valid', 'renew', 'new', 'unsure')),
  citizenship text not null,
  church_zone text,
  emergency_name text not null,
  emergency_phone text not null,
  needs_note text,
  deposit_ack boolean not null,
  consent boolean not null,
  -- The edition year (lib/pilgrimages.ts); the route validates it.
  edition integer not null default 2027,
  created_at timestamptz not null default now()
);

-- The confirmation cap filters on created_at (last 24 hours), then email.
create index pilgrimage_registrations_created_idx on cacna.pilgrimage_registrations (created_at);

-- ---------- RLS ----------

alter table cacna.pilgrimage_registrations enable row level security;

create policy "pilgrimage_registrations_admin_select" on cacna.pilgrimage_registrations
  for select to authenticated using (cacna.is_admin());

-- ---------- Grants ----------

revoke all on cacna.pilgrimage_registrations from anon, authenticated;
grant select on cacna.pilgrimage_registrations to authenticated;
grant all on cacna.pilgrimage_registrations to service_role;
