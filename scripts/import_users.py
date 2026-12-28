#!/usr/bin/env python3
"""Import members from the WordPress user export CSV.

Usage: DATABASE_URL=... python scripts/import_users.py path/to/user-export.csv
- Password hashes are NOT imported. Members get a reset link on first login.
- Old roles map to member_categories via member_categories.legacy_role.
- Bot sign-ups (login like dpa123456 with a '+.domain' email) are loaded as suspended.
- Old myCRED balances become one 'Opening balance' row in token_ledger (only once per member).
- Safe to re-run: members are matched on email.
"""
import csv, os, sys, re
import psycopg

ROLE_ALIASES = {'subscriber': 'subscriber', 'um_trial-user': 'um_trial-user',
                'um_token-member': 'um_token-member', 'um_book-club': 'um_book-club'}
SPAM = re.compile(r'^dpa\d+$')
STATUS = {'approved': 'approved', 'awaiting_admin_review': 'pending_review'}

def main(path):
    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    with psycopg.connect(os.environ['DATABASE_URL']) as db, db.cursor() as cur:
        cur.execute("SELECT legacy_role, id FROM member_categories WHERE legacy_role IS NOT NULL")
        cats = dict(cur.fetchall())
        users = links = tokens = 0
        seen = set()
        for r in rows:
            email = r['user_email'].strip().lower()
            if not email or email in seen: continue
            seen.add(email)
            spam = bool(SPAM.match(r['user_login'] or '')) and '+.' in email
            status = 'suspended' if spam else STATUS.get(r['account_status'], 'pending_review')
            last_login = (r.get('_um_last_login') or '').strip() or None
            rank = (r.get('mycred_rank') or '').strip()
            first = r['first_name'] or ''
            last = r['last_name'] or ''
            if not (first or last) and r.get('full_name'):
                parts = r['full_name'].split(' ', 1); first, last = parts[0], (parts[1] if len(parts) > 1 else '')
            cur.execute("""INSERT INTO users (legacy_wp_id, email, username, display_name, first_name, last_name, bio,
                                status, must_reset_password, registered_at, last_login_at, legacy_rank)
                           VALUES (%s,%s,%s,%s,%s,%s,%s,%s,true,%s,%s,%s)
                           ON CONFLICT (email) DO UPDATE SET updated_at=now()
                           RETURNING id""",
                        (int(r['source_user_id']), email, r['user_login'] or None, r['display_name'] or None,
                         first or None, last or None, r['description'] or None,
                         status, r['user_registered'] + '+00', last_login, int(rank) if rank.isdigit() else None))
            uid = cur.fetchone()[0]; users += 1
            for role in filter(None, r['role'].split(',')):
                cid = cats.get(ROLE_ALIASES.get(role.strip(), role.strip()))
                if cid:
                    cur.execute("INSERT INTO user_categories (user_id, category_id) VALUES (%s,%s) ON CONFLICT DO NOTHING", (uid, cid)); links += 1
            bal = (r.get('mycred_default') or '0').strip()
            if bal.replace('.', '', 1).isdigit() and int(float(bal)) > 0:
                cur.execute("""INSERT INTO token_ledger (user_id, amount, reason, source)
                               SELECT %s,%s,'Opening balance from old site','old_site_import'
                               WHERE NOT EXISTS (SELECT 1 FROM token_ledger WHERE user_id=%s AND source='old_site_import')""",
                            (uid, int(float(bal)), uid)); tokens += cur.rowcount
        print(f'users: {users}  category links: {links}  opening balances: {tokens}')

if __name__ == '__main__':
    main(sys.argv[1])
