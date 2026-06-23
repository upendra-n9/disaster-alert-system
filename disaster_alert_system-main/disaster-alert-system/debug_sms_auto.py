import asyncio
import os
from dotenv import load_dotenv
from services.sms_service import SmsService

load_dotenv()

async def debug_sms():
    print("--- Auto Debug SMS ---")
    # Using a generic test number. 
    # NOTE: If this is a free Fast2SMS account, it might ONLY send to the registered admin number.
    # We will try to send to the number found in the DB if possible, or a placeholder.
    
    from database import SessionLocal
    from models import User
    
    db = SessionLocal()
    user = db.query(User).first()
    db.close()
    
    if user and user.phone:
        target_phone = user.phone
        print(f"Found user in DB: {user.full_name} ({target_phone})")
    else:
        target_phone = "9999999999"
        print(f"No user found, using dummy: {target_phone}")

    service = SmsService()
    print(f"Attempting to send to {target_phone}...")
    
    # Try a very simple message to avoid DLT content filters
    success = await service.send_alert(
        phone_numbers=[target_phone],
        message="Test Alert"
    )
    
    print(f"Result: {success}")

if __name__ == "__main__":
    asyncio.run(debug_sms())
