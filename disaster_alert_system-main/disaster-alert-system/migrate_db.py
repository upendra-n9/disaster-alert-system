import sqlite3
import json

def migrate_db():
    try:
        conn = sqlite3.connect('disaster.db')
        cursor = conn.cursor()
        
        print("🔧 Checking database schema...")
        
        # Check if column exists
        cursor.execute("PRAGMA table_info(users)")
        columns = [info[1] for info in cursor.fetchall()]
        
        if "messaging_ids" not in columns:
            print("⚠️ 'messaging_ids' column missing. Adding it now...")
            # Add column as TEXT (since SQLite doesn't have native JSON type, but SQLAlchemy handles it)
            # We default to '{}' which is an empty JSON object
            cursor.execute("ALTER TABLE users ADD COLUMN messaging_ids TEXT DEFAULT '{}'")
            conn.commit()
            print("✅ Column 'messaging_ids' added successfully.")
        else:
            print("✅ Column 'messaging_ids' already exists.")
            
        conn.close()
        
    except Exception as e:
        print(f"❌ Error migrating database: {e}")

if __name__ == "__main__":
    migrate_db()
