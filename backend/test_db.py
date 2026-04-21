import sqlite3
import traceback

try:
    conn = sqlite3.connect('leafify.db')
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    
    with open('db_tables.txt', 'w') as f:
        f.write("Tables:\n")
        for table in tables:
            f.write(table[0] + "\n")
except Exception as e:
    with open('db_tables.txt', 'w') as f:
        f.write("Error: " + str(e) + "\n" + traceback.format_exc())
