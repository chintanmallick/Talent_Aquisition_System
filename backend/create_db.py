import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

try:
    conn = psycopg2.connect(user='postgres', password='admin123', host='localhost', database='postgres')
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()
    cursor.execute("CREATE DATABASE talent_db;")
    print("SUCCESS: Database talent_db created.")
except psycopg2.errors.DuplicateDatabase:
    print("SUCCESS: Database talent_db already exists.")
except Exception as e:
    print(f"ERROR: {e}")
finally:
    if 'cursor' in locals():
        cursor.close()
    if 'conn' in locals():
        conn.close()
