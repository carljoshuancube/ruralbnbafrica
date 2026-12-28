-- Rural BnB Africa: Build, Invest, Donate, Stay. Money is stored in cents (integer) with a currency code.
BEGIN;

-- ---------- Stay ----------
CREATE TYPE listing_kind   AS ENUM ('room', 'activity', 'meal');
CREATE TYPE listing_status AS ENUM ('draft', 'published', 'archived');

CREATE TABLE listings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_post_id  uuid REFERENCES posts(id) ON DELETE SET NULL,  -- link to the old Listings post, if any
  kind            listing_kind NOT NULL,
  name            text NOT NULL,
  slug            text NOT NULL UNIQUE,
  description     text,
  country         text,
  village         text,
  price_cents     integer NOT NULL CHECK (price_cents >= 0),
  currency        char(3) NOT NULL DEFAULT 'USD',
  price_unit      text NOT NULL DEFAULT 'per night',   -- per night, per person
  capacity        integer,
  cover_media     uuid REFERENCES media(id) ON DELETE SET NULL,
  status          listing_status NOT NULL DEFAULT 'draft',
  host_id         uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listings_kind_idx ON listings (kind, status);

CREATE TYPE booking_status AS ENUM ('requested', 'confirmed', 'cancelled', 'completed');
CREATE TABLE bookings (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id    uuid NOT NULL REFERENCES listings(id),
  user_id       uuid REFERENCES users(id) ON DELETE SET NULL,
  guest_name    text NOT NULL,
  guest_email   citext NOT NULL,
  guest_phone   text,
  starts_on     date NOT NULL,
  ends_on       date,
  guests        integer NOT NULL DEFAULT 1 CHECK (guests > 0),
  total_cents   integer NOT NULL CHECK (total_cents >= 0),
  currency      char(3) NOT NULL DEFAULT 'USD',
  status        booking_status NOT NULL DEFAULT 'requested',
  notes         text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on IS NULL OR ends_on >= starts_on)
);
CREATE INDEX bookings_listing_idx ON bookings (listing_id, starts_on);
CREATE INDEX bookings_user_idx ON bookings (user_id);

-- ---------- Build ----------
CREATE TYPE project_status AS ENUM ('planning', 'building', 'complete', 'prototype');
CREATE TABLE projects (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  slug          text NOT NULL UNIQUE,
  summary       text,
  location      text,
  status        project_status NOT NULL DEFAULT 'planning',
  budget_cents  bigint CHECK (budget_cents >= 0),
  currency      char(3) NOT NULL DEFAULT 'USD',
  percent_done  integer NOT NULL DEFAULT 0 CHECK (percent_done BETWEEN 0 AND 100),
  cover_media   uuid REFERENCES media(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE project_media (       -- drawings, interiors, photos
  project_id  uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  media_id    uuid NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('drawing', 'interior', 'photo', 'model')),
  caption     text,
  sort_order  integer NOT NULL DEFAULT 0,
  PRIMARY KEY (project_id, media_id)
);

CREATE TABLE boq_items (           -- bill of quantities
  id           serial PRIMARY KEY,
  project_id   uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  description  text NOT NULL,
  unit         text NOT NULL,
  quantity     numeric(12,2) NOT NULL CHECK (quantity >= 0),
  rate_cents   integer NOT NULL CHECK (rate_cents >= 0),
  sort_order   integer NOT NULL DEFAULT 0
);
CREATE INDEX boq_items_project_idx ON boq_items (project_id);

CREATE TABLE suppliers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  category    text NOT NULL,         -- thatch, timber, cement, solar, plumbing
  location    text,
  description text,
  contact_email citext,
  contact_phone text,
  lead_time_days integer,
  active      boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX suppliers_category_idx ON suppliers (category) WHERE active;

CREATE TABLE quote_requests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id  uuid NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  project_id   uuid REFERENCES projects(id) ON DELETE SET NULL,
  user_id      uuid REFERENCES users(id) ON DELETE SET NULL,
  message      text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- ---------- Invest ----------
CREATE TYPE deal_status AS ENUM ('open', 'funded', 'closed');
CREATE TABLE deals (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name              text NOT NULL,
  slug              text NOT NULL UNIQUE,
  summary           text,
  valuation_cents   bigint CHECK (valuation_cents >= 0),
  raise_cents       bigint NOT NULL CHECK (raise_cents > 0),
  committed_cents   bigint NOT NULL DEFAULT 0 CHECK (committed_cents >= 0),
  return_low_pct    numeric(5,2),
  return_high_pct   numeric(5,2),
  currency          char(3) NOT NULL DEFAULT 'USD',
  status            deal_status NOT NULL DEFAULT 'open',
  cover_media       uuid REFERENCES media(id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE deal_packages (
  id           serial PRIMARY KEY,
  deal_id      uuid NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  UNIQUE (deal_id, amount_cents)
);

CREATE TYPE interest_status AS ENUM ('registered', 'contacted', 'committed', 'withdrawn');
CREATE TABLE investment_interests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id      uuid NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  user_id      uuid REFERENCES users(id) ON DELETE SET NULL,
  name         text NOT NULL,
  email        citext NOT NULL,
  amount_cents integer CHECK (amount_cents > 0),
  status       interest_status NOT NULL DEFAULT 'registered',
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX investment_interests_deal_idx ON investment_interests (deal_id);

CREATE TABLE business_ideas (
  id              serial PRIMARY KEY,
  name            text NOT NULL,
  summary         text,
  startup_cents   integer CHECK (startup_cents >= 0),
  payback_months  integer,
  jobs            integer,
  published       boolean NOT NULL DEFAULT true
);

-- ---------- Donate ----------
CREATE TABLE causes (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  slug         text NOT NULL UNIQUE,
  summary      text,
  goal_cents   bigint NOT NULL CHECK (goal_cents > 0),
  currency     char(3) NOT NULL DEFAULT 'USD',
  active       boolean NOT NULL DEFAULT true,
  cover_media  uuid REFERENCES media(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
CREATE TABLE donations (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cause_id      uuid NOT NULL REFERENCES causes(id),
  user_id       uuid REFERENCES users(id) ON DELETE SET NULL,
  donor_name    text,
  donor_email   citext,
  amount_cents  integer NOT NULL CHECK (amount_cents > 0),
  currency      char(3) NOT NULL DEFAULT 'USD',
  status        payment_status NOT NULL DEFAULT 'pending',
  provider      text,                 -- payment provider name, filled when payments are wired up
  provider_ref  text,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX donations_cause_idx ON donations (cause_id) WHERE status = 'paid';

CREATE VIEW cause_progress AS
SELECT c.id, c.name, c.goal_cents,
       COALESCE(SUM(d.amount_cents) FILTER (WHERE d.status = 'paid'), 0) AS raised_cents
FROM causes c LEFT JOIN donations d ON d.cause_id = c.id
GROUP BY c.id;

INSERT INTO schema_migrations (version) VALUES ('002_platform');
COMMIT;
