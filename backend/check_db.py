import sys, os
sys.path.insert(0, os.getcwd())
from database.db import engine, Base
from database import models
from sqlalchemy import inspect

print("--- Checking Tables ---")
inspector = inspect(engine)
tables = inspector.get_table_names()
print('Tables found:', tables)

expected = ['users', 'jobs', 'candidates', 'applications', 'interviews', 'chat_logs']
missing_any = False
for t in expected:
    if t in tables:
        print(f'  {t} — OK')
    else:
        print(f'  {t} — MISSING')
        missing_any = True

if missing_any:
    print("\n--- Creating Missing Tables ---")
    Base.metadata.create_all(bind=engine)
    print('All tables created')
    # Refetch
    inspector = inspect(engine)
    tables = inspector.get_table_names()

print("\n--- Checking Columns ---")
for table in expected:
    if table in tables:
        cols = [c['name'] for c in inspector.get_columns(table)]
        print(f'{table}: {cols}')
    else:
        print(f'{table}: MISSING')
