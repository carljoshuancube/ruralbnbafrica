# Rural BnB Africa

Backend database for the Rural BnB Africa platform (Build, Invest, Donate, Stay).
PostgreSQL on Neon, project `ruralbnbafrica` (aws-eu-central-1).

## Layout

- `db/migrations/` numbered SQL migrations. `001_core.sql` holds members, member categories, benefits, posts, taxonomies and media. `002_platform.sql` holds the four areas: Stay (listings, bookings), Build (projects, bill of quantities, suppliers, quote requests), Invest (deals, packages, investment interests, business ideas) and Donate (causes, donations). Money is stored in cents.
- `scripts/migrate.py` applies pending migrations.
- `scripts/import_wordpress.py` imports posts, categories/tags and media records from the old site's WordPress export.
- `scripts/import_users.py` imports members from the old site's user CSV.
- `data/private/` is git-ignored. Put raw exports there.

## Members, categories and benefits

Old roles became member categories (`trial`, `member`, `token-member`, `book-club`). A member can be in several.

Tokens: every change to a member's tokens is one row in `token_ledger` (opening balances came from the old site). The balance is the sum of a member's rows. Admins see every account, with status, categories and tokens, in the `member_accounts` view. Bot sign-ups from the old site are loaded as `suspended`.
Categories grant benefits (`view_content`, `view_listings`, `book_stays`, `invest`, `donate`, `member_directory`).
Right now every category has every benefit, so all members have the same access. To differentiate later, delete rows from
`category_benefits`. The `user_benefits` view gives each member's effective access.

## Run the imports

```bash
pip install -r requirements.txt
cp .env.example .env            # add the Neon connection string
export DATABASE_URL=...
python scripts/import_wordpress.py data/private/ruralbnbafrica.WordPress.xml
python scripts/import_users.py data/private/user-export.csv
```

Both imports can be re-run safely.

## Privacy

This repository is public. Never commit member exports, emails or password hashes.
Password hashes are not imported: members are flagged `must_reset_password` and set a new one by email link.
Images are recorded in `media` with their old URL (`legacy_url`); `storage_key` is filled once the files are moved.
