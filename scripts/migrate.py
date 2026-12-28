#!/usr/bin/env python3
"""Apply any db/migrations/*.sql not yet recorded in schema_migrations. Usage: DATABASE_URL=... python scripts/migrate.py"""
import os, pathlib, psycopg
files = sorted(pathlib.Path(__file__).resolve().parent.parent.joinpath('db/migrations').glob('*.sql'))
with psycopg.connect(os.environ['DATABASE_URL'], autocommit=True) as db:
    try: done = {r[0] for r in db.execute("SELECT version FROM schema_migrations")}
    except psycopg.errors.UndefinedTable: done = set()
    for f in files:
        if f.stem in done: continue
        print('applying', f.name); db.execute(f.read_text())
