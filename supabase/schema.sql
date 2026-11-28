-- =====================================================================
--  OUR PLANET BARBERSHOP — booking database (Supabase / PostgreSQL)
-- =====================================================================
--  Run this whole file once in Supabase: Dashboard → SQL Editor → New
--  query → paste → Run. It is safe to run again (idempotent).
--
--  Security model
--  * Visitors use the public publishable/anon key. They can NOT read or
--    write any table directly (RLS on, no policies, privileges revoked).
--  * They can only call two functions:
--      get_busy_slots(date)  → busy time ranges per barber, no personal data
--      create_booking(...)   → validates input and inserts one booking
--  * Double booking is impossible: an exclusion constraint rejects any two
--    active bookings for the same barber whose times overlap, even when two
--    people press "Confirm" at the same moment.
--  * The shop reads bookings in Dashboard → Table Editor → bookings
--    (or the upcoming_bookings view, which shows Cairo local times).
-- =====================================================================

create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------------
--  Barbers. Ids MUST match the ids in src/data/team.ts.
-- ---------------------------------------------------------------------
create table if not exists public.barbers (
  id         text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  name       text not null,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.barbers (id, name) values
  ('ahmed',   'Ahmed'),
  ('mahmoud', 'Mahmoud'),
  ('omar',    'Omar'),
  ('youssef', 'Youssef')
on conflict (id) do update set name = excluded.name;

-- ---------------------------------------------------------------------
--  Bookings
-- ---------------------------------------------------------------------
create table if not exists public.bookings (
  id             uuid primary key default gen_random_uuid(),
  reference      text not null unique,
  service_id     text not null,
  service_name   text not null,
  price_egp      integer not null check (price_egp between 0 and 100000),
  duration_min   integer not null check (duration_min between 10 and 360),
  barber_id      text not null references public.barbers (id),
  customer_name  text not null,
  customer_phone text not null,
  notes          text,
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  status         text not null default 'confirmed'
                 check (status in ('confirmed', 'completed', 'no_show', 'cancelled')),
  created_at     timestamptz not null default now(),
  constraint bookings_time_order check (ends_at > starts_at),
  -- no two active bookings for the same barber may overlap in time
  constraint bookings_no_overlap exclude using gist (
    barber_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status <> 'cancelled')
);

create index if not exists bookings_starts_at_idx on public.bookings (starts_at);
create index if not exists bookings_phone_idx on public.bookings (customer_phone);

-- ---------------------------------------------------------------------
--  Lock everything down. Visitors only get the two functions below.
-- ---------------------------------------------------------------------
alter table public.barbers  enable row level security;
alter table public.bookings enable row level security;
revoke all on table public.barbers  from anon, authenticated;
revoke all on table public.bookings from anon, authenticated;

-- ---------------------------------------------------------------------
--  get_busy_slots: busy ranges for every barber on a business date.
--  Minutes are counted from 00:00 Cairo time of p_date and may exceed
--  1440 for appointments after midnight. Returns no personal data.
-- ---------------------------------------------------------------------
create or replace function public.get_busy_slots(p_date date)
returns table (barber_id text, start_min integer, end_min integer)
language sql
stable
security definer
set search_path = ''
as $$
  select
    b.barber_id,
    floor(extract(epoch from ((b.starts_at at time zone 'Africa/Cairo') - p_date::timestamp)) / 60)::integer,
    ceil(extract(epoch from ((b.ends_at at time zone 'Africa/Cairo') - p_date::timestamp)) / 60)::integer
  from public.bookings b
  where b.status <> 'cancelled'
    and p_date between (now() at time zone 'Africa/Cairo')::date - 1
                   and (now() at time zone 'Africa/Cairo')::date + 62
    and b.starts_at < ((p_date + 2)::timestamp at time zone 'Africa/Cairo')
    and b.ends_at   > (p_date::timestamp at time zone 'Africa/Cairo');
$$;

-- ---------------------------------------------------------------------
--  create_booking: validates and stores one booking.
--  p_barber_id may be 'any' → the first free active barber is assigned.
--  Errors are raised with a short code the website understands:
--  INVALID_NAME, INVALID_PHONE, INVALID_SERVICE, INVALID_BARBER,
--  INVALID_TIME, INVALID_NOTES, SLOT_IN_PAST, TOO_FAR_AHEAD,
--  TOO_MANY_BOOKINGS, SLOT_TAKEN
-- ---------------------------------------------------------------------
create or replace function public.create_booking(
  p_service_id   text,
  p_service_name text,
  p_price        integer,
  p_duration     integer,
  p_barber_id    text,
  p_date         date,
  p_start_min    integer,
  p_name         text,
  p_phone        text,
  p_notes        text default null
)
returns json
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_name   text := btrim(coalesce(p_name, ''));
  v_phone  text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
  v_notes  text := nullif(btrim(coalesce(p_notes, '')), '');
  v_start  timestamptz;
  v_end    timestamptz;
  v_ref    text;
  v_barber text;
  v_active integer;
begin
  -- input checks ------------------------------------------------------
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'INVALID_NAME' using errcode = 'P0001';
  end if;

  if v_phone !~ '^\+[0-9]{8,15}$' then
    raise exception 'INVALID_PHONE' using errcode = 'P0001';
  end if;

  if v_notes is not null and char_length(v_notes) > 300 then
    raise exception 'INVALID_NOTES' using errcode = 'P0001';
  end if;

  if p_service_id is null or p_service_id !~ '^[a-z0-9-]{2,60}$'
     or char_length(coalesce(p_service_name, '')) not between 2 and 120
     or p_price is null or p_price not between 0 and 100000
     or p_duration is null or p_duration not between 10 and 360 then
    raise exception 'INVALID_SERVICE' using errcode = 'P0001';
  end if;

  if p_date is null or p_start_min is null
     or p_start_min not between 0 and 2879 or p_start_min % 5 <> 0 then
    raise exception 'INVALID_TIME' using errcode = 'P0001';
  end if;

  v_start := (p_date::timestamp + make_interval(mins => p_start_min)) at time zone 'Africa/Cairo';
  v_end   := v_start + make_interval(mins => p_duration);

  if v_start < now() + interval '10 minutes' then
    raise exception 'SLOT_IN_PAST' using errcode = 'P0001';
  end if;

  if v_start > now() + interval '60 days' then
    raise exception 'TOO_FAR_AHEAD' using errcode = 'P0001';
  end if;

  -- simple abuse limit: max 3 upcoming bookings per phone number
  select count(*) into v_active
  from public.bookings b
  where b.customer_phone = v_phone
    and b.status = 'confirmed'
    and b.starts_at > now();
  if v_active >= 3 then
    raise exception 'TOO_MANY_BOOKINGS' using errcode = 'P0001';
  end if;

  v_ref := 'OP-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  -- specific barber ---------------------------------------------------
  if p_barber_id is distinct from 'any' then
    if not exists (select 1 from public.barbers br where br.id = p_barber_id and br.active) then
      raise exception 'INVALID_BARBER' using errcode = 'P0001';
    end if;
    begin
      insert into public.bookings
        (reference, service_id, service_name, price_egp, duration_min, barber_id,
         customer_name, customer_phone, notes, starts_at, ends_at)
      values
        (v_ref, p_service_id, p_service_name, p_price, p_duration, p_barber_id,
         v_name, v_phone, v_notes, v_start, v_end);
    exception when exclusion_violation then
      raise exception 'SLOT_TAKEN' using errcode = 'P0001';
    end;
    return json_build_object('reference', v_ref, 'barber_id', p_barber_id);
  end if;

  -- any barber: try each active barber in random order ----------------
  for v_barber in
    select br.id from public.barbers br where br.active order by random()
  loop
    begin
      insert into public.bookings
        (reference, service_id, service_name, price_egp, duration_min, barber_id,
         customer_name, customer_phone, notes, starts_at, ends_at)
      values
        (v_ref, p_service_id, p_service_name, p_price, p_duration, v_barber,
         v_name, v_phone, v_notes, v_start, v_end);
      return json_build_object('reference', v_ref, 'barber_id', v_barber);
    exception when exclusion_violation then
      null; -- this barber is busy, try the next one
    end;
  end loop;

  raise exception 'SLOT_TAKEN' using errcode = 'P0001';
end;
$$;

revoke all on function public.get_busy_slots(date) from public;
revoke all on function public.create_booking(text, text, integer, integer, text, date, integer, text, text, text) from public;
grant execute on function public.get_busy_slots(date) to anon, authenticated;
grant execute on function public.create_booking(text, text, integer, integer, text, date, integer, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
--  Convenience view for the shop (Dashboard → Table Editor). Not exposed
--  to visitors.
-- ---------------------------------------------------------------------
create or replace view public.upcoming_bookings
with (security_invoker = true) as
select
  b.reference,
  (b.starts_at at time zone 'Africa/Cairo') as starts_cairo,
  (b.ends_at   at time zone 'Africa/Cairo') as ends_cairo,
  br.name as barber,
  b.service_name,
  b.price_egp,
  b.customer_name,
  b.customer_phone,
  b.notes,
  b.status,
  b.created_at
from public.bookings b
join public.barbers br on br.id = b.barber_id
where b.starts_at >= now() - interval '1 day'
order by b.starts_at;

revoke all on public.upcoming_bookings from anon, authenticated;

-- Tell PostgREST to pick up the new functions immediately
notify pgrst, 'reload schema';
