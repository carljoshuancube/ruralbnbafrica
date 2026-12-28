#!/usr/bin/env python3
"""Import members from the WordPress user export CSV.

Usage: DATABASE_URL=... python scripts/import_users.py path/to/user-export.csv
- Password hashes are NOT imported. Members get a reset link on first login.
- Old roles map to member_categories via member_categories.legacy_role.
- Safe to re-run: members are matched on email.
"""
import csv, os, sys, re
import psycopg

ROLE_ALIASES = {'subscriber': 'subscriber', 'um_trial-user': 'um_trial-user',
                'um_token-member': 'um_token-member', 'um_book-club': 'um_book-club'}
STATUS = {'approved': 'approved', 'awaiting_admin_review': 'pending_review'}

def main(path):
    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    with psycopg.connect(os.environ['DATABASE_URL']) as db, db.cursor() as cur:
        cur.execute("SELECT legacy_role, id FROM member_categories WHERE legacy_role IS NOT NULL")
        cats = dict(cur.fetchall())
        users = links = 0
        for r in rows:
            email = r['user_email'].strip().lower()
            if not email: continue
            first = r['first_name'] or ''
            last = r['last_name'] or ''
            if not (first or last) and r.get('full_name'):
                parts = r['full_name'].split(' ', 1); first, last = parts[0], (parts[1] if len(parts) > 1 else '')
            cur.execute("""INSERT INTO users (legacy_wp_id, email, username, display_name, first_name, last_name, bio,
                                status, must_reset_password, registered_at)
                           VALUES (%s,%s,%s,%s,%s,%s,%s,%s,true,%s)
                           ON CONFLICT (email) DO UPDATE SET status=EXCLUDED.status, updated_at=now()
                           RETURNING id""",
                        (int(r['source_user_id']), email, r['user_login'] or None, r['display_name'] or None,
                         first or None, last or None, r['description'] or None,
                         STATUS.get(r['account_status'], 'pending_review'), r['user_registered'] + '+00'))
            uid = cur.fetchone()[0]; users += 1
            for role in filter(None, r['role'].split(',')):
                cid = cats.get(ROLE_ALIASES.get(role.strip(), role.strip()))
                if cid:
                    cur.execute("INSERT INTO user_categories (user_id, category_id) VALUES (%s,%s) ON CONFLICT DO NOTHING", (uid, cid)); links += 1
        print(f'users: {users}  category links: {links}')

if __name__ == '__main__':
    main(sys.argv[1])
