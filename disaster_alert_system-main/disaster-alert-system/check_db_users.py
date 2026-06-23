import asyncio
from database import SessionLocal
from models import User

def check_users():
    db = SessionLocal()
    try:
        users = db.query(User).all()
        print(f"Total Users in DB: {len(users)}")
        for user in users:
            print(f" - {user.email} ({user.full_name})")
    finally:
        db.close()

if __name__ == "__main__":
    check_users()
