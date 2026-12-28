-- 003: member token accounts and an admin view of every member account.

-- Every change to a member's token balance is one row. Balance = sum of rows.
CREATE TABLE token_ledger (
  id          bigserial PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      integer NOT NULL,                    -- positive = credit, negative = spend
  reason      text NOT NULL,                       -- e.g. 'imported opening balance', 'booking', 'admin adjustment'
  source      text NOT NULL DEFAULT 'system',      -- 'old_site_import', 'admin', 'system'
  created_by  uuid REFERENCES users(id),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX token_ledger_user_idx ON token_ledger (user_id);

-- Old-site rank id (myCRED) kept for reference only.
ALTER TABLE users ADD COLUMN legacy_rank integer;

CREATE VIEW token_balances AS
SELECT u.id AS user_id, COALESCE(SUM(t.amount), 0)::integer AS tokens
FROM users u LEFT JOIN token_ledger t ON t.user_id = u.id
GROUP BY u.id;

-- One row per member: who they are, status, categories, tokens, last login.
CREATE VIEW member_accounts AS
SELECT u.id,
       COALESCE(NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), ''), u.display_name, u.username) AS name,
       u.email,
       u.status,
       u.is_admin,
       COALESCE((SELECT string_agg(c.name, ', ' ORDER BY c.sort_order)
                 FROM user_categories uc JOIN member_categories c ON c.id = uc.category_id
                 WHERE uc.user_id = u.id), '') AS categories,
       tb.tokens,
       u.must_reset_password,
       u.registered_at,
       u.last_login_at
FROM users u JOIN token_balances tb ON tb.user_id = u.id;
