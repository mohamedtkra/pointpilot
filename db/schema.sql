-- Price history for "book now or wait". Run once in Supabase or Neon (SQL editor).
create table if not exists price_snapshots (
  id bigserial primary key,
  seen_at timestamptz not null default now(),
  kind text not null check (kind in ('award', 'cash')),
  origin char(3) not null,
  destination char(3) not null,
  travel_date date not null,
  cabin text not null,
  program_id text,
  points integer,
  taxes_usd integer,
  cash_usd integer,
  seats_left integer,
  stops integer not null,
  source text not null
);

create index if not exists price_snapshots_route_idx
  on price_snapshots (origin, destination, cabin, travel_date);
