-- Rural BnB Africa: core schema (PostgreSQL 15+)
-- Members, categories and benefits, content, media.

BEGIN;

CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE schema_migrations (
  version     text PRIMARY KEY,
  applied_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------- members ----------
CREATE TYPE account_status AS ENUM ('approved', 'pending_review', 'suspended', 'deleted');

CREATE TABLE users (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_wp_id     integer UNIQUE,                 -- id on the old WordPress site
  email            citext NOT NULL UNIQUE,
  username         text UNIQUE,
  display_name     text,
  first_name       text,
  last_name        text,
  bio              text,
  status           account_status NOT NULL DEFAULT 'pending_review',
  is_admin         boolean NOT NULL DEFAULT false,
  password_hash    text,                           -- NULL for imported members: they set a new password by email link
  must_reset_password boolean NOT NULL DEFAULT false,
  registered_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at    timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX users_status_idx ON users (status);

-- Member categories. Seeded from the old site's roles. Organise these later.
CREATE TABLE member_categories (
  id           serial PRIMARY KEY,
  slug         text NOT NULL UNIQUE,
  name         text NOT NULL,
  description  text,
  legacy_role  text UNIQUE,                        -- role name on the old site, e.g. um_trial-user
  sort_order   integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE user_categories (
  user_id      uuid    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id  integer NOT NULL REFERENCES member_categories(id) ON DELETE CASCADE,
  granted_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, category_id)
);

-- Benefits (features a member can use). Categories grant benefits.
CREATE TABLE benefits (
  id           serial PRIMARY KEY,
  key          text NOT NULL UNIQUE,               -- e.g. 'view_listings', 'invest'
  name         text NOT NULL,
  description  text
);

CREATE TABLE category_benefits (
  category_id  integer NOT NULL REFERENCES member_categories(id) ON DELETE CASCADE,
  benefit_id   integer NOT NULL REFERENCES benefits(id) ON DELETE CASCADE,
  PRIMARY KEY (category_id, benefit_id)
);

-- Effective access for a user (union of their categories' benefits).
CREATE VIEW user_benefits AS
SELECT DISTINCT uc.user_id, b.key
FROM user_categories uc
JOIN category_benefits cb ON cb.category_id = uc.category_id
JOIN benefits b ON b.id = cb.benefit_id;

-- ---------- content ----------
CREATE TYPE content_status AS ENUM ('draft', 'published', 'archived');

CREATE TABLE media (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_wp_id  integer UNIQUE,
  legacy_url    text,                              -- original URL on ruralbnbafrica.com
  storage_key   text,                              -- path in the new file storage, filled in when images arrive
  title         text,
  alt_text      text,
  mime_type     text,
  uploaded_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE taxonomies (
  id           serial PRIMARY KEY,
  kind         text NOT NULL CHECK (kind IN ('category', 'tag')),
  slug         text NOT NULL,
  name         text NOT NULL,
  UNIQUE (kind, slug)
);

CREATE TABLE posts (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_wp_id   integer UNIQUE,
  slug           text NOT NULL UNIQUE,
  title          text NOT NULL,
  excerpt        text,
  body_html      text,
  status         content_status NOT NULL DEFAULT 'draft',
  author_id      uuid REFERENCES users(id) ON DELETE SET NULL,
  featured_media uuid REFERENCES media(id) ON DELETE SET NULL,
  published_at   timestamptz,
  legacy_url     text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX posts_status_pub_idx ON posts (status, published_at DESC);

CREATE TABLE post_taxonomies (
  post_id      uuid    NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  taxonomy_id  integer NOT NULL REFERENCES taxonomies(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, taxonomy_id)
);

CREATE TABLE post_media (
  post_id   uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  media_id  uuid NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, media_id)
);

-- ---------- seed: categories and benefits ----------
INSERT INTO member_categories (slug, name, legacy_role, description, sort_order) VALUES
 ('trial',        'Trial member',   'um_trial-user',   'Registered on the old site as a trial user.', 1),
 ('member',       'Member',         'subscriber',      'Standard registered member.', 2),
 ('token-member', 'Token member',   'um_token-member', 'Held a token on the old site.', 3),
 ('book-club',    'Book club',      'um_book-club',    'Joined the book club on the old site.', 4);

INSERT INTO benefits (key, name, description) VALUES
 ('view_content',   'Read articles and guides',        'Read all published articles, guides and plans.'),
 ('view_listings',  'Browse listings',                 'See Rural BnB listings and stays.'),
 ('book_stays',     'Book stays and activities',       'Reserve rooms, activities and meals.'),
 ('invest',         'See investment opportunities',    'View deals and register interest.'),
 ('donate',         'Donate to causes',                'Give to village causes.'),
 ('member_directory','Member directory',               'Appear in and search the member directory.');

-- For now every category gets the same access.
INSERT INTO category_benefits (category_id, benefit_id)
SELECT c.id, b.id FROM member_categories c CROSS JOIN benefits b;

INSERT INTO schema_migrations (version) VALUES ('001_core');
COMMIT;
