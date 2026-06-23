import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    print("❌ DATABASE_URL not found in .env")
    exit(1)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

try:
    print("🔍 Checking Users in DB...")
    result = db.execute(text("SELECT email, messaging_ids FROM users"))
    users = result.fetchall()
    
    if not users:
        print("⚠️ No users found in database.")
    
    for user in users:
        print(f"👤 User: {user[0]}")
        print(f"   Messaging IDs: {user[1]}")
        
except Exception as e:
    print(f"❌ Error: {e}")
finally:
    db.close()
