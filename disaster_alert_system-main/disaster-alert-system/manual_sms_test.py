import asyncio
import os
from dotenv import load_dotenv
from services.sms_service import SmsService

load_dotenv()

async def test_sms():
    print("--- Manual SMS Test ---")
    phone = input("Enter phone number to test (e.g., 9876543210): ")
    
    if not phone:
        print("No phone number entered.")
        return

    service = SmsService()
    print(f"Sending test message to {phone}...")
    
    success = await service.send_alert(
        phone_numbers=[phone],
        message="Test Alert from Disaster System"
    )
    
    if success:
        print("\n✅ Success! Check your phone.")
    else:
        print("\n❌ Failed! Check the error message above.")

if __name__ == "__main__":
    asyncio.run(test_sms())
