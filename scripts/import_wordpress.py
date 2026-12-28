#!/usr/bin/env python3
"""Import posts, taxonomies and media records from a WordPress WXR export.

Usage: DATABASE_URL=... python scripts/import_wordpress.py path/to/export.xml
Safe to re-run: rows are matched on legacy_wp_id / slug.
"""
import os, re, sys, xml.etree.ElementTree as ET
import psycopg

NS = {'wp': 'http://wordpress.org/export/1.2/', 'content': 'http://purl.org/rss/1.0/modules/content/',
      'excerpt': 'http://wordpress.org/export/1.2/excerpt/', 'dc': 'http://purl.org/dc/elements/1.1/'}
STATUS = {'publish': 'published', 'draft': 'draft'}

def t(el, path):
    x = el.find(path, NS)
    return (x.text or '').strip() if x is not None and x.text else ''

def main(path):
    items = ET.parse(path).getroot().find('channel').findall('item')
    with psycopg.connect(os.environ['DATABASE_URL']) as db, db.cursor() as cur:
        media = {}
        for it in items:
            if t(it, 'wp:post_type') != 'attachment': continue
            wid = int(t(it, 'wp:post_id'))
            cur.execute("""INSERT INTO media (legacy_wp_id, legacy_url, title, mime_type)
                           VALUES (%s,%s,%s,%s) ON CONFLICT (legacy_wp_id) DO UPDATE SET legacy_url=EXCLUDED.legacy_url
                           RETURNING id""", (wid, t(it, 'wp:attachment_url') or t(it, 'guid'), t(it, 'title'), None))
            media[wid] = cur.fetchone()[0]
        n = 0
        for it in items:
            if t(it, 'wp:post_type') != 'post': continue
            st = STATUS.get(t(it, 'wp:status'))
            if not st: continue
            wid = int(t(it, 'wp:post_id'))
            slug = t(it, 'wp:post_name') or f'post-{wid}'
            date = t(it, 'wp:post_date_gmt')
            date = None if date.startswith('0000') or not date else date + '+00'
            cur.execute("""INSERT INTO posts (legacy_wp_id, slug, title, excerpt, body_html, status, published_at, legacy_url)
                           VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                           ON CONFLICT (legacy_wp_id) DO UPDATE SET title=EXCLUDED.title, body_html=EXCLUDED.body_html,
                             excerpt=EXCLUDED.excerpt, status=EXCLUDED.status, updated_at=now()
                           RETURNING id""",
                        (wid, slug, t(it, 'title') or slug, t(it, 'excerpt:encoded') or None,
                         t(it, 'content:encoded'), st, date, t(it, 'link')))
            pid = cur.fetchone()[0]
            for c in it.findall('category'):
                kind = {'category': 'category', 'post_tag': 'tag'}.get(c.get('domain'))
                if not kind: continue
                cur.execute("""INSERT INTO taxonomies (kind, slug, name) VALUES (%s,%s,%s)
                               ON CONFLICT (kind, slug) DO UPDATE SET name=EXCLUDED.name RETURNING id""",
                            (kind, c.get('nicename'), c.text))
                cur.execute("INSERT INTO post_taxonomies VALUES (%s,%s) ON CONFLICT DO NOTHING", (pid, cur.fetchone()[0]))
            for pm in it.findall('wp:postmeta', NS):
                if t(pm, 'wp:meta_key') == '_thumbnail_id' and t(pm, 'wp:meta_value').isdigit():
                    m = media.get(int(t(pm, 'wp:meta_value')))
                    if m: cur.execute("UPDATE posts SET featured_media=%s WHERE id=%s", (m, pid))
            n += 1
        print(f'media: {len(media)}  posts: {n}')

if __name__ == '__main__':
    main(sys.argv[1])
